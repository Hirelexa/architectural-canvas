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
import { normalizeLangCode, translateTourData } from "../translator";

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
  (BACKEND_URL ? `${BACKEND_URL}/we-travel/api/v1` : "http://localhost:8000/we-travel/api/v1");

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
    let errorMsg = res.statusText || "Request failed";
    if (typeof body?.detail === "string") {
      errorMsg = body.detail;
    } else if (Array.isArray(body?.detail)) {
      errorMsg = body.detail.map((e: any) => e.msg || JSON.stringify(e)).join("; ");
    } else if (body?.error) {
      errorMsg = body.error;
    } else if (body?.message) {
      errorMsg = body.message;
    }
    throw new ApiError(res.status, errorMsg, body?.fields);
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
const EXCLUDED_DESTINATION_SLUGS = new Set<string>(["17230-palam-s-girona", "hyb"]);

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

function rawTripToTourListItem(trip: any, language?: string): TourListItem {
  let meta: any = {};
  if (trip.trip_metadata) {
    try {
      meta =
        typeof trip.trip_metadata === "string"
          ? JSON.parse(trip.trip_metadata)
          : trip.trip_metadata;
    } catch {}
  }

  const langKey = normalizeLangCode(language);
  const translation: any =
    langKey !== "en" && meta.translations && typeof meta.translations === "object"
      ? meta.translations[langKey]
      : null;

  const isBookable =
    meta.is_bookable !== undefined ? Boolean(meta.is_bookable) : trip.is_bookable !== false;
  const rawCity = trip.destination || trip.city || "";
  const city = translation?.city || translation?.destination || rawCity;
  const isSpain =
    city.toLowerCase().includes("spain") ||
    ["barcelona", "madrid", "seville", "valencia", "bilbao"].some((c) =>
      city.toLowerCase().includes(c),
    );
  const gallery = (meta.gallery || []).filter(Boolean);
  const heroImage =
    trip.cover_image ||
    gallery[0] ||
    "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop";

  let slug = trip.slug;
  if (!slug) {
    slug =
      (trip.title || "tour")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      (trip.id || "0");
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
      isNew = Date.now() - createdTime >= 0 && Date.now() - createdTime <= SIXTY_DAYS_MS;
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
  const seoDescription = translation?.seo_description || meta.seo_description || trip.seo_description || null;
  const seoKeywords = meta.seo_keywords || trip.seo_keywords || null;

  const highlights = Array.isArray(translation?.highlights) && translation.highlights.length > 0
    ? translation.highlights
    : Array.isArray(meta.highlights) && meta.highlights.length > 0
      ? meta.highlights
      : undefined;

  return {
    slug,
    title: translation?.title || trip.title || "",
    city: city,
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
    is_recommended: isRecommended,
    is_featured: isFeatured,
    is_new: isNew,
    new_tag_override: newTagOverride,
    languages: languages,
    created_at: createdAt,
    uploaded_at: meta.uploaded_at || createdAt,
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
        const meta =
          typeof t.trip_metadata === "string" ? JSON.parse(t.trip_metadata) : t.trip_metadata;
        tripType = (meta.tripType || "").toLowerCase();
      } catch {}
    }
    return !tripType || tripType === "tour" || tripType === "both";
  });
}

