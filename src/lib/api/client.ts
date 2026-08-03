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

// Destinations are the union of tours_service's seeded catalogue and
// destinations authored in we_travel_service (A-T-T's Inventory tab). Each
// source is fetched independently so one being unavailable doesn't blank
// out the other.
async function fetchDestinationsFrom(
  baseUrl: string,
  params?: DestinationsParams,
): Promise<DestinationListResponse> {
  try {
    return await apiFetch<DestinationListResponse>(
      `/destinations${buildQuery(params)}`,
      undefined,
      baseUrl,
    );
  } catch {
    return { data: [], meta: { total: 0, page: null, limit: null } };
  }
}

export async function getDestinations(
  params?: DestinationsParams,
): Promise<DestinationListResponse> {
  const [seeded, authored] = await Promise.all([
    fetchDestinationsFrom(API_BASE_URL, params),
    fetchDestinationsFrom(WE_TRAVEL_API_BASE_URL, params),
  ]);

  const bySlug = new Map<string, DestinationOut>();
  for (const d of seeded.data) bySlug.set(d.slug, d);
  for (const d of authored.data) if (!bySlug.has(d.slug)) bySlug.set(d.slug, d);

  let merged = Array.from(bySlug.values()).sort((a, b) => a.name.localeCompare(b.name));
  if (params?.limit) merged = merged.slice(0, params.limit);

  return {
    data: merged,
    meta: { total: seeded.meta.total + authored.meta.total, page: null, limit: params?.limit ?? null },
  };
}

export async function getDestination(slug: string): Promise<DestinationOut> {
  try {
    return await apiFetch<DestinationOut>(`/destinations/${encodeURIComponent(slug)}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return apiFetch<DestinationOut>(
        `/destinations/${encodeURIComponent(slug)}`,
        undefined,
        WE_TRAVEL_API_BASE_URL,
      );
    }
    throw err;
  }
}

export async function getDestinationRegions(): Promise<RegionsResponse> {
  const [seeded, authored] = await Promise.all([
    apiFetch<RegionsResponse>(`/destinations/regions`).catch((): RegionsResponse => ({ data: [] })),
    apiFetch<RegionsResponse>(`/destinations/regions`, undefined, WE_TRAVEL_API_BASE_URL).catch(
      (): RegionsResponse => ({ data: [] }),
    ),
  ]);

  const counts = new Map<string, number>();
  for (const r of [...seeded.data, ...authored.data]) {
    counts.set(r.region, (counts.get(r.region) ?? 0) + r.count);
  }
  const data: RegionCount[] = Array.from(counts, ([region, count]) => ({ region, count }));
  return { data };
}

export interface ToursParams {
  slugs?: string;
  city?: string;
  limit?: number;
  page?: number;
}

export function getTours(params?: ToursParams) {
  return apiFetch<TourListResponse>(
    `/tours${buildQuery({ ...params, site: "tour" })}`,
    undefined,
    WE_TRAVEL_API_BASE_URL,
  );
}

export function getTour(slug: string) {
  return apiFetch<TourDetail>(
    `/tours/${encodeURIComponent(slug)}?site=tour`,
    undefined,
    WE_TRAVEL_API_BASE_URL,
  );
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
