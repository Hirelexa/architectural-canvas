/**
 * Pure (isomorphic) normalisation of we_travel "trip" records into the
 * TourListItem / TourDetail shapes used by the tours website.
 *
 * Extracted from src/lib/api/client.ts so the same rules run inside the
 * server function that renders the catalogue (SEO-02) and on the client.
 *
 * Fixes versus the previous client-only implementation:
 *  - status filtering is case-insensitive and mirrors the backend's public
 *    rules (DRAFT / ARCHIVED / CANCELLED / DEACTIVATED were leaking: 17+1 records)
 *  - trips marked `visibility: "private"` in metadata are excluded
 *  - list items are "lean" (no pricing matrix / departures / full description)
 *    so SSR payloads stay small; the detail page still receives everything.
 */
import type { TourDetail, TourListItem } from "../api/types";
import { originalImageUrl } from "../images";
import { normalizeLangCode } from "../translator";
import { excerpt, htmlToText } from "../content/html-sanitize";

/** Placeholder/invalid tours left over from the content migration. */
export const EXCLUDED_TOUR_SLUGS = new Set<string>(["untitled"]);

const NON_PUBLIC_STATUSES = new Set([
  "draft",
  "daft",
  "archived",
  "cancelled",
  "canceled",
  "deactivated",
  "deleted",
]);

const FALLBACK_HERO =
  "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop";

export type RawTrip = Record<string, any>;

export function parseTripMetadata(trip: RawTrip | null | undefined): Record<string, any> {
  if (!trip || !trip.trip_metadata) return {};
  try {
    return typeof trip.trip_metadata === "string"
      ? JSON.parse(trip.trip_metadata)
      : trip.trip_metadata;
  } catch {
    return {};
  }
}

/** Mirrors we_travel_service PublicTourCRUD rules + the tours-site tripType filter. */
export function isPublicTrip(
  trip: RawTrip | null | undefined,
  site: "tour" | "trip" = "tour",
): boolean {
  if (!trip) return false;
  const status = String(trip.status ?? "")
    .trim()
    .toLowerCase();
  if (NON_PUBLIC_STATUSES.has(status)) return false;
  const meta = parseTripMetadata(trip);
  if (String(meta.visibility ?? "").toLowerCase() === "private") return false;
  const tripType = String(meta.tripType ?? "").toLowerCase();
  return !tripType || tripType === "both" || tripType === site;
}