export async function getTours(params?: ToursParams, language?: string): Promise<TourListResponse> {
  const rawTrips = await fetchAllRawTrips();
  const filtered = filterBookableTripType(rawTrips);

  let items = filtered.map((t) => rawTripToTourListItem(t, language)).filter(isPublicTourItem);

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

export async function getTour(slug: string, language?: string): Promise<TourDetail> {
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

  const baseItem = rawTripToTourListItem(matched, language);
  if (!isPublicTourItem(baseItem)) {
    throw new ApiError(404, "Tour not found");
  }

  let meta: any = {};
  if (matched.trip_metadata) {
    try {
      meta =
        typeof matched.trip_metadata === "string"
          ? JSON.parse(matched.trip_metadata)
          : matched.trip_metadata;
    } catch {}
  }

  const langKey = normalizeLangCode(language);
  const translation = langKey !== "en" && meta.translations ? meta.translations[langKey] : null;

  let descRaw = translation?.description || matched.description || meta.description || "";
  let highlights = Array.isArray(translation?.highlights) && translation.highlights.length > 0
    ? translation.highlights
    : Array.isArray(meta.highlights) && meta.highlights.length > 0
      ? meta.highlights
      : undefined;

  let title = translation?.title || baseItem.title;
  let city = translation?.city || translation?.destination || baseItem.city;

  // If language is not English and no saved translation existed for this tour,
  // dynamically translate the content on-the-fly as a graceful fallback.
  if (langKey !== "en" && !translation) {
    try {
      const dynamicTrans = await translateTourData({
        title: baseItem.title,
        city: baseItem.city,
        description: descRaw,
        highlights: highlights || [],
      }, langKey);

      if (dynamicTrans.title) title = dynamicTrans.title;
      if (dynamicTrans.city) city = dynamicTrans.city;
      if (dynamicTrans.description && dynamicTrans.description.length > 0) {
        descRaw = dynamicTrans.description;
      }
      if (dynamicTrans.highlights && dynamicTrans.highlights.length > 0) {
        highlights = dynamicTrans.highlights;
      }
    } catch {
      // Graceful fallback to original content
    }
  }

  let description: string[];
  if (Array.isArray(descRaw)) {
    description = descRaw;
  } else if (typeof descRaw === "string" && descRaw.includes("\n\n")) {
    description = descRaw.split("\n\n").map((s) => s.trim()).filter(Boolean);
  } else {
    description = [String(descRaw)];
  }

  return {
    ...baseItem,
    title,
    city,
    description,
    highlights,
    sourceUrl: meta.sourceUrl || null,
    trip_metadata: meta,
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

export function getCmsPage(pageSlug: string, lang?: string) {
  return apiFetch<CmsPageOut>(`/cms/pages/${pageSlug}${lang ? `?lang=${lang}` : ""}`);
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
  date?: string;
  recaptchaToken?: string;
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
  bank_return_url?: string;
}

export interface PublicBookingResult {
  id: string;
  status: string;
  message: string;
  paypalOrderId?: string | null;
  bank_redirect_url?: string | null;
  bank_transaction_id?: string | null;
  bank_return_reachable?: boolean | null;
  payment_status?: string | null;
  currency?: string | null;
  grand_total?: number | null;
  due_now?: number | null;
  pending_balance?: number | null;
  reference?: string | null;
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

export async function fetchPublicBankPaymentStatus(
  bookingId: string,
): Promise<PublicBookingResult> {
  return apiFetch<PublicBookingResult>(
    `/bookings/${encodeURIComponent(bookingId)}/bank-status`,
    { method: "POST" },
    WE_TRAVEL_API_BASE_URL,
  );
}

export async function retryPublicBankPayment(
  bookingId: string,
  returnUrl: string,
): Promise<{
  bank_transaction_id: string;
  bank_redirect_url: string;
  bank_return_reachable: boolean;
}> {
  return apiFetch<{
    bank_transaction_id: string;
    bank_redirect_url: string;
    bank_return_reachable: boolean;
  }>(
    `/bookings/${encodeURIComponent(bookingId)}/bank-retry`,
    { method: "POST", body: JSON.stringify({ bank_return_url: returnUrl }) },
    WE_TRAVEL_API_BASE_URL,
  );
}

export interface BankTransferSettings {
  account_holder?: string | null;
  bankAccountHolder?: string | null;
  bank_name?: string | null;
  bankName?: string | null;
  iban?: string | null;
  bankIban?: string | null;
  swift_bic?: string | null;
  bankSwift?: string | null;
  address?: string | null;
}

export function fetchBankTransferSettings(): Promise<BankTransferSettings | undefined> {
  return apiFetch<BankTransferSettings>(
    "/settings/bank-transfer",
    {},
    WE_TRAVEL_API_BASE_URL,
  ).catch(() => undefined);
}

// ── Personalized Payment Links ──────────────────────────────────
export interface PaymentLinkPublicData {
  token: string;
  client_name: string;
  client_email: string;
  tour_reference?: string | null;
  description?: string | null;
  amount: number;
  currency: string;
  status: "pending" | "paid" | "expired" | "failed" | "cancelled";
  expires_at: string;
  paid_at?: string | null;
  provider_ref?: string | null;
}

export function fetchPublicPaymentLink(token: string): Promise<PaymentLinkPublicData> {
  const cleanToken = (token || "").trim();
  return apiFetch<PaymentLinkPublicData>(
    `/payment-links/${encodeURIComponent(cleanToken)}`,
    {},
    WE_TRAVEL_API_BASE_URL,
  );
}

export function createPaymentLinkPaypalOrder(token: string): Promise<{ order_id: string }> {
  const cleanToken = (token || "").trim();
  return apiFetch<{ order_id: string }>(
    `/payment-links/${encodeURIComponent(cleanToken)}/create-paypal-order`,
    { method: "POST" },
    WE_TRAVEL_API_BASE_URL,
  );
}

export function capturePaymentLinkPaypalOrder(
  token: string,
  orderId: string,
): Promise<{ status: string; provider_ref: string }> {
  const cleanToken = (token || "").trim();
  return apiFetch<{ status: string; provider_ref: string }>(
    `/payment-links/${encodeURIComponent(cleanToken)}/capture-paypal-order`,
    {
      method: "POST",
      body: JSON.stringify({ order_id: orderId }),
    },
    WE_TRAVEL_API_BASE_URL,
  );
}

export function createPaymentLinkStripeIntent(
  token: string,
): Promise<{ client_secret: string; payment_intent_id: string }> {
  const cleanToken = (token || "").trim();
  return apiFetch<{ client_secret: string; payment_intent_id: string }>(
    `/payment-links/${encodeURIComponent(cleanToken)}/create-stripe-intent`,
    { method: "POST" },
    WE_TRAVEL_API_BASE_URL,
  );
}

export function confirmPaymentLinkPayment(
  token: string,
  payload: { payment_method: string; provider_ref: string; raw_metadata?: string },
): Promise<{ status: string; provider_ref: string }> {
  const cleanToken = (token || "").trim();
  return apiFetch<{ status: string; provider_ref: string }>(
    `/payment-links/${encodeURIComponent(cleanToken)}/confirm`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    WE_TRAVEL_API_BASE_URL,
  );
}
