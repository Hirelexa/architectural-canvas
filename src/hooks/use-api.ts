import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";
import * as api from "@/lib/api/client";
import type { InquiryCreate } from "@/lib/api/types";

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
  news: (params?: api.NewsParams) => ["news", params ?? {}] as const,
  eventsInfo: (lang?: string) => ["events-info", lang ?? ""] as const,
  stats: () => ["stats"] as const,
  pageGallery: (slug: string) => ["page-gallery", slug] as const,
};

export function destinationQueryOptions(slug: string) {
  return queryOptions({
    queryKey: queryKeys.destinations.detail(slug),
    queryFn: () => api.getDestination(slug),
  });
}

export function tourQueryOptions(slug: string) {
  return queryOptions({
    queryKey: queryKeys.tours.detail(slug),
    queryFn: () => api.getTour(slug),
  });
}

export function useDestinations(params?: api.DestinationsParams) {
  return useQuery({
    queryKey: queryKeys.destinations.list(params),
    queryFn: () => api.getDestinations(params),
  });
}

export function useDestination(slug: string) {
  return useQuery(destinationQueryOptions(slug));
}

export function useDestinationRegions() {
  return useQuery({
    queryKey: queryKeys.destinations.regions(),
    queryFn: () => api.getDestinationRegions(),
  });
}

export function useTours(params?: api.ToursParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.tours.list(params),
    queryFn: () => api.getTours(params),
    enabled: options?.enabled,
  });
}

export function useTour(slug: string) {
  return useQuery(tourQueryOptions(slug));
}

export function useTourPackages() {
  return useQuery({
    queryKey: queryKeys.tours.packages(),
    queryFn: () => api.getTourPackages(),
  });
}

export function useReviews(params?: api.ReviewsParams) {
  return useQuery({
    queryKey: queryKeys.reviews(params),
    queryFn: () => api.getReviews(params),
  });
}

export function useTestimonials(params?: api.TestimonialsParams) {
  return useQuery({
    queryKey: queryKeys.testimonials(params),
    queryFn: () => api.getTestimonials(params),
  });
}

export function useBlogPosts(params?: api.BlogPostsParams) {
  return useQuery({
    queryKey: queryKeys.blogPosts(params),
    queryFn: () => api.getBlogPosts(params),
  });
}

export function useNews(params?: api.NewsParams) {
  return useQuery({
    queryKey: queryKeys.news(params),
    queryFn: () => api.getNews(params),
  });
}

export function useEventsInfo(lang?: string) {
  return useQuery({
    queryKey: queryKeys.eventsInfo(lang),
    queryFn: () => api.getEventsInfo(lang),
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
