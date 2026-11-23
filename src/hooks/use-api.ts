import { keepPreviousData, queryOptions, useMutation, useQuery } from "@tanstack/react-query";
import * as api from "@/lib/api/client";
import type { InquiryCreate, CmsPageOut } from "@/lib/api/types";
import { useLanguage } from "@/lib/i18n";

export const queryKeys = {
  destinations: {
    list: (params?: api.DestinationsParams) => ["destinations", "list", params ?? {}] as const,
    detail: (slug: string) => ["destinations", "detail", slug] as const,
    regions: () => ["destinations", "regions"] as const,
  },
  tours: {
    list: (params?: api.ToursParams) => ["tours", "list", params ?? {}] as const,
    detail: (slug: string) => ["tours", "detail", slug] as const,
    packages: () => ["tours", "packages"] as const,
  },
  reviews: (params?: api.ReviewsParams) => ["reviews", params ?? {}] as const,
  testimonials: (params?: api.TestimonialsParams) => ["testimonials", params ?? {}] as const,
  blogPosts: (params?: api.BlogPostsParams) => ["blog-posts", params ?? {}] as const,
  blogIndex: (params?: api.BlogPostsParams) => ["blog-index", params ?? {}] as const,
  blogPost: (slug: string) => ["blog-post", slug] as const,
  cityPosts: (input: {
    citySlug?: string;
    cityName?: string;
    extraSlugs?: string[];
    limit?: number;
  }) => ["city-posts", input] as const,
  news: (params?: api.NewsParams) => ["news", params ?? {}] as const,
  eventsInfo: (lang?: string) => ["events-info", lang ?? ""] as const,
  stats: () => ["stats"] as const,
  pageGallery: (slug: string) => ["page-gallery", slug] as const,
  cmsPage: (slug: string) => ["cms-page", slug] as const,
  cmsForm: (formKey: string) => ["cms-form", formKey] as const,
};

// ---------------------------------------------------------------------------
// queryOptions — shared by route loaders (SSR prefetch) and the hooks below, so
// the server-rendered data hydrates the exact same cache entries (SEO-01).
// ---------------------------------------------------------------------------
export function destinationQueryOptions(slug: string, language: string = "ENG") {
  return queryOptions({
    queryKey: [...queryKeys.destinations.detail(slug), language],
    queryFn: () => api.getDestination(slug, language),
  });
}

export function destinationsQueryOptions(
  params?: api.DestinationsParams,
  language: string = "ENG",
) {
  return queryOptions({
    queryKey: [...queryKeys.destinations.list(params), language],
    queryFn: () => api.getDestinations(params, language),
    placeholderData: keepPreviousData,
  });
}

export function tourQueryOptions(slug: string, language: string = "ENG") {
  return queryOptions({
    queryKey: [...queryKeys.tours.detail(slug), language],
    queryFn: () => api.getTour(slug, language),
  });
}

export function toursQueryOptions(params?: api.ToursParams, language: string = "ENG") {
  return queryOptions({
    queryKey: [...queryKeys.tours.list(params), language],
    queryFn: () => api.getTours(params, language),
    placeholderData: keepPreviousData,
  });
}

export function blogPostsQueryOptions(params?: api.BlogPostsParams, language: string = "ENG") {
  return queryOptions({
    queryKey: [...queryKeys.blogPosts(params), language],
    queryFn: () => api.getBlogPosts(params),
    placeholderData: keepPreviousData,
  });
}

export function blogIndexQueryOptions(params?: api.BlogPostsParams) {
  return queryOptions({
    queryKey: queryKeys.blogIndex(params),
    queryFn: () => api.getBlogIndex(params),
    placeholderData: keepPreviousData,
  });
}

export function cityPostsQueryOptions(input: {
  citySlug?: string;
  cityName?: string;
  extraSlugs?: string[];
  limit?: number;
}) {
  return queryOptions({
    queryKey: queryKeys.cityPosts(input),
    queryFn: () => api.getCityPosts(input),
  });
}

export function useCityPosts(
  input: { citySlug?: string; cityName?: string; extraSlugs?: string[]; limit?: number },
  options?: { enabled?: boolean },
) {
  return useQuery({
    ...cityPostsQueryOptions(input),
    enabled: options?.enabled ?? Boolean(input.citySlug || input.cityName),
  });
}

