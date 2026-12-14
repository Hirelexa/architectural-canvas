import type { QueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { destinationSeo } from "@/lib/seo-i18n";
import { Layout } from "@/components/site/Layout";
import { ErrorState } from "@/components/site/ui";
import { getDestinationImageUrl } from "@/components/site/DestinationCard";
import { heroImagesOf, isHidden } from "@/components/site/CityPage";
import { CityDestinationView, loadCityExtras } from "@/components/site/CityDestination";
import { CountryLandingView, type CountryLandingData } from "@/components/site/CountryLanding";
import { destinationQueryOptions, getCmsSection, toursQueryOptions } from "@/hooks/use-api";
import { ApiError } from "@/lib/api/client";
import type { CmsPageOut, ReviewOut } from "@/lib/api/types";
import {
  fetchLandingFn,
  fetchLandingListFn,
  fetchLandingPreviewFn,
} from "@/lib/api/landing-functions";
import { faqNodes, landingAlternates, landingJsonLd, landingPlainIntro } from "@/lib/landing";
import { originalImageUrl } from "@/lib/images";
import { useLanguage } from "@/lib/i18n";
import { absoluteUrl } from "@/lib/site";
import {
  breadcrumbJsonLd,
  buildHead,
  graphJsonLd,
  localizedAbsoluteUrl,
  notFoundHead,
} from "@/lib/seo";
import {
  DEFAULT_LOCALE,
  getCurrentLocale,
  languageForLocale,
  localizePath,
  type Locale,
} from "@/lib/locale";
import { richTextToPlain } from "@/lib/content/rich-text";

/**
 * SEO Phase 2: /destinations/<slug> that is not a city may be a country
 * landing page (Admin → SEO → Country Landing Pages). Null = not one.
 */
async function loadCountryLanding(
  queryClient: QueryClient,
  locale: Locale,
  slug: string,
  preview?: string,
): Promise<CountryLandingData | null> {
  const lookup = preview
    ? { page: await fetchLandingPreviewFn({ data: preview }), redirect: null }
    : await fetchLandingFn({ data: { path: `/destinations/${slug}`, locale } });
  if (lookup.redirect) {
    throw redirect({ href: localizePath(lookup.redirect, locale), statusCode: 301 });
  }
  const page = lookup.page;
  if (!page || page.pageType !== "country") return null;
  const language = languageForLocale(locale);
  const [list, tours] = await Promise.all([
    fetchLandingListFn({ data: locale }).catch(() => []),
    page.tourSlugs.length
      ? queryClient
          .ensureQueryData(
            toursQueryOptions({ slugs: page.tourSlugs.join(","), limit: 24 }, language),
          )
          .catch(() => null)
      : null,
  ]);
  const cities = list
    .filter((p) => p.pageType === "city" && p.country === page.country)
    .map((p) => ({ path: p.path, name: p.breadcrumbLabel }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { page, cities, tours: tours?.data ?? [], preview: Boolean(preview) };
}

function countryHead({ page, cities }: CountryLandingData) {
  const { locale } = getCurrentLocale();
  const url = localizedAbsoluteUrl(page.path, locale);
  const nodes = [
    ...(page.schemaTypes.includes("BreadcrumbList")
      ? [
          breadcrumbJsonLd([
            { name: "Destinations", path: localizePath("/destinations", locale) },
            { name: page.breadcrumbLabel, path: localizePath(page.path, locale) },
          ]),
        ]
      : []),
    ...(page.schemaTypes.includes("ItemList") && cities.length
      ? [
          {
            "@type": "ItemList",
            name: page.h1,
            itemListElement: cities.map((c, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: c.name,
              url: absoluteUrl(localizePath(c.path, locale)),
            })),
          },
        ]
      : []),
    ...landingJsonLd(page, url, page.heroImage ?? undefined),
    ...faqNodes(page),
  ];
  return buildHead({
    title: page.h1,
    description: landingPlainIntro(page).slice(0, 300),
    path: page.path,
    image: page.heroImage ?? undefined,
    imageAlt: page.heroAlt ?? undefined,
    alternates: landingAlternates(page, localizedAbsoluteUrl),
    jsonLd: nodes.length ? graphJsonLd(nodes) : undefined,
  });
}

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
export const Route = createFileRoute("/destinations_/$slug")({
  // SEO Phase 5: ?preview=<signed token> shows a draft country page (noindex).
  validateSearch: (search: Record<string, unknown>): { preview?: string } =>
    typeof search.preview === "string" && search.preview ? { preview: search.preview } : {},
  loaderDeps: ({ search }) => ({ preview: search.preview }),
  loader: async ({ params, context, deps }) => {
    const { queryClient } = context;
    const locale = context.locale ?? DEFAULT_LOCALE;
    const language = languageForLocale(locale);
    if (deps.preview) {
      const country = await loadCountryLanding(queryClient, locale, params.slug, deps.preview);
      if (!country) throw notFound();
      return { dest: null, cms: null, cityReviews: [] as ReviewOut[], country };
    }
    let dest;
    try {
      dest = await queryClient.ensureQueryData(destinationQueryOptions(params.slug, language));
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        const country = await loadCountryLanding(queryClient, locale, params.slug);
        if (country) return { dest: null, cms: null, cityReviews: [] as ReviewOut[], country };
        throw notFound();
      }
      throw err;
    }
    if (dest.slug !== params.slug) {
      throw redirect({
        to: "/destinations/$slug",
        params: { slug: dest.slug },
        statusCode: 301,
      });
    }
    const { cms, cityReviews } = await loadCityExtras(queryClient, language, dest);
    return { dest, cms, cityReviews, country: null as CountryLandingData | null };
  },
  head: ({ loaderData }) => {
    if (loaderData?.country?.preview) {
      return buildHead({
        title: `Preview – ${loaderData.country.page.h1}`,
        path: loaderData.country.page.path,
        noindex: true,
        alternates: [],
      });
    }
    if (loaderData?.country) return countryHead(loaderData.country);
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

function DestinationDetail() {
  const { slug } = Route.useParams();
  const { country } = Route.useLoaderData();
  if (country) return <CountryLandingView {...country} />;
  return <CityDestinationView slug={slug} />;
}
