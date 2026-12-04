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
  TourListItem,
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
  displayableTranslation,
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
import { isToursDestination, matchesDestinationSlug, withPublicSlugs } from "../destinations/slug";
import {
  canonicalCityQuery,
  isSameCity,
  normalizeText,
  queryMatchesCity,
  textMentionsCity,
} from "../search/cities";
import {
  matchDestinationTerms,
  sortByDateDesc,
  toBlogCard,
  toBlogPostFull,
  type BlogPostCard,
  type BlogPostFull,
  type BlogPostRaw,
} from "../blog/content";

/**
 * Client feedback 23/11 §3.1: each language shows the original text of its own
 * legacy domain (imported by import_language_content.py into
 * trip_metadata.translations / the city CMS pages) or a translation written by
 * staff — never a machine translation of the English text (stored "mt" drafts
 * are skipped too, see displayableTranslation). Where a language has no such
 * text, the English original is shown. Deliberately a constant (no env switch):
 * the on-the-fly machine-translation fallback must stay OFF on the site.
 */
const ALLOW_MACHINE_TRANSLATION = false;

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

/**
 * Tours destination id → database slug. Resolves the `destination_id` link of
 * trips whose payload has no `destinationSlug` yet (tripDestinationSlug). Never
 * throws: without it tours are matched to their city by name only.
 */
async function loadDestinationSlugsById(): Promise<Map<string, string>> {
  return cached("destination-slugs-by-id", async () => {
    const raw = await fetchJson<unknown>(
      `${WE_TRAVEL_ADMIN_API_BASE_URL}/tours/destinations?limit=1000`,
    );
    const list = (Array.isArray(raw) ? raw : ((raw as { data?: unknown })?.data ?? [])) as Array<{
      id?: string;
      slug?: string;
      destination_type?: string | null;
    }>;
    return new Map(
      list
        .filter((d) => d?.id && d.slug && isToursDestination(d))
        .map((d) => [String(d.id), String(d.slug)] as const),
    );
  }).catch(() => new Map<string, string>());
}

export interface ToursInput {
  language?: string;
  city?: string;
  /**
   * Public or database slug of a Tours destination (city page, §8.3): its tours
   * are the ones linked to it (destinationSlug) plus, as before, the ones whose
   * city name matches — linked tours first.
   */
  destination?: string;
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
    const [raw, slugById] = await Promise.all([loadRawTrips(), loadDestinationSlugsById()]);
    const all = buildPublicTourList(raw, data.language, slugById).map(toLeanTourListItem);
    let items = all;

