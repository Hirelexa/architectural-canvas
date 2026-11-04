/**
 * Server functions that back the public catalogue (SEO-01 / SEO-02 / SEO-03 / SEO-26).
 *
 * Why server functions instead of direct browser → backend calls:
 *  - the tour inventory lives behind the admin `/trips` endpoint (1.3 MB JSON);
 *    the browser used to download and filter it on every visit — now the server
 *    does it once, caches it for a few minutes and returns lean, filtered lists
 *  - route loaders can call these during SSR, so catalogue links exist in the
 *    initial HTML, and the same cached data hydrates the client without a
 *    second "Loading…" render
 *  - legacy content is sanitised in one place before it reaches any renderer
 */
import { createServerFn } from "@tanstack/react-start";
import type {
  DestinationListResponse,
  DestinationOut,
  TourDetail,
  TourListResponse,
} from "./types";
import { WE_TRAVEL_ADMIN_API_BASE_URL, WE_TRAVEL_API_BASE_URL } from "./endpoints";
import {
  prepareDestinationContent,
  toLeanDestination,
  type DestinationDetail,
} from "../destinations/content";
import {
  buildPublicTourList,
  buildTourDetail,
  EXCLUDED_TOUR_SLUGS,
  findRawTripBySlug,
  isPublicTourItem,
  isPublicTrip,
  normalizeCityName,
  toLeanTourListItem,
  tourMatchesCity,
  type RawTrip,
} from "../tours/normalize";
import { normalizeLangCode, translateTourData } from "../translator";
import {
  matchDestinationTerms,
  sortByDateDesc,
  toBlogCard,
  toBlogPostFull,
  type BlogPostCard,
  type BlogPostFull,
  type BlogPostRaw,
} from "../blog/content";

// ---------------------------------------------------------------------------
// Tiny in-memory cache with stale-on-error semantics (per server instance).
// ---------------------------------------------------------------------------
const TTL_MS = 5 * 60 * 1000;
const cache = new Map<string, { at: number; value: unknown }>();
const inflight = new Map<string, Promise<unknown>>();

async function cached<T>(key: string, loader: () => Promise<T>, ttl = TTL_MS): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit.value as T;
  const pending = inflight.get(key);
  if (pending) return pending as Promise<T>;
  const promise = loader()
    .then((value) => {
      cache.set(key, { at: Date.now(), value });
      return value;
    })
    .catch((error) => {
      if (hit) return hit.value as T; // serve stale data rather than an empty page
      throw error;
    })
    .finally(() => inflight.delete(key));
  inflight.set(key, promise);
  return promise;
}

async function fetchJson<T>(url: string, timeoutMs = 20_000): Promise<T> {
  const res = await fetch(url, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`Backend request failed: ${res.status} ${url}`);
  return (await res.json()) as T;
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function langParam(language?: string): string {
  const code = normalizeLangCode(language);
  return code && code !== "en" ? `&lang=${encodeURIComponent(code)}` : "";
}

function paginate<T>(items: T[], limit?: number, page?: number) {
  const total = items.length;
  const currentPage = page && page > 0 ? page : 1;
  if (limit && limit > 0) {
    const start = (currentPage - 1) * limit;
    return { data: items.slice(start, start + limit), meta: { total, page: currentPage, limit } };
  }
  return { data: items, meta: { total, page: currentPage, limit: total } };
}

// ---------------------------------------------------------------------------
// Tours
// ---------------------------------------------------------------------------
async function loadRawTrips(): Promise<RawTrip[]> {
  return cached("trips", async () => {
    const raw = await fetchJson<unknown>(`${WE_TRAVEL_ADMIN_API_BASE_URL}/trips?skip=0&limit=2000`);
    if (Array.isArray(raw)) return raw as RawTrip[];
    const obj = raw as { data?: unknown; items?: unknown };
    if (Array.isArray(obj?.data)) return obj.data as RawTrip[];
    if (Array.isArray(obj?.items)) return obj.items as RawTrip[];
    return [];
  });
}

export interface ToursInput {
  language?: string;
  city?: string;
  slugs?: string;
  /** Free-text match on title / city / description excerpt. */
  q?: string;
  /** "online" = bookable online, "request" = quotation only (SEO-18 product split). */
  bookable?: "online" | "request";
  limit?: number;
  page?: number;
  /** Only tours flagged recommended/featured by the admin. */
  recommendedOnly?: boolean;
}

export const fetchToursFn = createServerFn({ method: "GET" })
  .validator((input: ToursInput | undefined) => input ?? {})
  .handler(async ({ data }): Promise<TourListResponse> => {
    const raw = await loadRawTrips();
    const all = buildPublicTourList(raw, data.language).map(toLeanTourListItem);
    let items = all;

    if (data.city?.trim()) items = items.filter((item) => tourMatchesCity(item, data.city!));
    if (data.q?.trim()) {
      const q = data.q.trim().toLowerCase();
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q) ||
          (item.description ?? "").toLowerCase().includes(q),
      );
    }
    if (data.bookable === "online") items = items.filter((item) => item.is_bookable !== false);
    if (data.bookable === "request") items = items.filter((item) => item.is_bookable === false);
    if (data.slugs) {
      const wanted = new Set(
        data.slugs
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      );
      if (wanted.size) items = items.filter((item) => wanted.has(item.slug));
    }
    if (data.recommendedOnly)
      items = items.filter((item) => item.is_recommended || item.is_featured);

    // Featured/recommended first, then catalogue order.
    items = [...items].sort(
      (a, b) =>
        Number(Boolean(b.is_featured || b.is_recommended)) -
        Number(Boolean(a.is_featured || a.is_recommended)),
    );

    const facets = {
      cities: Array.from(new Set(all.map((item) => item.city).filter(Boolean))).sort(),
      total: all.length,
      online: all.filter((item) => item.is_bookable !== false).length,
      request: all.filter((item) => item.is_bookable === false).length,
    };
    return { ...paginate(items, data.limit, data.page), facets };
  });

