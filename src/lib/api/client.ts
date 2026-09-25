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
  CmsPageOut,
  CmsFormOut,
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
      : "http://localhost:8000/we-travel/api/v1/public");

export const WE_TRAVEL_ADMIN_API_BASE_URL =
  import.meta.env.VITE_WE_TRAVEL_ADMIN_API_URL ??
  import.meta.env.VITE_API_BASE_URL ??
  (BACKEND_URL
    ? `${BACKEND_URL}/we-travel/api/v1`
    : "http://localhost:8000/we-travel/api/v1");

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
    preferredLang =
      window.localStorage.getItem("app_lang") ||
      window.localStorage.getItem("preferred_language") ||
      window.localStorage.getItem("lang") ||
      window.localStorage.getItem("language");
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

// Destinations/tours that were migrated incorrectly (not a real bookable
// destination, placeholder content, etc.) and should never appear publicly.
// Keep this list in sync with any backend content clean-up; once the
// underlying records are removed/fixed in we_travel_service this can shrink.
const EXCLUDED_DESTINATION_SLUGS = new Set<string>([
  "17230-palam-s-girona",
  "hyb",
]);

// Fetch destinations from the database-backed we_travel_service
export async function getDestinations(
  params?: DestinationsParams,
): Promise<DestinationListResponse> {
  const res = await apiFetch<DestinationListResponse>(
    `/destinations${buildQuery(params)}`,
    undefined,
    WE_TRAVEL_API_BASE_URL,
  );
  const data = res.data.filter((d) => !EXCLUDED_DESTINATION_SLUGS.has(d.slug));
  const removed = res.data.length - data.length;
  return {
    data,
    meta: { ...res.meta, total: Math.max(0, (res.meta?.total ?? data.length) - removed) },
  };
}

export async function getDestination(slug: string): Promise<DestinationOut> {
  if (EXCLUDED_DESTINATION_SLUGS.has(slug)) {
    throw new ApiError(404, "Destination not found");
  }
  return apiFetch<DestinationOut>(
    `/destinations/${encodeURIComponent(slug)}`,
    undefined,
    WE_TRAVEL_API_BASE_URL,
  );
}

export async function getDestinationRegions(): Promise<RegionsResponse> {
  const data: RegionCount[] = (
    await apiFetch<RegionsResponse>(
      `/destinations/regions`,
      undefined,
      WE_TRAVEL_API_BASE_URL,
    ).catch((): RegionsResponse => ({ data: [] }))
  ).data;
  return { data };
}

export interface ToursParams {
  slugs?: string;
  city?: string;
  limit?: number;
  page?: number;
}

// Placeholder/invalid tours left over from the content migration (empty or
// "Untitled" title, no real content). Hidden from all public listings and
// recommendations; kept out of getTour() too so direct links 404 cleanly.
// Keep in sync with any backend clean-up in we_travel_service.
const EXCLUDED_TOUR_SLUGS = new Set<string>(["untitled"]);

