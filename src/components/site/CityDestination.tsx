import type { QueryClient } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { Layout } from "@/components/site/Layout";
import type { BreadcrumbItem } from "@/components/site/Breadcrumbs";
import { CityPage, isHidden, type CityLayoutEntry } from "@/components/site/CityPage";
import {
  cityPostsQueryOptions,
  cmsPageQueryOptions,
  destinationsQueryOptions,
  getCmsSection,
  reviewsQueryOptions,
  toursQueryOptions,
  useCityPosts,
  useCmsPage,
  useDestination,
  useDestinations,
  useReviews,
  useTours,
} from "@/hooks/use-api";
import type { CmsPageOut, ReviewOut } from "@/lib/api/types";
import { textMentionsCity } from "@/lib/search/cities";
import type { ContentBlock } from "@/lib/destinations/content";
import { COUNTRIES, localizedCountryName } from "@/lib/country-data";
import { useLanguage } from "@/lib/i18n";

/**
 * City page of the Tours site, shared by /destinations/<city> and the SEO
 * landing pages /destinations/<country>/<city> (SEO Management Phase 2).
 * Moved unchanged from routes/destinations_.$slug.tsx.
 */
export type CityLanding = {
  h1: string;
  introHtml?: string | null;
  heroImage?: string | null;
  heroAlt?: string | null;
};

const TOURS_PREVIEW_COUNT = 6;
const ARTICLES_COUNT = 3;
const SHOW_LEGACY_BOOKING_LINKS = import.meta.env.VITE_ENABLE_LEGACY_BOOKING_LINKS === "true";

export function cmsSlug(slug: string) {
  return `destination-${slug}`;
}

/**
 * Client feedback 8.3: the city's tours are the ones linked to this destination
 * record (destinationSlug — public "barcelona" or database "barcelona-4" slug)
 * plus, as before, the ones whose city name matches; linked tours first.
 */
export function cityToursParams(dest: { slug: string; name: string }) {
  return { destination: dest.slug, city: dest.name, limit: TOURS_PREVIEW_COUNT };
}

/** Shared blocks for every city page ("Our guides"), Admin → City Pages → Shared blocks. */
export const SHARED_PAGE = "city-pages-shared";

/** "Other destinations" (client feedback 2/12 §8): same country, then Featured, then same continent. */
export function otherDestinationsParams(slug: string) {
  return { related_to: slug, destination_type: "tours", limit: 8 };
}

/**
 * Client feedback 2/12 (Admin §5): the Tours reviews (Content → Reviews, also on
 * /reviews) whose context names this city ("Architectural Tour Helsinki")
 * appear on the city page automatically, after the city's own review rows.
 */
export const ALL_REVIEWS = { limit: 200 };
export function reviewsForCity(reviews: ReviewOut[] | undefined, city: string): ReviewOut[] {
  return (reviews ?? []).filter((r) => r.body?.trim() && textMentionsCity(r.context, city));
}

