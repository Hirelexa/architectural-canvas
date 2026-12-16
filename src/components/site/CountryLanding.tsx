import { Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { TourCard } from "@/components/site/TourCard";
import { richTextToHtml } from "@/lib/content/rich-text";
import { useLanguage } from "@/lib/i18n";
import type { LandingPage } from "@/lib/landing";
import { LandingBlockView } from "@/components/site/LandingBlocks";
import { inSlugOrder } from "@/components/site/CityDestination";
import type { TourListItem } from "@/lib/api/types";

export type CountryLandingData = {
  page: LandingPage;
  /** Published city landing pages of the country (this language). */
  cities: Array<{ path: string; name: string }>;
  tours: TourListItem[];
  /** SEO Phase 5: a draft seen through a preview link. */
  preview?: boolean;
};

/**
 * Country landing page of the Tours site (SEO Management Phase 2,
 * /destinations/<country>): H1, hero, introduction, its city pages and tours.
 */
export function CountryLandingView({ page, cities, tours, preview = false }: CountryLandingData) {
  const { t } = useLanguage();
  const intro = richTextToHtml(page.intro);
  if (page.blocks) {
    // SEO Phase 3: the page's blocks in their order (breadcrumbs = the trail above).
    return (
      <Layout
        breadcrumbs={[
          { label: t("nav.destinations", "Destinations"), to: "/destinations" },
          { label: page.breadcrumbLabel },
        ]}
        backFallback="/destinations"
      >
        {preview && (
          <div
            role="status"
            className="bg-ink text-paper px-6 md:px-12 py-3 text-xs font-bold uppercase tracking-wider"
          >
            {t("landing.preview", "Preview — this version is not public and is not indexed")}
          </div>
        )}
        {page.blocks.map((block) => (
          <LandingBlockView
            key={block.id}
            block={block}
            page={page}
            tours={block.type === "featured_tours" ? inSlugOrder(tours, block.slugs) : undefined}
          />
        ))}
      </Layout>
    );
  }
  return (
    <Layout
      breadcrumbs={[
        { label: t("nav.destinations", "Destinations"), to: "/destinations" },
        { label: page.breadcrumbLabel },
      ]}
      backFallback="/destinations"
    >
      <header className="border-b-2 border-ink">
        {page.heroImage && (
          <img
            src={page.heroImage}
            alt={page.heroAlt ?? ""}
            className="w-full max-h-[60vh] object-cover border-b-2 border-ink"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        )}
        <div className="p-8 md:p-12">
          <h1 className="text-3xl md:text-5xl font-extrabold uppercase tracking-tight leading-[0.95]">
            {page.h1}
          </h1>
          {intro && (
            <div
              className="article-body city-prose mt-6 max-w-3xl"
              // Safe: richTextToHtml() returns sanitised, allow-listed HTML.
              dangerouslySetInnerHTML={{ __html: intro }}
            />
          )}
        </div>
      </header>

      {cities.length > 0 && (
        <section className="p-8 md:p-12 border-b-2 border-ink">
          <h2 className="text-xl md:text-2xl font-bold uppercase">
            {t("nav.destinations", "Destinations")}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {cities.map((c) => (
              <li key={c.path}>
                <Link
                  to={c.path as never}
                  className="inline-block border-2 border-ink px-4 py-2 text-xs md:text-sm font-bold uppercase tracking-wider hover:bg-ink hover:text-paper"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tours.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {tours.map((tour) => (
            <div key={tour.slug} className="border-b-2 border-r-2 border-ink">
              <TourCard tour={tour} />
            </div>
          ))}
        </section>
      )}

      <section className="p-8 md:p-12">
        <Link to="/tours" className="underline font-bold uppercase tracking-wider text-sm">
          {t("nav.tours", "Tours")}
        </Link>
      </section>
    </Layout>
  );
}