function firstNumber(...values: unknown[]): number | null {
  for (const v of values) {
    if (v === null || v === undefined || v === "") continue;
    const n = typeof v === "number" ? v : Number(v);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function rawTripToTourListItem(trip: any): TourListItem {
  let meta: any = {};
  if (trip.trip_metadata) {
    try {
      meta = typeof trip.trip_metadata === "string" ? JSON.parse(trip.trip_metadata) : trip.trip_metadata;
    } catch {}
  }

  const isBookable = meta.is_bookable !== undefined ? Boolean(meta.is_bookable) : (trip.is_bookable !== false);
  const city = trip.destination || trip.city || "";
  const isSpain = (city.toLowerCase().includes("spain") || ["barcelona", "madrid", "seville", "valencia", "bilbao"].some((c) => city.toLowerCase().includes(c)));
  const vatRate = isSpain ? 21 : 0;
  const gallery = (meta.gallery || []).filter(Boolean);
  const heroImage = trip.cover_image || gallery[0] || "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop";

  let slug = trip.slug;
  if (!slug) {
    slug = (trip.title || "tour")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") + "-" + (trip.id || "0");
  }

  // Structured group-size / duration / customizable fields, when the source
  // record actually has them, so the tour detail page doesn't have to fall
  // back to parsing them out of the free-text description.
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

  return {
    slug,
    title: trip.title || "",
    city: city,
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
    departures: Array.isArray(meta.departures) ? meta.departures : (Array.isArray(trip.departures) ? trip.departures : []),
    operating_days: Array.isArray(meta.operating_days) ? meta.operating_days : (Array.isArray(trip.operating_days) ? trip.operating_days : []),
  };
}

function isPublicTourItem(item: TourListItem): boolean {
  if (!item.title || !item.title.trim()) return false;
  if (item.title.trim().toLowerCase() === "untitled") return false;
  if (EXCLUDED_TOUR_SLUGS.has(item.slug.toLowerCase())) return false;
  return true;
}

async function fetchAllRawTrips(): Promise<any[]> {
  // Directly use the exact API endpoint used by Admin Portal (http://localhost:8000/we-travel/api/v1/trips?skip=0&limit=2000)
  const rawResponse = await apiFetch<any>(
    `/trips?skip=0&limit=2000`,
    undefined,
    WE_TRAVEL_ADMIN_API_BASE_URL,
  );

  return Array.isArray(rawResponse)
    ? rawResponse
    : Array.isArray(rawResponse?.data)
    ? rawResponse.data
    : Array.isArray(rawResponse?.items)
    ? rawResponse.items
    : [];
}

function filterBookableTripType(rawTrips: any[]): any[] {
  return rawTrips.filter((t: any) => {
    if (!t) return false;
    if (t.status === "draft") return false;
    let tripType = "";
    if (t.trip_metadata) {
      try {
        const meta = typeof t.trip_metadata === "string" ? JSON.parse(t.trip_metadata) : t.trip_metadata;
        tripType = (meta.tripType || "").toLowerCase();
      } catch {}
    }
    return !tripType || tripType === "tour" || tripType === "both";
  });
}

export async function getTours(params?: ToursParams): Promise<TourListResponse> {
  const rawTrips = await fetchAllRawTrips();
  const filtered = filterBookableTripType(rawTrips);

  let items = filtered.map(rawTripToTourListItem).filter(isPublicTourItem);

  // De-duplicate by slug (migrated content occasionally has repeated records).
  const seenSlugs = new Set<string>();
  items = items.filter((item) => {
    if (seenSlugs.has(item.slug)) return false;
    seenSlugs.add(item.slug);
    return true;
  });

  if (params?.city) {
    const cityQuery = params.city.trim().toLowerCase();
    if (cityQuery) {
      items = items.filter((item) => item.city.toLowerCase().includes(cityQuery));
    }
  }

  if (params?.slugs) {
    const slugList = params.slugs
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (slugList.length > 0) {
      const slugSet = new Set(slugList);
      items = items.filter((item) => slugSet.has(item.slug));
    }
  }

  const total = items.length;
  const page = params?.page && params.page > 0 ? params.page : 1;
  if (params?.limit && params.limit > 0) {
    const start = (page - 1) * params.limit;
    items = items.slice(start, start + params.limit);
  }

  return {
    data: items,
    meta: { total, page, limit: params?.limit ?? total },
  };
}

export async function getTour(slug: string): Promise<TourDetail> {
  if (EXCLUDED_TOUR_SLUGS.has(slug.toLowerCase())) {
    throw new ApiError(404, "Tour not found");
  }

  const rawTrips = await fetchAllRawTrips();

  const matched = rawTrips.find((t: any) => {
    const item = rawTripToTourListItem(t);
    return item.slug === slug || String(t.id) === slug;
  });

  if (!matched) {
    throw new ApiError(404, "Tour not found");
  }

  const baseItem = rawTripToTourListItem(matched);
  if (!isPublicTourItem(baseItem)) {
    throw new ApiError(404, "Tour not found");
  }

  let meta: any = {};
  if (matched.trip_metadata) {
    try {
      meta = typeof matched.trip_metadata === "string" ? JSON.parse(matched.trip_metadata) : matched.trip_metadata;
    } catch {}
  }

  const descRaw = matched.description || meta.description || "";
  const description = Array.isArray(descRaw) ? descRaw : [String(descRaw)];

  return {
    ...baseItem,
    description,
    sourceUrl: meta.sourceUrl || null,
  };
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

export function getCmsPage(pageSlug: string) {
  return apiFetch<CmsPageOut>(`/cms/pages/${pageSlug}`);
}

export function getCmsForm(formKey: string, lang?: string) {
  return apiFetch<CmsFormOut>(`/cms/forms/${formKey}${lang ? `?lang=${lang}` : ""}`);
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
  interests?: string;
  country?: string;
  favorite_destinations?: string;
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

export interface PublicBookingCreatePayload {
  tripSlug: string;
  name: string;
  email: string;
  phone: string;
  travelers: number;
  paymentMethod: string;
  departureDate?: string;
  tourId?: string;
  customAnswers?: Record<string, string>;
  paymentAmountType?: string;
  // Tour length ("4h" | "8h") — backend prices tours from its matrix with this.
  tourDuration?: string;
  // "card" when paid through PayPal's card funding source (adds the card fee).
  fundingSource?: string;
  // Site language the booking was made from ("en", "es", ...); stored on the booking.
  language?: string;
}

export interface PublicBookingResult {
  id: string;
  status: string;
  message: string;
  paypalOrderId?: string | null;
}

export function createPublicBooking(payload: PublicBookingCreatePayload) {
  return apiFetch<PublicBookingResult>(
    `/bookings`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    WE_TRAVEL_API_BASE_URL,
  );
}

export function confirmPaypalOrder(orderId: string) {
  return apiFetch<{ status: string }>(
    `/bookings/confirm-payment`,
    {
      method: "POST",
      body: JSON.stringify({ orderId }),
    },
    WE_TRAVEL_API_BASE_URL,
  );
}