/** Posts listed on the city page (Related posts items, /blog/<slug>) come first. */
export function cityPostsInput(slug: string, cms: CmsPageOut | null | undefined) {
  const listed = getCmsSection(cms, "related_posts");
  const extraSlugs = isHidden(listed)
    ? []
    : (listed?.items ?? [])
        .map((i) => (i.link_url ?? "").match(/^\/blog\/([^/?#]+)/)?.[1])
        .filter((x): x is string => Boolean(x));
  return { citySlug: slug, extraSlugs, limit: ARTICLES_COUNT };
}

/**
 * Everything the city page shows besides the destination itself, loaded on the
 * server (queryClient cache): CMS page, shared blocks, tours, other
 * destinations, reviews and related posts. Never throws.
 */
export async function loadCityExtras(
  queryClient: QueryClient,
  language: string,
  dest: { slug: string; name: string },
) {
  // Secondary modules must never break the page: failures fall back to empty states.
  const [cms] = await Promise.all([
    queryClient
      .ensureQueryData(cmsPageQueryOptions(cmsSlug(dest.slug), language))
      .catch(() => null),
    queryClient.ensureQueryData(cmsPageQueryOptions(SHARED_PAGE, language)).catch(() => null),
    queryClient
      .ensureQueryData(toursQueryOptions(cityToursParams(dest), language))
      .catch(() => null),
    queryClient
      .ensureQueryData(destinationsQueryOptions(otherDestinationsParams(dest.slug), language))
      .catch(() => null),
    queryClient.ensureQueryData(reviewsQueryOptions(ALL_REVIEWS, language)).catch(() => null),
  ]);
  const reviewsData = queryClient.getQueryData(reviewsQueryOptions(ALL_REVIEWS, language).queryKey);
  // Related posts: the ones listed on the city page first, then posts tagged with the city.
  await queryClient
    .ensureQueryData(cityPostsQueryOptions(cityPostsInput(dest.slug, cms as CmsPageOut | null)))
    .catch(() => null);
  return {
    cms: cms as CmsPageOut | null,
    cityReviews: reviewsForCity(reviewsData?.data, dest.name),
  };
}

/** English source description (sanitised blocks) — used when the city has no CMS main text yet. */
function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  const { t } = useLanguage();
  return (
    <>
      {blocks.map((block, i) => {
        switch (block.type) {
          case "paragraph":
            return (
              <p key={i} className="mb-4 last:mb-0 font-normal leading-relaxed text-graphite">
                {block.text}
              </p>
            );
          case "html":
            // Safe: produced by sanitizeHtml() in the content pipeline, never raw CMS markup.
            return (
              <div
                key={i}
                className="article-body"
                dangerouslySetInnerHTML={{ __html: block.html }}
              />
            );
          case "image":
            return (
              <figure key={i} className="my-6">
                <img
                  src={block.src}
                  alt={block.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto border-2 border-ink"
                />
              </figure>
            );
          case "link":
            return (
              <p key={i} className="mb-3">
                <a
                  href={block.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-bold text-coral-ink"
                >
                  {block.label}
                  <ArrowUpRight className="ml-0.5 inline h-4 w-4 align-[-2px]" aria-hidden="true" />
                </a>
              </p>
            );
          case "booking":
            if (!SHOW_LEGACY_BOOKING_LINKS) return null;
            return (
              <p key={i} className="mb-3">
                <a
                  href={block.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border-2 border-ink px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-ink hover:text-paper"
                >
                  {t("destinations.booking_legacy", "Book online")}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </p>
            );
          default:
            return null;
        }
      })}
    </>
  );
}

/**
 * The city page of a Tours destination (`slug`: its public or database slug).
 * SEO Phase 2: on a city landing page, `landing` puts the landing page's H1,
 * introduction and hero on top and `breadcrumbs` replaces the trail.
 */
/** SEO Phase 3: the tours of a landing page (its mapping), fetched by slug. */
export function mappedToursParams(slugs: string[]) {
  return { slugs: slugs.join(","), limit: 24 };
}

/** `items` in the order of `slugs` (the API returns catalogue order). */
export function inSlugOrder<T extends { slug: string }>(items: T[], slugs: string[]): T[] {
  const bySlug = new Map(items.map((i) => [i.slug, i]));
  return slugs.map((s) => bySlug.get(s)).filter((x): x is T => Boolean(x));
}

export function CityDestinationView({
  slug,
  landing = null,
  breadcrumbs,
  layout = null,
  tourSlugs = null,
}: {
  slug: string;
  landing?: CityLanding | null;
  breadcrumbs?: BreadcrumbItem[];
  /** SEO Phase 3: parts and blocks in the landing page's order. */
  layout?: CityLayoutEntry[] | null;
  /** SEO Phase 3: the landing page's tours (mapping) instead of the city's. */
  tourSlugs?: string[] | null;
}) {
  const { t, language } = useLanguage();
  const { data: dest } = useDestination(slug);

  const toursQuery = useTours(dest ? cityToursParams(dest) : undefined, {
    enabled: Boolean(dest) && !tourSlugs,
  });
  const mappedQuery = useTours(tourSlugs ? mappedToursParams(tourSlugs) : undefined, {
    enabled: Boolean(tourSlugs?.length),
  });
  const othersQuery = useDestinations(otherDestinationsParams(slug));
  const reviewsQuery = useReviews(ALL_REVIEWS);
  const cmsQuery = useCmsPage(cmsSlug(slug));
  const sharedQuery = useCmsPage(SHARED_PAGE);
  const articlesQuery = useCityPosts(cityPostsInput(slug, cmsQuery.data));

  if (!dest) return null;

  const tours = tourSlugs
    ? inSlugOrder(mappedQuery.data?.data ?? [], tourSlugs)
    : (toursQuery.data?.data ?? []);
  const totalTours = tourSlugs ? tours.length : (toursQuery.data?.meta.total ?? tours.length);
  const vars = { city: dest.name };
  const countryItem = COUNTRIES.find((c) => c.name.toLowerCase() === dest.country.toLowerCase());
  const countryLabel = countryItem ? localizedCountryName(countryItem, language) : dest.country;

  return (
    <Layout
      breadcrumbs={
        breadcrumbs ?? [
          { label: t("nav.destinations", "Destinations"), to: "/destinations" },
          // Country → City → Tour (§8.3): the country filters the destinations list.
          { label: countryLabel, to: "/destinations", search: { country: dest.country } },
          { label: dest.name },
        ]
      }
      backFallback="/destinations"
    >
      <CityPage
        dest={dest}
        page={cmsQuery.data}
        shared={sharedQuery.data}
        tours={tours}
        totalTours={totalTours}
        toursError={tourSlugs ? mappedQuery.isError : toursQuery.isError}
        articles={articlesQuery.data?.data ?? []}
        others={othersQuery.data?.data ?? []}
        tourReviews={reviewsForCity(reviewsQuery.data?.data, dest.name)}
        landing={landing}
        layout={layout}
        legacyBlocks={
          dest.content.blocks.length > 0 ? (
            <ContentBlocks blocks={dest.content.blocks} />
          ) : (
            <p className="text-graphite">
              {t(
                "destinations.no_tours",
                "We design private architecture itineraries in {city} on request.",
              ).replace("{city}", vars.city)}
            </p>
          )
        }
      />
    </Layout>
  );
}