export interface TourInput {
  slug: string;
  language?: string;
}

export const fetchTourFn = createServerFn({ method: "GET" })
  .validator((input: TourInput) => input)
  .handler(async ({ data }): Promise<TourDetail | null> => {
    const slug = String(data.slug ?? "").trim();
    if (!slug || EXCLUDED_TOUR_SLUGS.has(slug.toLowerCase())) return null;
    const raw = await loadRawTrips();
    const matched = findRawTripBySlug(raw, slug);
    if (!matched || !isPublicTrip(matched, "tour")) return null;

    const detail = buildTourDetail(matched, data.language);
    if (!isPublicTourItem(detail)) return null;

    // Machine-translation fallback for languages without a stored translation
    // (previously ran in the browser; identical behaviour, now in SSR too).
    const langKey = normalizeLangCode(data.language);
    const stored = detail.trip_metadata?.translations?.[langKey];
    if (langKey !== "en" && !stored) {
      try {
        const translated = await translateTourData(
          {
            title: detail.title,
            city: detail.city,
            description: detail.description.join("\n\n"),
            highlights: detail.highlights ?? [],
          },
          langKey,
        );
        if (translated.title) detail.title = translated.title;
        if (translated.city) detail.city = translated.city;
        if (translated.description?.length) detail.description = translated.description;
        if (translated.highlights?.length) detail.highlights = translated.highlights;
      } catch {
        /* keep source language */
      }
    }
    return detail;
  });

// ---------------------------------------------------------------------------
// Destinations
// ---------------------------------------------------------------------------
/** Records migrated incorrectly (placeholder content) that must never appear publicly. */
export const EXCLUDED_DESTINATION_SLUGS = new Set<string>(["17230-palam-s-girona", "hyb"]);

const SHOW_LEGACY_BOOKING_LINKS = import.meta.env.VITE_ENABLE_LEGACY_BOOKING_LINKS === "true";

/**
 * The destination list is always loaded in the source language: with `lang=`
 * the backend machine-translates all 140 descriptions on the fly, which takes
 * well beyond any sensible SSR budget on a cold cache. Detail pages translate
 * one record (see fetchDestinationFn); lists show names/excerpts as authored.
 */
async function loadRawDestinations(_language?: string): Promise<DestinationOut[]> {
  return cached("destinations:source", async () => {
    const res = await fetchJson<DestinationListResponse>(
      `${WE_TRAVEL_API_BASE_URL}/destinations?limit=500`,
    );
    return (res.data ?? []).filter((d) => d.slug && !EXCLUDED_DESTINATION_SLUGS.has(d.slug));
  });
}