    let cityTier: Map<string, number> | null = null;
    if (data.destination?.trim()) {
      cityTier = await toursOfDestination(items, data.destination.trim(), data.city);
      items = items.filter((item) => cityTier!.has(item.slug));
    } else if (data.city?.trim()) items = items.filter((item) => tourMatchesCity(item, data.city!));
    let ranked: Map<string, number> | null = null;
    if (data.q?.trim()) {
      ranked = await rankToursForQuery(items, data.q);
      items = items.filter((item) => ranked!.has(item.slug));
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

    // Search: relevance tier first (§11.2); city page: linked tours first (§8.3).
    // Then featured/recommended first, then catalogue order.
    items = [...items].sort(
      (a, b) =>
        (ranked ? ranked.get(a.slug)! - ranked.get(b.slug)! : 0) ||
        (cityTier ? cityTier.get(a.slug)! - cityTier.get(b.slug)! : 0) ||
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

/**
 * Client feedback 8.3 — the tours of a city page: tours linked to the city's
 * Tours destination record (destinationSlug, public or database slug) are tier
 * 0; tours matched by city name only (the previous rule, kept as a fallback for
 * tours without a link) are tier 1. Returns slug → tier for the matching tours.
 */
async function toursOfDestination(
  items: Array<Pick<TourListItem, "slug" | "city" | "destinationSlug">>,
  slug: string,
  cityName?: string,
): Promise<Map<string, number>> {
  const destinations = await loadRawDestinations().catch(() => [] as DestinationOut[]);
  const dest = destinations.find((d) => isToursDestination(d) && matchesDestinationSlug(d, slug));
  const name = cityName?.trim() || dest?.name;
  const tiers = new Map<string, number>();
  for (const item of items) {
    const linked = item.destinationSlug
      ? dest
        ? matchesDestinationSlug(dest, item.destinationSlug)
        : item.destinationSlug === slug
      : false;
    if (linked) tiers.set(item.slug, 0);
    else if (name && tourMatchesCity(item, name)) tiers.set(item.slug, 1);
  }
  return tiers;
}

/**
 * Client feedback 23/11 §11.2 — search relevance. Searching "London" used to
 * list Buenos Aires first (its description mentions London). Now:
 *   tier 0  the tour's CITY is the searched city (any language: "Londres",
 *           "Sevilla", "Lisboa"…) — all of that city's tours, grouped together
 *   tier 1  the tour's COUNTRY or TITLE matches
 *   tier 2  looser matches (description / keywords) — only when nothing in
 *           tier 0–1 matched, so they never get mixed into a city search
 * Returns slug → tier for the tours that match.
 */
async function rankToursForQuery(
  items: Array<{ slug: string; title: string; city: string; description?: string | null }>,
  query: string,
): Promise<Map<string, number>> {
  const q = normalizeText(query);
  const canonical = canonicalCityQuery(query);
  const destinations = await loadRawDestinations().catch(() => [] as DestinationOut[]);
  const countryOfCity = new Map<string, string>();
  for (const d of destinations.filter(isToursDestination))
    countryOfCity.set(normalizeText(d.name), normalizeText(d.country));

  const tiers = new Map<string, number>();
  for (const item of items) {
    const city = normalizeText(item.city);
    const title = normalizeText(item.title);
    const country = countryOfCity.get(city) ?? "";
    if (city && (city === q || city === canonical || queryMatchesCity(query, item.city))) {
      tiers.set(item.slug, 0);
    } else if (
      (country && (country === q || country.startsWith(q))) ||
      title.includes(q) ||
      (canonical !== q && title.includes(canonical))
    ) {
      tiers.set(item.slug, 1);
    } else if (normalizeText(item.description).includes(q)) {
      tiers.set(item.slug, 2);
    }
  }
  const hasStrong = [...tiers.values()].some((tier) => tier < 2);
  if (hasStrong) for (const [slug, tier] of tiers) if (tier === 2) tiers.delete(slug);
  return tiers;
}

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

    const detail = buildTourDetail(matched, data.language, await loadDestinationSlugsById());
    if (!isPublicTourItem(detail)) return null;

    // Machine-translation fallback for languages without a stored translation
    // (previously ran in the browser; identical behaviour, now in SSR too).
    const langKey = normalizeLangCode(data.language);
    const stored = displayableTranslation(detail.trip_metadata ?? {}, langKey);
    if (ALLOW_MACHINE_TRANSLATION && langKey !== "en" && !stored) {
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
    return withPublicSlugs(
      (res.data ?? []).filter((d) => d.slug && !EXCLUDED_DESTINATION_SLUGS.has(d.slug)),
    );
  });
}

async function loadTranslatedDestination(
  slug: string,
  language?: string,
): Promise<DestinationOut | null> {
  // `slug` is the database slug (legacy_slug when the public one differs).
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
  related_to?: string;
}

/** Minimum number of cards in the "Other destinations" row before it is topped up. */
const RELATED_ROW = 4;

/**
 * "Other destinations" of a city page (client feedback 2/12 §8): every other
 * city of the same country first (Paris → Bordeaux, Lyon, …); when there are
 * fewer than a row of them, the Featured destinations (Admin → Destinations →
 * Featured) fill the row, then cities of the same continent. Fully automatic.
 */
function relatedDestinations(list: DestinationOut[], slug: string): DestinationOut[] {
  const target = list.find((d) => matchesDestinationSlug(d, slug));
  const others = list.filter((d) => d !== target && !matchesDestinationSlug(d, slug));
  if (!target) return others.filter((d) => d.is_featured);
  const byName = (a: DestinationOut, b: DestinationOut) => a.name.localeCompare(b.name);
  const sameCountry = others.filter((d) => d.country && d.country === target.country).sort(byName);
  const out = [...sameCountry];
  const add = (candidates: DestinationOut[]) => {
    for (const d of candidates) {
      if (out.length >= RELATED_ROW) return;
      if (!out.includes(d)) out.push(d);
    }
  };
  add(others.filter((d) => d.is_featured).sort(byName));
  add(others.filter((d) => d.continent && d.continent === target.continent).sort(byName));
  return out;
}

export const fetchDestinationsFn = createServerFn({ method: "GET" })
  .validator((input: DestinationsInput | undefined) => input ?? {})
  .handler(async ({ data }): Promise<DestinationListResponse> => {
    let list = await loadRawDestinations(data.language);

    // §8.2: each site lists only its own destinations ("both" = legacy shared record).
    if (data.destination_type === "tours") list = list.filter(isToursDestination);
    else if (data.destination_type) {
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
      // Local city names too ("Londres", "Sevilla" → London, Seville) — §11.2.
      list = list.filter(
        (d) => normalizeCityName(d.name).includes(q) || queryMatchesCity(data.q!, d.name),
      );
    }
    if (data.slugs) {
      const wanted = data.slugs
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (wanted.length) {
        const order = new Map(wanted.map((s, i) => [s, i]));
        const rank = (d: DestinationOut) => order.get(d.slug) ?? order.get(d.legacy_slug ?? "");
        list = list.filter((d) => rank(d) !== undefined).sort((a, b) => rank(a)! - rank(b)!);
      }
    }
    if (data.exclude) list = list.filter((d) => !matchesDestinationSlug(d, data.exclude!));
    if (data.related_to) list = relatedDestinations(list, data.related_to);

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
    // Tours site: only Tours destinations have pages (§8.2); old database slugs
    // (barcelona-4) resolve too and the route 301-redirects them (§3.2).
    const source = list.find((d) => isToursDestination(d) && matchesDestinationSlug(d, slug));
    if (!source) return null;
    const dbSlug = source.legacy_slug ?? source.slug;
    const translated = ALLOW_MACHINE_TRANSLATION
      ? await loadTranslatedDestination(dbSlug, data.language)
      : null;
    const dest: DestinationOut =
      translated && translated.slug === dbSlug
        ? { ...source, ...translated, slug: source.slug, legacy_slug: source.legacy_slug }
        : source;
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

/**
 * Posts, or null when the blog backend cannot be reached (and nothing is cached).
 * A failing posts call must never turn a page into a 500: /blog and /blog/<slug>
 * render an "articles unavailable" state, related-post modules are left out.
 */
async function loadRawPostsOrNull(): Promise<BlogPostRaw[] | null> {
  try {
    return await loadRawPosts();
  } catch (error) {
    console.error("[blog] posts unavailable:", error instanceof Error ? error.message : error);
    return null;
  }
}

/** Returned instead of a post when the blog backend is unavailable (not a 404). */
export interface BlogUnavailable {
  unavailable: true;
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
  /** True when the posts could not be loaded (backend down): the list is empty. */
  unavailable?: boolean;
}

export const fetchBlogIndexFn = createServerFn({ method: "GET" })
  .validator((input: BlogIndexInput | undefined) => input ?? {})
  .handler(async ({ data }): Promise<BlogIndexResponse> => {
    const limit = data.limit && data.limit > 0 ? Math.min(data.limit, 100) : 12;
    const page = data.page && data.page > 0 ? data.page : 1;
    const raw = await loadRawPostsOrNull();
    if (!raw)
      return {
        data: [],
        meta: { total: 0, page, limit, pages: 1 },
        categories: [],
        unavailable: true,
      };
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
  .handler(async ({ data }): Promise<BlogPostResponse | BlogUnavailable | null> => {
    // WordPress stores non-ASCII slugs percent-encoded ("southern%e2%80%91france…")
    // while the router hands us the decoded path segment — compare both decoded.
    const slug = safeDecode(String(data.slug ?? "").trim()).toLowerCase();
    if (!slug) return null;
    const raw = await loadRawPostsOrNull();
    // Backend down: we cannot tell whether the post exists — never answer 404 then.
    if (!raw) return { unavailable: true };
    const match = raw.find((p) => safeDecode(p.slug).toLowerCase() === slug);
    if (!match) return null;
    const cards = cached_cards(raw);
    const index = cards.findIndex((c) => c.slug === match.slug);
    const postSlugs = new Set(raw.map((p) => safeDecode(p.slug).toLowerCase()));
    const post = toBlogPostFull(match, postSlugs);
    const related = cards
      .filter(
        (c) =>
          c.slug !== post.slug &&
          c.categories.some((cat) => post.categories.includes(cat) && cat !== "Blog"),
      )
      .slice(0, 3);
    const destinations = await loadRawDestinations().catch(() => [] as DestinationOut[]);
    const relatedDestinations = matchDestinationTerms(post, destinations.filter(isToursDestination))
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

export interface CityPostsInput {
  /** Public or database slug of the Tours destination (city page). */
  citySlug?: string;
  /** City name (tour pages know the city, not the destination slug). */
  cityName?: string;
  /** Posts listed on the city page itself (Admin → City Pages → Related posts), shown first. */
  extraSlugs?: string[];
  limit?: number;
}

export interface CityPostsResponse {
  data: BlogPostCard[];
  /** How many of `data` are explicitly tagged with the city in the Admin Portal. */
  tagged: number;
  destination: { slug: string; name: string } | null;
}

/**
 * Recommended blog posts for a city (client feedback 23/11 §5.3, follow-up A7):
 * posts listed on the city page (extraSlugs) first, then posts the client
 * tagged with the city in Admin Portal → Content → Blog Posts (newest first).
 * Used by the city page and by every tour page of that city; the section is
 * hidden when the list is empty.
 */
export const fetchCityPostsFn = createServerFn({ method: "GET" })
  .validator((input: CityPostsInput) => input ?? {})
  .handler(async ({ data }): Promise<CityPostsResponse> => {
    const limit = data.limit && data.limit > 0 ? Math.min(data.limit, 12) : 3;
    const [raw, destinations] = await Promise.all([
      // No posts (backend down) = no related posts; the page itself still renders.
      loadRawPostsOrNull().then((posts) => posts ?? []),
      loadRawDestinations().catch(() => [] as DestinationOut[]),
    ]);
    const tours = destinations.filter(isToursDestination);
    // Exact (accent/case-insensitive, local names) — never a partial or "first" match (§5.3).
    const dest =
      (data.citySlug ? tours.find((d) => matchesDestinationSlug(d, data.citySlug!)) : undefined) ??
      (data.cityName?.trim() ? tours.find((d) => isSameCity(d.name, data.cityName)) : undefined) ??
      null;
    const keys = new Set([dest?.slug, dest?.legacy_slug].filter(Boolean) as string[]);
    const cards = cached_cards(raw);
    const bySlug = new Map(cards.map((c) => [safeDecode(c.slug).toLowerCase(), c]));
    const listed = (data.extraSlugs ?? [])
      .map((slug) => bySlug.get(safeDecode(slug).toLowerCase()))
      .filter((c): c is BlogPostCard => Boolean(c));
    const listedSlugs = new Set(listed.map((c) => c.slug));
    // Follow-up 24/11 (A7): posts TAGGED with the city. (A category fallback
    // would e.g. put the "Steam of Life" Burning Man post on Helsinki pages,
    // which the editorial brief excludes.)
    const tagged = keys.size
      ? cards.filter((c) => !listedSlugs.has(c.slug) && c.cities.some((s) => keys.has(s)))
      : [];
    // Client feedback 2/12 §7: related posts must appear automatically — no post
    // was tagged yet — so posts whose TITLE names the city come next ("6
    // projects positioning Barcelona…"), unless the title names a longer city
    // that contains it ("Porto Alegre" is not Porto).
    const taken = new Set([...listedSlugs, ...tagged.map((c) => c.slug)]);
    const cityName = dest?.name ?? data.cityName?.trim() ?? "";
    const longer = cityName
      ? tours.filter(
          (d) =>
            normalizeText(d.name) !== normalizeText(cityName) &&
            ` ${normalizeText(d.name)} `.includes(` ${normalizeText(cityName)} `),
        )
      : [];
    const titled = cityName
      ? cards.filter(
          (c) =>
            !taken.has(c.slug) &&
            textMentionsCity(c.title, cityName) &&
            !longer.some((d) => textMentionsCity(c.title, d.name)),
        )
      : [];
    return {
      data: [...listed, ...tagged, ...titled].slice(0, limit),
      tagged: Math.min(tagged.length, limit),
      destination: dest ? { slug: dest.slug, name: dest.name } : null,
    };
  });

/** Used by the sitemap: every public URL the catalogue can produce. */
export const fetchSitemapEntriesFn = createServerFn({ method: "GET" }).handler(async () => {
  const [trips, destinations, posts] = await Promise.all([
    loadRawTrips(),
    loadRawDestinations(),
    // A blog outage must not drop the tours and destinations from the sitemap.
    loadRawPostsOrNull().then((list) => list ?? []),
  ]);
  const tours = buildPublicTourList(trips);
  return {
    tours: tours.map((t) => ({ slug: t.slug, updatedAt: t.uploaded_at ?? t.created_at ?? null })),
    destinations: destinations.filter(isToursDestination).map((d) => ({ slug: d.slug })),
    posts: posts.map((p) => ({ slug: p.slug, updatedAt: p.updated_at ?? p.published_at ?? null })),
  };
});
