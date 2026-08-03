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

const FALLBACK_TOUR_IMAGE =
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop";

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

        return packagesRes.data.map((p, i) => {
          const parts = p.title.split(/\s[-–—]\s/);
          const city = parts.length >= 2 ? parts[0].trim() : "Worldwide";
          const dest = destByName.get(city.toLowerCase());
          const heroImage = dest?.image || FALLBACK_TOUR_IMAGE;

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