async function loadTranslatedDestination(
  slug: string,
  language?: string,
): Promise<DestinationOut | null> {
  const lang = langParam(language);
  if (!lang) return null;
  return cached(`destination:${slug}:${lang}`, async () => {
    try {
      return await fetchJson<DestinationOut>(
        `${WE_TRAVEL_API_BASE_URL}/destinations/${encodeURIComponent(slug)}?${lang.slice(1)}`,
        30_000,
      );
    } catch {
      return null; // fall back to the source-language record
    }
  });
}

export interface DestinationsInput {
  language?: string;
  q?: string;
  country?: string;
  region?: string;
  slugs?: string;
  exclude?: string;
  limit?: number;
  page?: number;
  is_featured?: boolean;
  destination_type?: string;
}

export const fetchDestinationsFn = createServerFn({ method: "GET" })
  .validator((input: DestinationsInput | undefined) => input ?? {})
  .handler(async ({ data }): Promise<DestinationListResponse> => {
    let list = await loadRawDestinations(data.language);

    if (data.destination_type) {
      list = list.filter(
        (d) =>
          !d.destination_type ||
          d.destination_type === data.destination_type ||
          d.destination_type === "both",
      );
    }
    if (data.is_featured !== undefined)
      list = list.filter((d) => Boolean(d.is_featured) === data.is_featured);
    if (data.country) list = list.filter((d) => d.country === data.country);
    if (data.region) list = list.filter((d) => d.continent === data.region);
    if (data.q?.trim()) {
      // Accent/case-insensitive so "brasilia" finds "Brasília" (tour city → destination).
      const q = normalizeCityName(data.q);
      list = list.filter((d) => normalizeCityName(d.name).includes(q));
    }
    if (data.slugs) {
      const wanted = data.slugs
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (wanted.length) {
        const order = new Map(wanted.map((s, i) => [s, i]));
        list = list
          .filter((d) => order.has(d.slug))
          .sort((a, b) => order.get(a.slug)! - order.get(b.slug)!);
      }
    }
    if (data.exclude) list = list.filter((d) => d.slug !== data.exclude);

    const lean = list.map(toLeanDestination);
    return paginate(lean, data.limit, data.page);
  });

export interface DestinationInput {
  slug: string;
  language?: string;
}

export const fetchDestinationFn = createServerFn({ method: "GET" })
  .validator((input: DestinationInput) => input)
  .handler(async ({ data }): Promise<DestinationDetail | null> => {
    const slug = String(data.slug ?? "").trim();
    if (!slug || EXCLUDED_DESTINATION_SLUGS.has(slug)) return null;
    const list = await loadRawDestinations();
    const source = list.find((d) => d.slug === slug);
    if (!source) return null;
    const translated = await loadTranslatedDestination(slug, data.language);
    const dest: DestinationOut =
      translated && translated.slug === slug ? { ...source, ...translated } : source;
    const content = prepareDestinationContent(dest);
    if (!SHOW_LEGACY_BOOKING_LINKS) {
      // Legacy FareHarbor widgets stay out of the payload until the business
      // confirms the provider is still in use (SEO-18 pending decision).
      content.blocks = content.blocks.filter((b) => b.type !== "booking");
    }
    // The raw column (with encoded payloads) never leaves the server (SEO-03).
    return { ...dest, description: content.plainText, content };
  });

// ---------------------------------------------------------------------------
// Blog (full WordPress export served by we_travel_service)
// ---------------------------------------------------------------------------
async function loadRawPosts(): Promise<BlogPostRaw[]> {
  return cached("posts", async () => {
    // The full WordPress export is served by the CMS router (not the /public prefix).
    const raw = await fetchJson<unknown>(
      `${WE_TRAVEL_ADMIN_API_BASE_URL}/cms/posts?limit=1000`,
      45_000,
    );
    const arr = Array.isArray(raw) ? raw : (((raw as { data?: unknown })?.data as unknown[]) ?? []);
    return (arr as BlogPostRaw[]).filter((p) => p && p.slug && p.is_published !== false);
  });
}

export interface BlogIndexInput {
  page?: number;
  limit?: number;
  category?: string;
  q?: string;
}

export interface BlogIndexResponse {
  data: BlogPostCard[];
  meta: { total: number; page: number; limit: number; pages: number };
  categories: Array<{ name: string; count: number }>;
}

