import type {
  BlogPostsResponse,
  DestinationListResponse,
  DestinationOut,
  EventsInfoResponse,
  InquiryCreate,
  InquiryResponse,
  NewsResponse,
  RegionCount,
  RegionsResponse,
  ReviewsResponse,
  StatsResponse,
  TestimonialsResponse,
  TourDetail,
  TourListItem,
  TourListResponse,
  TourPackagesResponse,
  PageGalleryOut,
} from "./types";

export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL ?? "";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ??
  import.meta.env.VITE_TOURS_API_BASE_URL ??
  (BACKEND_URL ? `${BACKEND_URL}/tours/api` : "");

// Tours are authored in we_travel_service (via the ops "Create Trip" flow) and served
// from its own public read API, separate from the rest of the content in tours_service.
export const WE_TRAVEL_API_BASE_URL =
  import.meta.env.VITE_WE_TRAVEL_API_URL ??
  (import.meta.env.VITE_API_BASE_URL
    ? `${import.meta.env.VITE_API_BASE_URL}/public`
    : BACKEND_URL
      ? `${BACKEND_URL}/we-travel/api/v1/public`
      : "");

export class ApiError extends Error {
  status: number;
  fields?: Record<string, string>;

  constructor(status: number, message: string, fields?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}

function buildQuery<T extends object>(params?: T): string {
  if (!params) return "";
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

async function apiFetch<T>(
  path: string,
  init?: RequestInit,
  baseUrl: string = API_BASE_URL,
): Promise<T> {
  let preferredLang: string | null = null;
  if (typeof window !== "undefined" && window.localStorage) {
    preferredLang = window.localStorage.getItem("app_lang") || window.localStorage.getItem("preferred_language") || window.localStorage.getItem("lang") || window.localStorage.getItem("language");
  }

  let finalPath = path;
  if (preferredLang) {
    try {
      const url = new URL(path, "http://localhost");
      if (!url.searchParams.has("lang")) {
        url.searchParams.set("lang", preferredLang);
        finalPath = url.pathname + url.search + url.hash;
      }
    } catch {
      const connector = path.includes("?") ? "&" : "?";
      finalPath = `${path}${connector}lang=${encodeURIComponent(preferredLang)}`;
    }
  }

  const res = await fetch(`${baseUrl}${finalPath}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, body?.error ?? res.statusText, body?.fields);
  }

  return res.json() as Promise<T>;
}

export interface DestinationsParams {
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

// This is the tours (Artchitectours) site, not the trips/we_travel app, so
// destinations are read only from tours_service — never merged with
// we_travel_service's trip-planning destinations.
export async function getDestinations(
  params?: DestinationsParams,
): Promise<DestinationListResponse> {
  return apiFetch<DestinationListResponse>(`/destinations${buildQuery(params)}`);
}

export async function getDestination(slug: string): Promise<DestinationOut> {
  return apiFetch<DestinationOut>(`/destinations/${encodeURIComponent(slug)}`);
}

export async function getDestinationRegions(): Promise<RegionsResponse> {
  const data: RegionCount[] = (
    await apiFetch<RegionsResponse>(`/destinations/regions`).catch((): RegionsResponse => ({ data: [] }))
  ).data;
  return { data };
}

export interface ToursParams {
  slugs?: string;
  city?: string;
  limit?: number;
  page?: number;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Varied stock photos for tours whose destination has no usable image (either
// no match, or a broken image_url like the leftover localhost:8000 upload
// paths from the original WordPress import). Picking by a hash of the tour's
// own title — rather than one single fallback — avoids every unmatched tour
// looking identical.
const FALLBACK_TOUR_IMAGES = [
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1517090504586-fde19ea6066f?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1460574283810-2aab119d8511?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1541417904950-b855846fe074?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1481026469463-66327c86e544?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1524293581917-878a6d017c71?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1444723121867-7a241cacace9?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1496568816309-51d7c20e3b21?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1449844908441-8829872d2607?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1431274172761-fca41d930114?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1546412414-8035e1776c9a?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1523217582562-09d0def993a6?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1524230659092-07f99a75c013?w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=1200&auto=format&fit=crop",
];

function isUsableImage(url: string | undefined | null): url is string {
  return Boolean(url) && !url!.includes("localhost");
}

function hashIndex(seed: string, length: number): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  return Math.abs(hash) % length;
}

// Picks a stable-but-varied image per seed. Starts at a hashed index into the
// pool, then probes forward for one not already used elsewhere in this batch —
// so with a finite pool, each image only repeats once every image has already
// been used at least once, instead of clustering on a few favorites.
function pickDistinctImage(seed: string, pool: readonly string[], used: Set<string>): string {
  const start = hashIndex(seed, pool.length);
  for (let i = 0; i < pool.length; i++) {
    const candidate = pool[(start + i) % pool.length];
    if (!used.has(candidate)) {
      used.add(candidate);
      return candidate;
    }
  }
  const candidate = pool[start];
  used.add(candidate);
  return candidate;
}

// The site's "tours" listing/detail pages showcase our tour_packages content
// (tours_service), matched to their city via destinations (tours_service) —
// not we_travel_service's booking-departure schedule, which is a separate,
// mostly-empty concept (real scheduled trips created via the ops CRM).
let toursCache: Promise<TourListItem_[]> | null = null;

interface TourListItem_ extends TourDetail {
  __city: string;
}

async function loadDerivedTours(): Promise<TourListItem_[]> {
  if (!toursCache) {
    toursCache = Promise.all([getTourPackages(), getDestinations({ limit: 500 })]).then(
      ([packagesRes, destinationsRes]) => {
        const destByName = new Map(destinationsRes.data.map((d) => [d.name.toLowerCase(), d]));
        const citiesWithRealPhoto = new Set<string>();
        const usedFallbackImages = new Set<string>();

        return packagesRes.data.map((p, i) => {
          const parts = p.title.split(/\s[-–—]\s/);
          const city = parts.length >= 2 ? parts[0].trim() : "Worldwide";
          const cityKey = city.toLowerCase();
          const dest = destByName.get(cityKey);

          // Show each destination's real photo once (its first tour); every
          // other tour for that city, plus any tour with no destination
          // match, draws a distinct picture from the fallback pool instead of
          // repeating the same single image across dozens of cards.
          let heroImage: string;
          if (isUsableImage(dest?.image) && !citiesWithRealPhoto.has(cityKey)) {
            heroImage = dest!.image;
            citiesWithRealPhoto.add(cityKey);
          } else {
            heroImage = pickDistinctImage(p.title + i, FALLBACK_TOUR_IMAGES, usedFallbackImages);
          }

          return {
            slug: `${slugify(p.title)}-${i}`,
            title: p.title,
            city,
            heroImage,
            gallery: [heroImage],
            meta: [{ label: "Duration", value: p.duration }],
            relatedSlugs: [] as string[],
            description: [p.body],
            sourceUrl: dest?.sourceUrl ?? null,
            __city: city,
          };
        });
      },
    );
  }
  return toursCache;
}

export async function getTours(params?: ToursParams): Promise<TourListResponse> {
  const all = await loadDerivedTours();

  let filtered = all;
  if (params?.slugs) {
    const wanted = new Set(params.slugs.split(","));
    filtered = filtered.filter((t) => wanted.has(t.slug));
  } else if (params?.city) {
    filtered = filtered.filter((t) => t.city.toLowerCase() === params.city!.toLowerCase());
  }

  const limit = params?.limit ?? 12;
  const data = filtered.slice(0, limit).map(({ __city, ...t }) => t);

  return { data, meta: { total: filtered.length, page: null, limit } };
}

export async function getTour(slug: string): Promise<TourDetail> {
  const all = await loadDerivedTours();
  const tour = all.find((t) => t.slug === slug);
  if (!tour) throw new ApiError(404, "Tour not found");

  const relatedSlugs = all
    .filter((t) => t.slug !== slug && t.city === tour.city)
    .slice(0, 6)
    .map((t) => t.slug);

  const { __city, ...rest } = tour;
  return { ...rest, relatedSlugs };
}

export function getTourPackages() {
  return apiFetch<TourPackagesResponse>(`/tour-packages`);
}

export interface ReviewsParams {
  context?: string;
  limit?: number;
}

export function getReviews(params?: ReviewsParams) {
  return apiFetch<ReviewsResponse>(`/reviews${buildQuery(params)}`);
}

export interface TestimonialsParams {
  tag?: string;
  limit?: number;
  lang?: string;
}

export function getTestimonials(params?: TestimonialsParams) {
  return apiFetch<TestimonialsResponse>(`/testimonials${buildQuery(params)}`);
}

export interface BlogPostsParams {
  limit?: number;
  tag?: string;
}

export function getBlogPosts(params?: BlogPostsParams) {
  return apiFetch<BlogPostsResponse>(`/blog-posts${buildQuery(params)}`);
}

export interface NewsParams {
  limit?: number;
}

export function getNews(params?: NewsParams) {
  return apiFetch<NewsResponse>(`/news${buildQuery(params)}`);
}

export function getEventsInfo(lang?: string) {
  return apiFetch<EventsInfoResponse>(`/events-info${lang ? `?lang=${lang}` : ""}`);
}

export function getStats() {
  return apiFetch<StatsResponse>(`/stats`);
}

export function createInquiry(payload: InquiryCreate) {
  return apiFetch<InquiryResponse>(`/inquiries`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getPageGallery(pageSlug: string) {
  return apiFetch<PageGalleryOut>(`/page-galleries/${pageSlug}`);
}

export interface TripInquiryCreate {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  destination?: string;
  groupSize?: number;
  inquiryType: string;
  message: string;
  language: string;
  subscribeNewsletter: boolean;
}

export const TRIP_API_BASE_URL =
  import.meta.env.VITE_TRIP_API_BASE_URL ??
  (BACKEND_URL ? `${BACKEND_URL}/api/v1/trip` : "http://localhost:8000/api/v1/trip");

export function createTripInquiry(payload: TripInquiryCreate) {
  return apiFetch<{ id: string; status: string }>(
    `/inquiries`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    TRIP_API_BASE_URL,
  );
}
