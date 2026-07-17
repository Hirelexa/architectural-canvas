import type {
  BlogPostsResponse,
  DestinationListResponse,
  DestinationOut,
  EventsInfoResponse,
  InquiryCreate,
  InquiryResponse,
  NewsResponse,
  RegionsResponse,
  ReviewsResponse,
  StatsResponse,
  TestimonialsResponse,
  TourDetail,
  TourListResponse,
  TourPackagesResponse,
} from "./types";

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/tours/api";
// Tours are authored in we_travel_service (via the ops "Create Trip" flow) and served
// from its own public read API, separate from the rest of the content in tours_service.
export const WE_TRAVEL_API_BASE_URL =
  import.meta.env.VITE_WE_TRAVEL_API_URL ?? "http://localhost:8000/we-travel/api/v1/public";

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

async function apiFetch<T>(path: string, init?: RequestInit, baseUrl: string = API_BASE_URL): Promise<T> {
  const res = await fetch(`${baseUrl}${path}`, {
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
}

export function getDestinations(params?: DestinationsParams) {
  return apiFetch<DestinationListResponse>(`/destinations${buildQuery(params)}`);
}

export function getDestination(slug: string) {
  return apiFetch<DestinationOut>(`/destinations/${encodeURIComponent(slug)}`);
}

export function getDestinationRegions() {
  return apiFetch<RegionsResponse>(`/destinations/regions`);
}

export interface ToursParams {
  slugs?: string;
  city?: string;
  limit?: number;
  page?: number;
}

export function getTours(params?: ToursParams) {
  return apiFetch<TourListResponse>(`/tours${buildQuery(params)}`, undefined, WE_TRAVEL_API_BASE_URL);
}

export function getTour(slug: string) {
  return apiFetch<TourDetail>(`/tours/${encodeURIComponent(slug)}`, undefined, WE_TRAVEL_API_BASE_URL);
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

export function getEventsInfo() {
  return apiFetch<EventsInfoResponse>(`/events-info`);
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