export const fetchBlogIndexFn = createServerFn({ method: "GET" })
  .validator((input: BlogIndexInput | undefined) => input ?? {})
  .handler(async ({ data }): Promise<BlogIndexResponse> => {
    const raw = await loadRawPosts();
    const cards = cached_cards(raw);
    const counts = new Map<string, number>();
    for (const card of cards)
      for (const c of card.categories) counts.set(c, (counts.get(c) ?? 0) + 1);

    let list = cards;
    if (data.category?.trim()) {
      const wanted = data.category.trim().toLowerCase();
      list = list.filter((card) => card.categories.some((c) => c.toLowerCase() === wanted));
    }
    if (data.q?.trim()) {
      const q = data.q.trim().toLowerCase();
      list = list.filter(
        (card) => card.title.toLowerCase().includes(q) || card.excerpt.toLowerCase().includes(q),
      );
    }

    const limit = data.limit && data.limit > 0 ? Math.min(data.limit, 100) : 12;
    const page = data.page && data.page > 0 ? data.page : 1;
    const start = (page - 1) * limit;
    return {
      data: list.slice(start, start + limit),
      meta: { total: list.length, page, limit, pages: Math.max(1, Math.ceil(list.length / limit)) },
      categories: [...counts.entries()]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    };
  });

let cardsCacheKey: BlogPostRaw[] | null = null;
let cardsCache: BlogPostCard[] = [];
function cached_cards(raw: BlogPostRaw[]): BlogPostCard[] {
  if (cardsCacheKey !== raw) {
    cardsCacheKey = raw;
    cardsCache = sortByDateDesc(raw.map(toBlogCard));
  }
  return cardsCache;
}

export interface BlogPostInput {
  slug: string;
}

export interface BlogPostResponse {
  post: BlogPostFull;
  related: BlogPostCard[];
  previous: BlogPostCard | null;
  next: BlogPostCard | null;
  /** Catalogue destinations named in the post's categories/tags (contextual links, SEO-16). */
  relatedDestinations: Array<Pick<DestinationOut, "slug" | "name" | "country">>;
}

export const fetchBlogPostFn = createServerFn({ method: "GET" })
  .validator((input: BlogPostInput) => input)
  .handler(async ({ data }): Promise<BlogPostResponse | null> => {
    // WordPress stores non-ASCII slugs percent-encoded ("southern%e2%80%91france…")
    // while the router hands us the decoded path segment — compare both decoded.
    const slug = safeDecode(String(data.slug ?? "").trim()).toLowerCase();
    if (!slug) return null;
    const raw = await loadRawPosts();
    const match = raw.find((p) => safeDecode(p.slug).toLowerCase() === slug);
    if (!match) return null;
    const cards = cached_cards(raw);
    const index = cards.findIndex((c) => c.slug === match.slug);
    const post = toBlogPostFull(match);
    const related = cards
      .filter(
        (c) =>
          c.slug !== post.slug &&
          c.categories.some((cat) => post.categories.includes(cat) && cat !== "Blog"),
      )
      .slice(0, 3);
    const destinations = await loadRawDestinations().catch(() => [] as DestinationOut[]);
    const relatedDestinations = matchDestinationTerms(
      post,
      destinations.filter(
        (d) =>
          !d.destination_type || d.destination_type === "tours" || d.destination_type === "both",
      ),
    )
      .slice(0, 4)
      .map((d) => ({ slug: d.slug, name: d.name, country: d.country }));
    return {
      post,
      related,
      previous: index > 0 ? cards[index - 1] : null,
      next: index >= 0 && index < cards.length - 1 ? cards[index + 1] : null,
      relatedDestinations,
    };
  });

/** Used by the sitemap: every public URL the catalogue can produce. */
export const fetchSitemapEntriesFn = createServerFn({ method: "GET" }).handler(async () => {
  const [trips, destinations, posts] = await Promise.all([
    loadRawTrips(),
    loadRawDestinations(),
    loadRawPosts(),
  ]);
  const tours = buildPublicTourList(trips);
  return {
    tours: tours.map((t) => ({ slug: t.slug, updatedAt: t.uploaded_at ?? t.created_at ?? null })),
    destinations: destinations
      .filter(
        (d) =>
          !d.destination_type || d.destination_type === "tours" || d.destination_type === "both",
      )
      .map((d) => ({ slug: d.slug })),
    posts: posts.map((p) => ({ slug: p.slug, updatedAt: p.updated_at ?? p.published_at ?? null })),
  };
});