function firstNumber(...values: unknown[]): number | null {
  for (const v of values) {
    if (v === null || v === undefined || v === "") continue;
    const n = typeof v === "number" ? v : Number(v);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

export function tripSlug(trip: RawTrip): string {
  if (trip.slug) return String(trip.slug);
  return (
    String(trip.title || "tour")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    (trip.id || "0")
  );
}

/** One entry of trip_metadata.translations (title, city, description, highlights, seo_*, source). */
type TourTranslation = Record<string, any>;

/**
 * Client feedback 3.1 — the stored translation of a tour that may be displayed.
 * `trip_metadata.translations[<lang>].source` (contract shared with the backend
 * and the Admin Portal): "wp:<domain>" = original text of the old language site,
 * "manual" = written by staff, "mt" = machine draft for staff review (NEVER
 * displayed — the English original is shown instead), missing = legacy import
 * (displayed).
 */
export function displayableTranslation(
  meta: TourTranslation,
  langKey: string,
): TourTranslation | null {
  if (langKey === "en" || !meta.translations || typeof meta.translations !== "object") return null;
  const entry = meta.translations[langKey];
  if (!entry || typeof entry !== "object") return null;
  const source = String(entry.source ?? "")
    .trim()
    .toLowerCase();
  return source === "mt" || source.startsWith("mt:") ? null : entry;
}

/**
 * Client feedback 5.3 / 8.3 — slug of the Tours destination (city record) a tour
 * is linked to. Contract with the backend: tour payloads carry `destinationSlug`
 * (string | null). Payloads without the field (older backend; the admin /trips
 * feed the catalogue reads) fall back to the trip's `destination_id` link,
 * resolved through `slugById` (Tours destinations only). null = unknown, the
 * callers then match the city by name.
 */
export function tripDestinationSlug(trip: RawTrip, slugById?: Map<string, string>): string | null {
  const clean = (value: unknown) =>
    typeof value === "string" && value.trim() ? value.trim() : null;
  if ("destinationSlug" in trip) return clean(trip.destinationSlug);
  if (clean(trip.destination_slug)) return clean(trip.destination_slug);
  return (trip.destination_id && slugById?.get(String(trip.destination_id))) || null;
}

export function rawTripToTourListItem(
  trip: RawTrip,
  language?: string,
  slugById?: Map<string, string>,
): TourListItem {
  const meta = parseTripMetadata(trip);
  const langKey = normalizeLangCode(language);
  const translation = displayableTranslation(meta, langKey);

  const isBookable =
    meta.is_bookable !== undefined ? Boolean(meta.is_bookable) : trip.is_bookable !== false;
  const rawCity = trip.destination || trip.city || "";
  const city: string = translation?.city || translation?.destination || rawCity;
  const cityLower = city.toLowerCase();
  const isSpain =
    cityLower.includes("spain") ||
    ["barcelona", "madrid", "seville", "valencia", "bilbao"].some((c) => cityLower.includes(c));
  // §2.2: originals instead of WordPress resized copies (…-300x200.jpg).
  const gallery: string[] = (meta.gallery || [])
    .map((g: unknown) => (typeof g === "string" ? g : (g as { url?: string } | null)?.url))
    .filter(Boolean)
    .map((g: string) => originalImageUrl(g));
  const heroImage = originalImageUrl(trip.cover_image) || gallery[0] || FALLBACK_HERO;

  const minPax = firstNumber(
    trip.min_pax,
    trip.minPax,
    trip.min_group_size,
    trip.minGroupSize,
    meta.min_pax,
    meta.minPax,
    meta.min_group_size,
    meta.minGroupSize,
  );
  const maxPax = firstNumber(
    trip.max_pax,
    trip.maxPax,
    trip.max_group_size,
    trip.maxGroupSize,
    meta.max_pax,
    meta.maxPax,
    meta.max_group_size,
    meta.maxGroupSize,
  );
  const durationDays = firstNumber(trip.duration_days, meta.duration_days, meta.durationDays);
  const customizableRaw = trip.customizable ?? meta.customizable;
  const customizable =
    customizableRaw === undefined || customizableRaw === null ? null : Boolean(customizableRaw);

  const isRecommended =
    meta.is_recommended !== undefined
      ? Boolean(meta.is_recommended)
      : meta.recommended !== undefined
        ? Boolean(meta.recommended)
        : trip.is_recommended !== undefined
          ? Boolean(trip.is_recommended)
          : false;

  const newTagOverride =
    meta.new_tag_override ??
    trip.new_tag_override ??
    (meta.is_new !== undefined ? (meta.is_new ? "always" : "never") : null);

  const createdAt = trip.created_at || meta.created_at || meta.uploaded_at || null;

  let isNew = false;
  if (newTagOverride === "always" || meta.is_new === true) {
    isNew = true;
  } else if (newTagOverride === "never" || meta.is_new === false) {
    isNew = false;
  } else if (createdAt) {
    const createdTime = new Date(createdAt).getTime();
    if (!isNaN(createdTime)) {
      const SIXTY_DAYS_MS = 60 * 24 * 60 * 60 * 1000;
      const age = Date.now() - createdTime;
      isNew = age >= 0 && age <= SIXTY_DAYS_MS;
    }
  }

  const isFeatured =
    meta.is_featured !== undefined
      ? Boolean(meta.is_featured)
      : meta.featured !== undefined
        ? Boolean(meta.featured)
        : trip.is_featured !== undefined
          ? Boolean(trip.is_featured)
          : false;

  const languages =
    meta.languages ||
    meta.languages_available ||
    trip.languages ||
    trip.languages_available ||
    null;

  const customVatRate =
    meta.vat_rate !== undefined
      ? Number(meta.vat_rate)
      : trip.vat_rate !== undefined
        ? Number(trip.vat_rate)
        : null;
  const vatRate = customVatRate !== null ? customVatRate : isSpain ? 21 : 0;
  const basePrice4h = firstNumber(
    meta.base_price_4h,
    meta.price_4h,
    trip.base_price_4h,
    trip.price_4h,
  );
  const basePrice8h = firstNumber(
    meta.base_price_8h,
    meta.price_8h,
    trip.base_price_8h,
    trip.price_8h,
  );
  const pricingMatrix = meta.pricing_matrix || trip.pricing_matrix || undefined;
  const seoTitle = translation?.seo_title || meta.seo_title || trip.seo_title || null;
  const seoDescription =
    translation?.seo_description || meta.seo_description || trip.seo_description || null;
  const seoKeywords = meta.seo_keywords || trip.seo_keywords || null;

  const highlights =
    Array.isArray(translation?.highlights) && translation.highlights.length > 0
      ? translation.highlights
      : Array.isArray(meta.highlights) && meta.highlights.length > 0
        ? meta.highlights
        : undefined;

  return {
    slug: tripSlug(trip),
    title: translation?.title || trip.title || "",
    city,
    destinationSlug: tripDestinationSlug(trip, slugById),
    description: translation?.description || trip.description || null,
    heroImage,
    gallery,
    meta: [],
    relatedSlugs: [],
    duration: trip.duration || (trip.duration_days ? `${trip.duration_days} Days` : "4h"),
    duration_days: durationDays,
    min_pax: minPax,
    max_pax: maxPax,
    customizable,
    is_bookable: isBookable,
    vat_rate: vatRate,
    base_price_4h: basePrice4h !== null ? basePrice4h : undefined,
    base_price_8h: basePrice8h !== null ? basePrice8h : undefined,
    pricing_matrix: pricingMatrix,
    seo_title: seoTitle,
    seo_description: seoDescription,
    seo_keywords: seoKeywords,
    highlights,
    departures: Array.isArray(meta.departures)
      ? meta.departures
      : Array.isArray(trip.departures)
        ? trip.departures
        : [],
    operating_days: Array.isArray(meta.operating_days)
      ? meta.operating_days
      : Array.isArray(trip.operating_days)
        ? trip.operating_days
        : [],
    open_dates: Array.isArray(meta.open_dates) ? meta.open_dates : [],
    closed_dates: Array.isArray(meta.closed_dates) ? meta.closed_dates : [],
    is_recommended: isRecommended,
    is_featured: isFeatured,
    is_new: isNew,
    new_tag_override: newTagOverride,
    languages,
    created_at: createdAt,
    uploaded_at: meta.uploaded_at || createdAt,
  };
}

export function isPublicTourItem(item: Pick<TourListItem, "title" | "slug">): boolean {
  if (!item.title || !item.title.trim()) return false;
  if (item.title.trim().toLowerCase() === "untitled") return false;
  if (EXCLUDED_TOUR_SLUGS.has(item.slug.toLowerCase())) return false;
  return true;
}

export function dedupeBySlug<T extends { slug: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.slug)) return false;
    seen.add(item.slug);
    return true;
  });
}