export function blogPostQueryOptions(slug: string) {
  return queryOptions({
    queryKey: queryKeys.blogPost(slug),
    queryFn: () => api.getBlogPost(slug),
  });
}

export function reviewsQueryOptions(params?: api.ReviewsParams, language: string = "ENG") {
  return queryOptions({
    queryKey: [...queryKeys.reviews(params), language],
    queryFn: () => api.getReviews(params),
    placeholderData: keepPreviousData,
  });
}

export function cmsPageQueryOptions(pageSlug: string, language: string = "ENG") {
  return queryOptions({
    queryKey: [...queryKeys.cmsPage(pageSlug), language],
    queryFn: () => api.getCmsPage(pageSlug, language),
    retry: false,
  });
}

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------
export function useDestinations(params?: api.DestinationsParams) {
  const { language } = useLanguage();
  return useQuery(destinationsQueryOptions(params, language));
}

export function useDestination(slug: string) {
  const { language } = useLanguage();
  return useQuery(destinationQueryOptions(slug, language));
}

export function useDestinationRegions() {
  return useQuery({
    queryKey: queryKeys.destinations.regions(),
    queryFn: () => api.getDestinationRegions(),
  });
}

export function useTours(
  params?: api.ToursParams,
  options?: { enabled?: boolean },
  overrideLanguage?: string,
) {
  const { language: ctxLang } = useLanguage();
  const language = overrideLanguage || ctxLang;
  return useQuery({
    ...toursQueryOptions(params, language),
    enabled: options?.enabled,
  });
}

export function useTour(slug: string, overrideLanguage?: string) {
  const { language: ctxLang } = useLanguage();
  const language = overrideLanguage || ctxLang;
  return useQuery(tourQueryOptions(slug, language));
}

export function useTourPackages() {
  const { language } = useLanguage();
  return useQuery({
    queryKey: [...queryKeys.tours.packages(), language],
    queryFn: () => api.getTourPackages(),
  });
}

export function useReviews(params?: api.ReviewsParams) {
  const { language } = useLanguage();
  return useQuery(reviewsQueryOptions(params, language));
}

export function useTestimonials(params?: api.TestimonialsParams) {
  const { language } = useLanguage();
  const mergedParams = { ...params, lang: params?.lang || language };
  return useQuery({
    queryKey: [...queryKeys.testimonials(params), language],
    queryFn: () => api.getTestimonials(mergedParams),
  });
}

export function useBlogPosts(params?: api.BlogPostsParams) {
  const { language } = useLanguage();
  return useQuery(blogPostsQueryOptions(params, language));
}

export function useBlogIndex(params?: api.BlogPostsParams) {
  return useQuery(blogIndexQueryOptions(params));
}

export function useBlogPost(slug: string) {
  return useQuery(blogPostQueryOptions(slug));
}

export function useNews(params?: api.NewsParams) {
  const { language } = useLanguage();
  return useQuery({
    queryKey: [...queryKeys.news(params), language],
    queryFn: () => api.getNews(params),
  });
}

export function useEventsInfo(overrideLang?: string) {
  const { language } = useLanguage();
  const effectiveLang = overrideLang || language;
  return useQuery({
    queryKey: queryKeys.eventsInfo(effectiveLang),
    queryFn: () => api.getEventsInfo(effectiveLang),
  });
}

export function useStats() {
  return useQuery({
    queryKey: queryKeys.stats(),
    queryFn: () => api.getStats(),
  });
}

export function useCreateInquiry() {
  return useMutation({
    mutationFn: (payload: InquiryCreate) => api.createInquiry(payload),
  });
}

export function usePageGallery(pageSlug: string) {
  return useQuery({
    queryKey: queryKeys.pageGallery(pageSlug),
    queryFn: () => api.getPageGallery(pageSlug),
  });
}

export function useCmsPage(pageSlug: string) {
  const { language } = useLanguage();
  return useQuery(cmsPageQueryOptions(pageSlug, language));
}

export function getCmsSection(page: CmsPageOut | undefined | null, sectionKey: string) {
  return page?.sections.find((sec) => sec.section_key === sectionKey);
}

export function useCmsForm(formKey: string) {
  const { language } = useLanguage();
  return useQuery({
    queryKey: [...queryKeys.cmsForm(formKey), language],
    queryFn: () => api.getCmsForm(formKey, language),
    retry: false,
  });
}
