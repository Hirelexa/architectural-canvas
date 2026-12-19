export interface ListMeta {
  total: number;
  page?: number | null;
  limit?: number | null;
  pages?: number | null;
}

export interface DestinationOut {
  slug: string;
  name: string;
  country: string;
  continent: string;
  image: string;
  description: string;
  sourceUrl?: string | null;
  is_featured?: boolean | null;
  destination_type?: string | null;
  /** Database slug when the Tours site publishes a cleaner one (§3.2), e.g. "barcelona-4". */
  legacy_slug?: string | null;
  is_bookable?: boolean;
  vat_rate?: number;
  base_price_4h?: number;
  base_price_8h?: number;
}

export interface DestinationListResponse {
  data: DestinationOut[];
  meta: ListMeta;
}

export interface RegionCount {
  region: string;
  count: number;
}

export interface RegionsResponse {
  data: RegionCount[];
}

export interface TourMetaOut {
  label: string;
  value: string;
}

export interface TourListItem {
  slug: string;
  title: string;
  city: string;
  /**
   * Database slug of the Tours destination (city record) the tour is linked to,
   * null when unknown — e.g. "barcelona-4" (public URL /destinations/barcelona).
   * Client feedback 5.3 / 8.3; see tripDestinationSlug().
   */
  destinationSlug?: string | null;
  description?: string | null;
  heroImage: string;
  gallery: string[];
  meta: TourMetaOut[];
  relatedSlugs: string[];
  duration_days?: number | null;
  duration?: string | null;
  min_pax?: number | null;
  max_pax?: number | null;
  customizable?: boolean | null;
  is_bookable?: boolean;
  vat_rate?: number;
  base_price_4h?: number;
  base_price_8h?: number;
  pricing_matrix?: Record<string, Record<string, number>>;
  operating_days?: string[];
  /** Booking calendar (client feedback 04/12): days opened / closed by hand in the admin. */
  open_dates?: string[];
  closed_dates?: string[];
  departures?: Array<{ date: string; capacity?: number; booked?: number }>;
  is_recommended?: boolean;
  is_featured?: boolean;
  is_new?: boolean;
  new_tag_override?: "auto" | "always" | "never" | null;
  languages?: string | null;
  created_at?: string | null;
  uploaded_at?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  seo_keywords?: string | null;
  highlights?: string[];
}

export interface TourDetail extends Omit<TourListItem, "description"> {
  description: string[];
  sourceUrl?: string | null;
  highlights?: string[];
  trip_metadata?: any;
}

export interface TourListResponse {
  data: TourListItem[];
  meta: ListMeta;
  /** Catalogue-wide facets (independent of the current filters) for filter UIs. */
  facets?: {
    cities: string[];
    total: number;
    online: number;
    request: number;
  };
}

export interface TourPackageOut {
  duration: string;
  title: string;
  body: string;
}

export interface TourPackagesResponse {
  data: TourPackageOut[];
}

export interface ReviewOut {
  id: string;
  context: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface ReviewsResponse {
  data: ReviewOut[];
  meta: ListMeta;
}

export type TestimonialTag = "talks" | "workshops" | "events";

export interface TestimonialOut {
  id: string;
  tag: TestimonialTag;
  quote: string;
  authorName: string;
}

export interface TestimonialsResponse {
  data: TestimonialOut[];
}

export type BlogPostTag = "Essay" | "Journal" | "Guide" | "History";

export interface BlogPostOut {
  id: string;
  slug?: string;
  title: string;
  image: string;
  /** Primary category name (legacy card API used a 4-value union). */
  tag: string;
  /** Site-relative article URL (/blog/{slug}). */
  url: string;
  publishedAt: string;
  excerpt?: string;
  author?: string | null;
  categories?: string[];
}

export interface BlogPostsResponse {
  data: BlogPostOut[];
  meta: ListMeta;
}

export interface NewsArticleOut {
  id: string;
  image: string;
  title: string;
  body: string;
  url: string;
  publishedAt: string;
}

export interface NewsResponse {
  data: NewsArticleOut[];
}

export interface EventCategoryOut {
  title: string;
  body: string;
  images?: string[];
}

export interface EventOfferOut {
  title: string;
  body: string;
}

export interface EventProcessStepOut {
  step: string;
  title: string;
  body: string;
}

export interface EventsInfoResponse {
  categories: EventCategoryOut[];
  offer: EventOfferOut[];
  process: EventProcessStepOut[];
}

export interface StatsResponse {
  collaborators: number;
  cities: number;
  countries: number;
  personsPerYear: number;
  clients: number;
}

export type FormType =
  "contact" | "tour-package" | "tailor-made" | "talk" | "workshop" | "event" | "newsletter";
export type InquiryStatus = "received" | "in_review" | "responded" | "closed";

export interface InquiryCreate {
  formType: FormType;
  name: string;
  email: string;
  city?: string;
  country?: string;
  destination?: string;
  phone?: string;
  date?: string;
  packageType?: string;
  groupSize?: string;
  duration?: string;
  interests?: string;
  message: string;
  source?: string;
  language?: string;
  subscribeNewsletter?: boolean;
  recaptchaToken?: string;
  /** Bot trap (BotTrap.tsx): hidden honeypot value and ms the form was open. */
  website?: string;
  formElapsedMs?: number;
  /** Admin-added CMS form fields as {fieldKey: value}; saved on the inquiry and the contact. */
  fields?: Record<string, string>;
  /** Form fields 01/12: the form's privacy checkbox (tours.inquiries.privacy_consent). */
  privacyConsent?: boolean;
}

export interface InquiryResponse {
  id: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface ErrorResponse {
  error: string;
}

export interface ValidationErrorResponse {
  error: string;
  fields: Record<string, string>;
}

export interface PageGalleryOut {
  id: number;
  page_slug: string;
  image_urls: string | null;
  images: string[];
}

export interface PageGalleryListResponse {
  data: PageGalleryOut[];
}

export interface CmsSectionItemOut {
  id: number;
  title: string | null;
  subtitle: string | null;
  body: string | null;
  image_url: string | null;
  link_url: string | null;
  sort_order: number;
}

export interface CmsSectionOut {
  id: number;
  section_key: string;
  title: string | null;
  subtitle: string | null;
  body: string | null;
  image_url: string | null;
  /** Language-independent JSON; city pages use {"hidden": true} to hide a section. */
  media_json?: string | null;
  items: CmsSectionItemOut[];
}

export interface CmsPageOut {
  id: number;
  slug: string;
  title: string | null;
  is_published: boolean;
  sections: CmsSectionOut[];
}

export interface CmsFormFieldOut {
  id: number;
  name: string;
  label: string;
  field_type: string;
  required: boolean;
  options: string[] | null;
  sort_order: number;
}

export interface CmsFormOut {
  id: number;
  form_key: string;
  title: string | null;
  fields: CmsFormFieldOut[];
}
