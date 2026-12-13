import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { CityDestinationView, loadCityExtras } from "@/components/site/CityDestination";
import { destinationQueryOptions } from "@/hooks/use-api";
import { fetchLandingFn, fetchLandingListFn } from "@/lib/api/landing-functions";
import { landingAlternates, landingJsonLd, landingPlainIntro } from "@/lib/landing";
import { useLanguage } from "@/lib/i18n";
import {
  breadcrumbJsonLd,
  buildHead,
  graphJsonLd,
  localizedAbsoluteUrl,
  notFoundHead,
} from "@/lib/seo";
import { DEFAULT_LOCALE, getCurrentLocale, languageForLocale, localizePath } from "@/lib/locale";

/**
 * City landing page (SEO Management Phase 2): /destinations/<country>/<city>,
 * created and published in Admin → SEO → City Landing Pages. It is the city's
 * page (same template, tours, reviews, posts) with the landing page's own H1,
 * introduction and hero for this language; publishing it 301-redirects the
 * old /destinations/<city> URL here. Unpublished = 404.
 */
export const Route = createFileRoute("/destinations_/$country/$city")({
  loader: async ({ params, context }) => {
    const { queryClient } = context;
    const locale = context.locale ?? DEFAULT_LOCALE;
    const language = languageForLocale(locale);
    const path = `/destinations/${params.country}/${params.city}`.toLowerCase();
    const [lookup, list] = await Promise.all([
      fetchLandingFn({ data: { path, locale } }),
      fetchLandingListFn({ data: locale }).catch(() => []),
    ]);
    // Language switcher on a page whose slugs differ in this language.
    if (lookup.redirect) {
      throw redirect({ href: localizePath(lookup.redirect, locale), statusCode: 301 });
    }
    const page = lookup.page;
    if (!page || page.pageType !== "city" || !page.city?.slug) throw notFound();
    let dest;
    try {
      dest = await queryClient.ensureQueryData(destinationQueryOptions(page.city.slug, language));
    } catch {
      throw notFound();
    }
    // The view reads the destination by its public slug (the API's own key).
    if (dest.slug !== page.city.slug) {
      queryClient.setQueryData(destinationQueryOptions(dest.slug, language).queryKey, dest);
    }
    const { cms, cityReviews } = await loadCityExtras(queryClient, language, dest);
    const countryPage = list.find((p) => p.pageType === "country" && p.country === page.country);
    return {
      page,
      destSlug: dest.slug,
      cms,
      cityReviews,
      country: countryPage ? { path: countryPage.path, name: countryPage.breadcrumbLabel } : null,
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData?.page) return notFoundHead("Destination not found");
    const { page, country } = loaderData;
    const { locale } = getCurrentLocale();
    const url = localizedAbsoluteUrl(page.path, locale);
    const crumbs = [
      { name: "Destinations", path: localizePath("/destinations", locale) },
      ...(country ? [{ name: country.name, path: localizePath(country.path, locale) }] : []),
      { name: page.breadcrumbLabel, path: localizePath(page.path, locale) },
    ];
    const nodes = [
      ...(page.schemaTypes.includes("BreadcrumbList") ? [breadcrumbJsonLd(crumbs)] : []),
      ...landingJsonLd(page, url, page.heroImage ?? undefined),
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
  },
  component: CityLandingPage,
  notFoundComponent: function LandingNotFound() {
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

function CityLandingPage() {
  const { t } = useLanguage();
  const { page, destSlug, country } = Route.useLoaderData();
  return (
    <CityDestinationView
      slug={destSlug}
      landing={{
        h1: page.h1,
        introHtml: page.intro,
        heroImage: page.heroImage,
        heroAlt: page.heroAlt,
      }}
      breadcrumbs={[
        { label: t("nav.destinations", "Destinations"), to: "/destinations" },
        country
          ? { label: country.name, to: country.path }
          : { label: page.country, to: "/destinations", search: { country: page.country } },
        { label: page.breadcrumbLabel },
      ]}
    />
  );
}