/**
 * Strip heavy fields that catalogue cards never render so the SSR payload and
 * the client RPC stay small. The description becomes a plain-text excerpt
 * (still searchable on /tours).
 */
export function toLeanTourListItem(item: TourListItem): TourListItem {
  return {
    slug: item.slug,
    title: item.title,
    city: item.city,
    destinationSlug: item.destinationSlug ?? null,
    description: item.description ? excerpt(htmlToText(item.description), 160) : null,
    heroImage: item.heroImage,
    gallery: (item.gallery || []).slice(0, 3),
    meta: [],
    relatedSlugs: [],
    duration: item.duration,
    duration_days: item.duration_days,
    is_bookable: item.is_bookable,
    is_recommended: item.is_recommended,
    is_featured: item.is_featured,
    is_new: item.is_new,
    languages: item.languages,
    departures: [],
    operating_days: [],
    open_dates: [],
    closed_dates: [],
  };
}

/** Full public tour list from raw admin trips (filtered, normalised, deduplicated). */
export function buildPublicTourList(
  rawTrips: RawTrip[],
  language?: string,
  slugById?: Map<string, string>,
): TourListItem[] {
  const items = rawTrips
    .filter((t) => isPublicTrip(t, "tour"))
    .map((t) => rawTripToTourListItem(t, language, slugById))
    .filter(isPublicTourItem);
  return dedupeBySlug(items);
}

export function findRawTripBySlug(rawTrips: RawTrip[], slug: string): RawTrip | undefined {
  const wanted = slug.toLowerCase();
  return rawTrips.find(
    (t) => tripSlug(t).toLowerCase() === wanted || String(t.id).toLowerCase() === wanted,
  );
}

export function splitDescription(descRaw: unknown): string[] {
  if (Array.isArray(descRaw)) return descRaw.map(String);
  if (typeof descRaw === "string" && descRaw.includes("\n\n")) {
    return descRaw
      .split("\n\n")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [String(descRaw ?? "")];
}

/** Build the detail shape (synchronous part; on-the-fly translation happens in the server function). */
export function buildTourDetail(
  raw: RawTrip,
  language?: string,
  slugById?: Map<string, string>,
): TourDetail {
  const baseItem = rawTripToTourListItem(raw, language, slugById);
  const meta = parseTripMetadata(raw);
  const langKey = normalizeLangCode(language);
  const translation = displayableTranslation(meta, langKey);
  const descRaw = translation?.description || raw.description || meta.description || "";
  const highlights =
    Array.isArray(translation?.highlights) && translation.highlights.length > 0
      ? translation.highlights
      : Array.isArray(meta.highlights) && meta.highlights.length > 0
        ? meta.highlights
        : undefined;
  return {
    ...baseItem,
    title: translation?.title || baseItem.title,
    city: translation?.city || translation?.destination || baseItem.city,
    description: splitDescription(descRaw),
    highlights,
    sourceUrl: meta.sourceUrl || null,
    trip_metadata: meta,
  };
}

/** Case-insensitive, accent-insensitive city comparison used for destination ↔ tour relationships (SEO-16). */
export function normalizeCityName(value: string | null | undefined): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function tourMatchesCity(item: { city: string }, cityName: string): boolean {
  const a = normalizeCityName(item.city);
  const b = normalizeCityName(cityName);
  if (!a || !b) return false;
  return a === b || a.includes(b) || b.includes(a);
}
