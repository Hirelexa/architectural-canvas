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
import type { DestinationDetail } from "../destinations/content";
import type {
  BlogIndexResponse,
  BlogPostResponse,
  BlogUnavailable,
  CityPostsInput,
  CityPostsResponse,
} from "./catalogue-functions";
import {
  EXCLUDED_DESTINATION_SLUGS,
  fetchCityPostsFn,
  fetchBlogIndexFn,
  fetchBlogPostFn,
  fetchDestinationFn,
  fetchDestinationsFn,
  fetchTourFn,
  fetchToursFn,
} from "./catalogue-functions";
import { API_BASE_URL, TRIP_API_BASE_URL, WE_TRAVEL_API_BASE_URL } from "./endpoints";

export {
  BACKEND_URL,
  API_BASE_URL,
  WE_TRAVEL_API_BASE_URL,
  WE_TRAVEL_ADMIN_API_BASE_URL,
  TRIP_API_BASE_URL,
} from "./endpoints";
export { EXCLUDED_DESTINATION_SLUGS };

export class ApiError extends Error {
  status: number;
  fields?: Record<string, string>;
  /** Machine-readable reason from `{"detail": {"code", "message"}}` errors (e.g. "date_closed"). */
  code?: string;

  constructor(status: number, message: string, fields?: Record<string, string>, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
    this.code = code;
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
    } else if (typeof body?.detail?.message === "string") {
      errorMsg = body.detail.message;
    } else if (body?.error) {
      errorMsg = body.error;
    } else if (body?.message) {
      errorMsg = body.message;
    }
    const code = typeof body?.detail?.code === "string" ? body.detail.code : undefined;
    throw new ApiError(res.status, errorMsg, body?.fields, code);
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
  /**
   * "Other destinations" of a city page (client feedback 2/12 §8): cities of the
   * same country first, then Featured destinations, then the same continent.
   */
  related_to?: string;
}

// Destinations are resolved by the catalogue server function (SSR-prefetched,
// cached, legacy content sanitised) — see src/server/catalogue.fn.ts.
export async function getDestinations(
  params?: DestinationsParams,
  language?: string,
): Promise<DestinationListResponse> {
  return fetchDestinationsFn({ data: { ...(params ?? {}), language } });
}

export async function getDestination(slug: string, language?: string): Promise<DestinationDetail> {
  const dest = await fetchDestinationFn({ data: { slug, language } });
  if (!dest) throw new ApiError(404, "Destination not found");
  return dest;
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
  /** City page: slug of its Tours destination — linked tours + tours matched by `city` name (§8.3). */
  destination?: string;
  /** Free-text match on title / city / excerpt (server-side). */
  q?: string;
  /** "online" = bookable online, "request" = quotation only. */
  bookable?: "online" | "request";
  limit?: number;
  page?: number;
  /** Only tours flagged recommended/featured by the admin. */
  recommendedOnly?: boolean;
}

// Tours are resolved by the catalogue server function (SEO-02): the server reads
// the inventory once, applies the public status/visibility rules and returns a
// lean, filtered list — the browser no longer downloads the raw 1.3 MB feed.
export async function getTours(params?: ToursParams, language?: string): Promise<TourListResponse> {
  return fetchToursFn({ data: { ...(params ?? {}), language } });
}

export async function getTour(slug: string, language?: string): Promise<TourDetail> {
  const tour = await fetchTourFn({ data: { slug, language } });
  if (!tour) throw new ApiError(404, "Tour not found");
  return tour;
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
  page?: number;
  /** Category name (kept as `tag` for backwards compatibility). */
  tag?: string;
  category?: string;
  q?: string;
}

function blogIndexInput(params?: BlogPostsParams) {
  return {
    page: params?.page,
    limit: params?.limit,
    category: params?.category ?? params?.tag,
    q: params?.q,
  };
}

/** Card list for homepage/tours modules (full WordPress blog, newest first). */
export async function getBlogPosts(params?: BlogPostsParams): Promise<BlogPostsResponse> {
  const res = await fetchBlogIndexFn({ data: blogIndexInput(params) });
  return {
    data: res.data.map((card) => ({
      id: card.id,
      slug: card.slug,
      title: card.title,
      image: card.coverImage ?? "",
      tag: card.categories.find((c) => c !== "Blog") ?? card.categories[0] ?? "Blog",
      url: `/blog/${card.slug}`,
      publishedAt: card.publishedAt ?? "",
      excerpt: card.excerpt,
      author: card.author,
      categories: card.categories,
    })),
    meta: res.meta,
  };
}

