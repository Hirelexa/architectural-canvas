import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { destinationSeo } from "@/lib/seo-i18n";
import { Layout } from "@/components/site/Layout";
import { ErrorState } from "@/components/site/ui";
import { getDestinationImageUrl } from "@/components/site/DestinationCard";
import { CityPage, heroImagesOf, isHidden } from "@/components/site/CityPage";
import {
  cityPostsQueryOptions,
  cmsPageQueryOptions,
  destinationQueryOptions,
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
import { ApiError } from "@/lib/api/client";
import type { CmsPageOut, ReviewOut } from "@/lib/api/types";
import { textMentionsCity } from "@/lib/search/cities";
import type { ContentBlock } from "@/lib/destinations/content";
import { originalImageUrl } from "@/lib/images";
import { COUNTRIES, localizedCountryName } from "@/lib/country-data";
import { useLanguage } from "@/lib/i18n";
import { breadcrumbJsonLd, buildHead, graphJsonLd, notFoundHead } from "@/lib/seo";
import { DEFAULT_LOCALE, getCurrentLocale, languageForLocale } from "@/lib/locale";
import { richTextToPlain } from "@/lib/content/rich-text";
import { ArrowUpRight } from "lucide-react";

/**
 * City / destination page (SEO-16, SEO-28; client feedback 23/11 §9, §12).
 *
 * Rendering lives in the reusable <CityPage> template. The route loads, on the
 * server: the destination (Admin → Content → Destinations), the city's CMS page
 * `destination-<slug>` (Admin → Content → Tours → City Pages: hero titles, main
 * description, SEO texts, long-form sections), its tours, its tagged blog
 * posts and other destinations. Old database slugs (`barcelona-4`) answer with
 * a 301 to the clean slug (`/destinations/barcelona`, §3.2).
 */
const TOURS_PREVIEW_COUNT = 6;
const ARTICLES_COUNT = 3;
const SHOW_LEGACY_BOOKING_LINKS = import.meta.env.VITE_ENABLE_LEGACY_BOOKING_LINKS === "true";

function cmsSlug(slug: string) {
  return `destination-${slug}`;
}

/**
 * Client feedback 8.3: the city's tours are the ones linked to this destination
 * record (destinationSlug — public "barcelona" or database "barcelona-4" slug)
 * plus, as before, the ones whose city name matches; linked tours first.
 */
function cityToursParams(dest: { slug: string; name: string }) {
  return { destination: dest.slug, city: dest.name, limit: TOURS_PREVIEW_COUNT };
}

/** Shared blocks for every city page ("Our guides"), Admin → City Pages → Shared blocks. */
const SHARED_PAGE = "city-pages-shared";

/** "Other destinations" (client feedback 2/12 §8): same country, then Featured, then same continent. */
function otherDestinationsParams(slug: string) {
  return { related_to: slug, destination_type: "tours", limit: 8 };
}

/**
 * Client feedback 2/12 (Admin §5): the Tours reviews (Content → Reviews, also on
 * /reviews) whose context names this city ("Architectural Tour Helsinki")
 * appear on the city page automatically, after the city's own review rows.
 */
const ALL_REVIEWS = { limit: 200 };
function reviewsForCity(reviews: ReviewOut[] | undefined, city: string): ReviewOut[] {
  return (reviews ?? []).filter((r) => r.body?.trim() && textMentionsCity(r.context, city));
}

/** Posts listed on the city page (Related posts items, /blog/<slug>) come first. */
function cityPostsInput(slug: string, cms: CmsPageOut | null | undefined) {
  const listed = getCmsSection(cms, "related_posts");
  const extraSlugs = isHidden(listed)
    ? []
    : (listed?.items ?? [])
        .map((i) => (i.link_url ?? "").match(/^\/blog\/([^/?#]+)/)?.[1])
        .filter((x): x is string => Boolean(x));
  return { citySlug: slug, extraSlugs, limit: ARTICLES_COUNT };
}

export const Route = createFileRoute("/destinations_/$slug")({
  loader: async ({ params, context }) => {
    const { queryClient } = context;
    const language = languageForLocale(context.locale ?? DEFAULT_LOCALE);
    let dest;
    try {
      dest = await queryClient.ensureQueryData(destinationQueryOptions(params.slug, language));
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) throw notFound();
      throw err;
    }
    if (dest.slug !== params.slug) {
      throw redirect({
        to: "/destinations/$slug",
        params: { slug: dest.slug },
        statusCode: 301,
      });
    }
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
    const reviewsData = queryClient.getQueryData(
      reviewsQueryOptions(ALL_REVIEWS, language).queryKey,
    );
    // Related posts: the ones listed on the city page first, then posts tagged with the city.
    await queryClient
      .ensureQueryData(cityPostsQueryOptions(cityPostsInput(dest.slug, cms as CmsPageOut | null)))
      .catch(() => null);
    return {
      dest,
      cms: cms as CmsPageOut | null,
      cityReviews: reviewsForCity(reviewsData?.data, dest.name),
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData?.dest) return notFoundHead("Destination not found");
    const { dest, cms, cityReviews } = loaderData;
    const path = `/destinations/${dest.slug}`;
    const seo = getCmsSection(cms, "seo");
    const hero = getCmsSection(cms, "hero");
    const faq = (getCmsSection(cms, "faq")?.items ?? []).filter((i) => i.title && i.body);
    const reviewsSection = getCmsSection(cms, "reviews");
    const reviews = isHidden(reviewsSection)
      ? []
      : (reviewsSection?.items ?? []).filter(
          (r) =>
            r.title?.trim() &&
            r.subtitle?.trim() &&
            (r.link_url ?? "").trim().toLowerCase() !== "hide",
        );
    const h1 = getCmsSection(cms, "intro")?.title?.trim();
    // SEO-08: title/fallback description follow the URL's locale.
    const seoText = destinationSeo(dest.name, dest.country);
    const isEnglish = getCurrentLocale().locale === "en";
    // First slideshow photo (client feedback 2/12 §1), else the destination cover.
    const firstHero = heroImagesOf(hero)[0];
    const image = firstHero ? originalImageUrl(firstHero) : getDestinationImageUrl(dest);
    return buildHead({
      title: seo?.title?.trim() || seoText.title,
      rawTitle: Boolean(seo?.title?.trim()),
      description:
        seo?.subtitle?.trim() ||
        richTextToPlain(getCmsSection(cms, "intro")?.body).slice(0, 300) ||
        (isEnglish ? dest.content.excerpt : "") ||
        seoText.description,
      path,
      image,
      imageAlt: h1 || `${dest.name} architecture`,
      jsonLd: graphJsonLd([
        breadcrumbJsonLd([
          { name: "Destinations", path: "/destinations" },
          { name: dest.country },
          { name: dest.name },
        ]),
        {
          "@type": "TouristDestination",
          name: dest.name,
          description: seo?.subtitle?.trim() || dest.content.excerpt || seoText.description,
          image,
          containedInPlace: { "@type": "Country", name: dest.country },
        },
        // Review markup only for real, published reviews (brief A5/A6) — no ratings invented.
        ...reviews.map((r) => ({
          "@type": "Review",
          reviewBody: r.title,
          author: { "@type": "Person", name: r.subtitle },
          itemReviewed: { "@type": "TouristTrip", name: h1 || dest.name },
        })),
        ...(cityReviews ?? []).map((r) => ({
          "@type": "Review",
          reviewBody: r.body,
          author: { "@type": "Person", name: r.authorName },
          itemReviewed: { "@type": "TouristTrip", name: h1 || dest.name },
        })),
        ...(faq.length
          ? [
              {
                "@type": "FAQPage",
                mainEntity: faq.map((q) => ({
                  "@type": "Question",
                  name: q.title,
                  acceptedAnswer: { "@type": "Answer", text: richTextToPlain(q.body) },
                })),
              },
            ]
          : []),
      ]),
    });
  },
  component: DestinationDetail,
  errorComponent: ({ error }) => (
    <Layout>
      <ErrorState label={error instanceof Error ? error.message : String(error)} />
    </Layout>
  ),
  notFoundComponent: function DestinationNotFound() {
    const { t } = useLanguage();
    return (
      <Layout
        breadcrumbs={[
          { label: t("nav.destinations", "Destinations"), to: "/destinations" },
          { label: "404" },
        ]}
      >
        <div className="p-10 font-mono">
          <h1 className="text-2xl font-bold uppercase">
            {t("destinations.not_found", "Destination not found")}
          </h1>
          <Link to="/destinations" className="underline mt-4 inline-block font-bold">
            ← {t("destinations.back_to_destinations", "Back to destinations")}
          </Link>
        </div>
      </Layout>
    );
  },
});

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

function DestinationDetail() {
  const { t, language } = useLanguage();
  const { slug } = Route.useParams();
  const { data: dest } = useDestination(slug);

  const toursQuery = useTours(dest ? cityToursParams(dest) : undefined, { enabled: Boolean(dest) });
  const othersQuery = useDestinations(otherDestinationsParams(slug));
  const reviewsQuery = useReviews(ALL_REVIEWS);
  const cmsQuery = useCmsPage(cmsSlug(slug));
  const sharedQuery = useCmsPage(SHARED_PAGE);
  const articlesQuery = useCityPosts(cityPostsInput(slug, cmsQuery.data));

  if (!dest) return null;

  const tours = toursQuery.data?.data ?? [];
  const totalTours = toursQuery.data?.meta.total ?? tours.length;
  const vars = { city: dest.name };
  const countryItem = COUNTRIES.find((c) => c.name.toLowerCase() === dest.country.toLowerCase());
  const countryLabel = countryItem ? localizedCountryName(countryItem, language) : dest.country;

  return (
    <Layout
      breadcrumbs={[
        { label: t("nav.destinations", "Destinations"), to: "/destinations" },
        // Country → City → Tour (§8.3): the country filters the destinations list.
        { label: countryLabel, to: "/destinations", search: { country: dest.country } },
        { label: dest.name },
      ]}
      backFallback="/destinations"
    >
      <CityPage
        dest={dest}
        page={cmsQuery.data}
        shared={sharedQuery.data}
        tours={tours}
        totalTours={totalTours}
        toursError={toursQuery.isError}
        articles={articlesQuery.data?.data ?? []}
        others={othersQuery.data?.data ?? []}
        tourReviews={reviewsForCity(reviewsQuery.data?.data, dest.name)}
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