/** Recommended posts for a city page / the tour pages of that city (§5.3). */
export function getCityPosts(input: CityPostsInput): Promise<CityPostsResponse> {
  return fetchCityPostsFn({ data: input });
}

export function getBlogIndex(params?: BlogPostsParams): Promise<BlogIndexResponse> {
  return fetchBlogIndexFn({ data: blogIndexInput(params) });
}

/** The post, or `{ unavailable: true }` when the blog backend is down (only a missing post is a 404). */
export async function getBlogPost(slug: string): Promise<BlogPostResponse | BlogUnavailable> {
  const res = await fetchBlogPostFn({ data: { slug } });
  if (!res) throw new ApiError(404, "Article not found");
  return res;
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
  /** Client feedback 23/11 §4: each field has its own column in trip.inquiries. */
  city?: string;
  preferredDate?: string;
  packageType?: string;
  duration?: string;
  /** e.g. "Tours Website · contact" — distinguishes Tours from Trips enquiries. */
  source?: string;
  recaptchaToken?: string;
  /** Bot trap (BotTrap.tsx): hidden honeypot value and ms the form was open. */
  website?: string;
  formElapsedMs?: number;
  /** Admin-added CMS form fields as {fieldKey: value}; saved on the inquiry and the contact. */
  fields?: Record<string, string>;
  /** Form fields 01/12: the form's privacy checkbox (trip.inquiries.privacy_consent). */
  privacyConsent?: boolean;
}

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
  /** Client feedback 23/11 §10.1 — stored in users.first_name / last_name / country. */
  firstName?: string;
  lastName?: string;
  country?: string;
  /** Stored in bookings.notes ("Customer comments"). */
  comments?: string;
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
  // ── Form fields 01/12: each one has its own we_travel.bookings column ──
  /** Time slot chosen on step 1 ("morning" | "afternoon") and its start time. */
  schedule?: string;
  startingTime?: string;
  /** Invoice details (bookings.billing_*). */
  billingName?: string;
  billingVatNumber?: string;
  billingStreet?: string;
  billingNumber?: string;
  billingFloor?: string;
  billingPostalCode?: string;
  billingCity?: string;
  billingProvince?: string;
  billingCountry?: string;
  /** Passport / ID of the person booking (lead participant row). */
  passportNumber?: string;
  termsAccepted?: boolean;
  privacyConsent?: boolean;
  subscribeNewsletter?: boolean;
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

/** Booking calendar rules of a tour (client feedback 04/12), never cached. */
export interface TourAvailability {
  leadDays: number;
  today: string;
  earliestDate: string;
  operatingDays: string[];
  departures: string[];
  openDates: string[];
  closedDates: string[];
}

export function fetchTourAvailability(tripRef: string) {
  return apiFetch<TourAvailability>(
    `/bookings/availability/${encodeURIComponent(tripRef)}`,
    { cache: "no-store" },
    WE_TRAVEL_API_BASE_URL,
  );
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

// cf261126 payments — Admin → Payments → Payment methods (GET /public/settings/payment-methods).
// A gateway flag is true only when it is switched on AND configured on the server.
// Bank details are whatever the team entered; when bank_details_configured is false
// the checkout says the team will email them — an IBAN is never invented.
export interface PublicPaymentMethods {
  paypal_enabled: boolean;
  stripe_enabled: boolean;
  openbanking_enabled: boolean;
  bank_transfer_enabled: boolean;
  bank_details_configured: boolean;
  bank_account_holder: string | null;
  bank_iban: string | null;
  bank_swift: string | null;
  bank_name: string | null;
  bank_transfer_instructions: string | null;
}

// undefined when unreachable: callers then keep every method visible (the
// booking endpoint still refuses a method that is switched off).
export function fetchPaymentMethods(): Promise<PublicPaymentMethods | undefined> {
  return apiFetch<PublicPaymentMethods>(
    "/settings/payment-methods",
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
