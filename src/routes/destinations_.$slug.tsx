import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { destinationSeo } from "@/lib/seo-i18n";
import { Layout } from "@/components/site/Layout";
import { CoralBadge, ErrorState } from "@/components/site/ui";
import { LightboxTrigger } from "@/components/site/Lightbox";
import { DestinationCard, getDestinationImageUrl } from "@/components/site/DestinationCard";
import { TourCard } from "@/components/site/TourCard";
import { BlogCard } from "@/components/site/BlogCard";
import { Reveal } from "@/components/site/Reveal";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import {
  blogIndexQueryOptions,
  cmsPageQueryOptions,
  destinationQueryOptions,
  destinationsQueryOptions,
  getCmsSection,
  toursQueryOptions,
  useBlogIndex,
  useCmsPage,
  useDestination,
  useDestinations,
  useTours,
} from "@/hooks/use-api";
import { ApiError } from "@/lib/api/client";
import type { ContentBlock } from "@/lib/destinations/content";
import { optimizedSrc, srcSetFor, SIZES } from "@/lib/images";
import { useLanguage } from "@/lib/i18n";
import { breadcrumbJsonLd, buildHead, graphJsonLd, notFoundHead } from "@/lib/seo";
import { DEFAULT_LOCALE, languageForLocale } from "@/lib/locale";

/**
 * City / destination template (SEO-16, SEO-28).
 *
 * Modules, in order: hero (image, country, H1, value proposition) → editorial
 * introduction (sanitised content blocks) → private tours & itineraries in the
 * city (server-rendered links to real tour pages) → optional CMS modules
 * (architecture themes, local guides, city FAQ — rendered only when the CMS
 * page `destination-<slug>` provides them, so empty modules never leave gaps)
 * → related journal articles → other destinations. Metadata, canonical and
 * breadcrumb JSON-LD all derive from the same destination entity.
 */
const TOURS_PREVIEW_COUNT = 6;
const SHOW_LEGACY_BOOKING_LINKS = import.meta.env.VITE_ENABLE_LEGACY_BOOKING_LINKS === "true";

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_m, key: string) => String(values[key] ?? ""));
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
    // Secondary modules must never break the page: failures fall back to empty states.
    await Promise.all([
      queryClient
        .ensureQueryData(
          toursQueryOptions({ city: dest.name, limit: TOURS_PREVIEW_COUNT }, language),
        )
        .catch(() => null),
      queryClient
        .ensureQueryData(
          destinationsQueryOptions(
            { exclude: dest.slug, destination_type: "tours", limit: 8 },
            language,
          ),
        )
        .catch(() => null),
      queryClient
        .ensureQueryData(blogIndexQueryOptions({ category: dest.name, limit: 3 }))
        .catch(() => null),
      queryClient
        .ensureQueryData(cmsPageQueryOptions(`destination-${dest.slug}`, language))
        .catch(() => null),
    ]);
    return { dest };
  },
  head: ({ loaderData }) => {
    if (!loaderData?.dest) return notFoundHead("Destination not found");
    const { dest } = loaderData;
    const path = `/destinations/${dest.slug}`;
    // SEO-08: title/fallback description follow the URL's locale.
    const seoText = destinationSeo(dest.name, dest.country);
    return buildHead({
      title: seoText.title,
      description: dest.content.excerpt || seoText.description,
      path,
      image: getDestinationImageUrl(dest),
      imageAlt: `${dest.name} architecture`,
      jsonLd: graphJsonLd([
        breadcrumbJsonLd([{ name: "Destinations", path: "/destinations" }, { name: dest.name }]),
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
                  {block.label} ↗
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
                  {t("destinations.booking_legacy", "Book online")} ↗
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
  const { t } = useLanguage();
  const { slug } = Route.useParams();
  const { data: dest } = useDestination(slug);

  const toursQuery = useTours(
    { city: dest?.name, limit: TOURS_PREVIEW_COUNT },
    { enabled: Boolean(dest) },
  );
  const othersQuery = useDestinations({ exclude: slug, destination_type: "tours", limit: 8 });
  const articlesQuery = useBlogIndex({ category: dest?.name, limit: 3 });
  const cmsQuery = useCmsPage(`destination-${slug}`);

  if (!dest) return null;

  const tours = toursQuery.data?.data ?? [];
  const totalToursForCity = toursQuery.data?.meta.total ?? tours.length;
  const hasMoreTours = totalToursForCity > tours.length;
  const others = othersQuery.data?.data ?? [];
  const articles = articlesQuery.data?.data ?? [];

  const themesSection = getCmsSection(cmsQuery.data, "themes");
  const guidesSection = getCmsSection(cmsQuery.data, "guides");
  const faqSection = getCmsSection(cmsQuery.data, "faq");
  const faqItems = (faqSection?.items ?? []).filter((item) => item.title && item.body);

  const vars = { city: dest.name, count: totalToursForCity };
  const imageUrl = getDestinationImageUrl(dest);
  const { tagline, blocks } = dest.content;

  return (
    <Layout
      breadcrumbs={[
        { label: t("nav.destinations", "Destinations"), to: "/destinations" },
        { label: dest.name },
      ]}
      backFallback="/destinations"
    >
      {/* HERO: image + entity data */}
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] border-b-2 border-ink lg:h-[45vh] lg:min-h-[380px]">
        <div className="relative aspect-[4/3] lg:aspect-auto lg:h-full border-b-2 lg:border-b-0 lg:border-r-2 border-ink overflow-hidden">
          <LightboxTrigger
            src={imageUrl}
            alt={`${dest.name} architecture`}
            caption={`${dest.name}, ${dest.country}`}
          >
            <img
              src={optimizedSrc(imageUrl, 1200)}
              srcSet={srcSetFor(imageUrl, [640, 960, 1200, 1600])}
              sizes={SIZES.hero}
              alt={`${dest.name} architecture`}
              width={1200}
              height={900}
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.src =
                  "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop";
              }}
            />
          </LightboxTrigger>
        </div>
        <div className="bg-graphite text-paper p-8 md:p-12 flex flex-col justify-center min-h-[250px] lg:min-h-full">
          <p className="text-xs uppercase tracking-[0.2em] opacity-90">
            · {dest.country}
            {dest.continent ? ` · ${dest.continent}` : ""}
          </p>
          <h1 className="mt-4 uppercase font-bold text-3xl md:text-4xl lg:text-5xl leading-[1.0] tracking-wide">
            {fill(
              t("destinations.h1_template", "Architecture tours in {city} with local architects"),
              vars,
            )}
          </h1>
          {tagline && (
            <p className="mt-4 text-sm md:text-base font-normal tracking-wide opacity-95 border-t border-paper/20 pt-3">
              {tagline}
            </p>
          )}
          <div className="mt-6">
            <Link
              to="/contact"
              search={{ city: dest.name }}
              className="inline-flex items-center gap-2 bg-coral text-ink border-2 border-ink px-5 py-3 text-xs md:text-sm font-bold uppercase tracking-wider hover:brightness-95 active:scale-95 transition-all"
            >
              {fill(t("destinations.plan_cta", "Plan my architecture tour in {city}"), vars)} →
            </Link>
          </div>
        </div>
      </div>

      {/* INTRODUCTION */}
      <h2 className="bg-ink text-paper px-6 md:px-12 py-3 uppercase font-bold text-sm border-b-2 border-ink flex items-center">
        · {fill(t("destinations.about_title", "Architecture in {city}"), vars)}
      </h2>
      <div className="bg-paper text-ink p-8 md:p-12 border-b-2 border-ink font-mono">
        <div className="max-w-none text-graphite font-mono text-sm md:text-base leading-relaxed">
          {blocks.length > 0 ? (
            <ContentBlocks blocks={blocks} />
          ) : (
            <p className="text-graphite">
              {fill(
                t(
                  "destinations.no_tours",
                  "We design private architecture itineraries in {city} on request.",
                ),
                vars,
              )}
            </p>
          )}
        </div>
      </div>

      {/* ITINERARIES (destination → city → itinerary, SEO-16) */}
      <section aria-labelledby="city-tours-heading">
        <div className="border-b-2 border-ink bg-ink text-paper px-6 md:px-12 py-3 uppercase font-bold text-sm flex items-center justify-between gap-4">
          <h2 id="city-tours-heading">
            ·{" "}
            {fill(
              t("destinations.itineraries_title", "Private tours and itineraries in {city}"),
              vars,
            )}
          </h2>
          {hasMoreTours && (
            <Link
              to="/tours-display"
              search={{ city: dest.name }}
              className="underline underline-offset-4 hover:text-coral normal-case font-normal text-xs shrink-0"
            >
              {fill(t("destinations.see_all_tours", "See all {count} tours in {city}"), vars)} →
            </Link>
          )}
        </div>
        {toursQuery.isError && tours.length === 0 ? (
          <ErrorState />
        ) : tours.length === 0 ? (
          <div className="border-b-2 border-ink px-6 md:px-12 py-12 text-sm text-graphite max-w-3xl">
            <p>
              {fill(
                t(
                  "destinations.no_tours",
                  "We design private architecture itineraries in {city} on request.",
                ),
                vars,
              )}
            </p>
            <Link
              to="/contact"
              search={{ city: dest.name }}
              className="mt-5 inline-flex items-center gap-2 border-2 border-ink px-5 py-3 text-xs font-bold uppercase tracking-wider hover:bg-ink hover:text-paper transition-colors"
            >
              {fill(t("destinations.plan_cta", "Plan my architecture tour in {city}"), vars)} →
            </Link>
          </div>
        ) : (
          <>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-b-2 border-ink list-none m-0 p-0">
              {tours.map((tour, i) => (
                <li key={tour.slug}>
                  <Reveal delay={(i % 3) * 80}>
                    <TourCard tour={tour} />
                  </Reveal>
                </li>
              ))}
            </ul>
            {hasMoreTours && (
              <div className="border-b-2 border-ink px-6 md:px-12 py-6 flex justify-center bg-paper">
                <Link
                  to="/tours-display"
                  search={{ city: dest.name }}
                  className="border-2 border-ink px-6 py-3 uppercase tracking-wider text-sm font-bold transition-all hover:bg-ink hover:text-paper active:scale-95"
                >
                  {fill(t("destinations.see_all_tours", "See all {count} tours in {city}"), vars)} →
                </Link>
              </div>
            )}
          </>
        )}
      </section>

      {/* OPTIONAL CMS MODULES — rendered only when content exists (SEO-28) */}
      {themesSection && themesSection.items.length > 0 && (
        <section aria-labelledby="city-themes-heading">
          <div className="border-b-2 border-ink bg-ink text-paper px-6 md:px-12 py-3 uppercase font-bold text-sm">
            <h2 id="city-themes-heading">
              ·{" "}
              {themesSection.title ||
                fill(t("destinations.themes_title", "Architecture themes in {city}"), vars)}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-b-2 border-ink">
            {themesSection.items.map((item) => (
              <article key={item.id} className="border-2 border-ink -m-[1px] p-6 md:p-8 bg-paper">
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.subtitle || ""}
                    loading="lazy"
                    decoding="async"
                    className="w-full aspect-[4/3] object-cover border-2 border-ink mb-4"
                  />
                )}
                <h3 className="uppercase font-bold text-sm tracking-wider">{item.title}</h3>
                {item.body && (
                  <p className="mt-3 text-sm text-graphite leading-relaxed">{item.body}</p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {guidesSection && (guidesSection.body || guidesSection.items.length > 0) && (
        <section aria-labelledby="city-guides-heading">
          <div className="border-b-2 border-ink bg-ink text-paper px-6 md:px-12 py-3 uppercase font-bold text-sm">
            <h2 id="city-guides-heading">
              ·{" "}
              {guidesSection.title || t("destinations.guides_title", "Your local architect-guides")}
            </h2>
          </div>
          <div className="border-b-2 border-ink px-6 md:px-12 py-8 bg-paper">
            {guidesSection.body && (
              <p className="max-w-3xl text-sm md:text-base text-graphite leading-relaxed">
                {guidesSection.body}
              </p>
            )}
            {guidesSection.items.length > 0 && (
              <ul className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 list-none p-0">
                {guidesSection.items.map((item) => (
                  <li key={item.id} className="flex gap-4 items-start">
                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="w-16 h-16 object-cover border-2 border-ink shrink-0"
                      />
                    )}
                    <div>
                      <p className="font-bold uppercase text-xs tracking-wider">{item.title}</p>
                      {item.subtitle && <p className="text-xs text-graphite">{item.subtitle}</p>}
                      {item.body && (
                        <p className="mt-1 text-sm text-graphite leading-relaxed">{item.body}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {faqItems.length > 0 && (
        <section aria-labelledby="city-faq-heading">
          <div className="border-b-2 border-ink bg-ink text-paper px-6 md:px-12 py-3 uppercase font-bold text-sm">
            <h2 id="city-faq-heading">
              ·{" "}
              {faqSection?.title ||
                fill(t("destinations.faq_title", "Frequently asked questions about {city}"), vars)}
            </h2>
          </div>
          <div className="border-b-2 border-ink px-6 md:px-12 py-6 bg-paper">
            <Accordion type="multiple" className="max-w-4xl">
              {faqItems.map((item) => (
                <AccordionItem key={item.id} value={`faq-${item.id}`}>
                  <AccordionTrigger className="text-sm md:text-base font-bold uppercase tracking-wide py-4 text-left">
                    {item.title}
                  </AccordionTrigger>
                  <AccordionContent
                    forceMount
                    className="text-sm md:text-base text-graphite leading-relaxed whitespace-pre-line"
                  >
                    {item.body}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      )}

      {/* RELATED ARTICLES (contextual links between journal and catalogue) */}
      {articles.length > 0 && (
        <section aria-labelledby="city-articles-heading">
          <div className="border-b-2 border-ink bg-ink text-paper px-6 md:px-12 py-3 uppercase font-bold text-sm flex items-center justify-between gap-4">
            <h2 id="city-articles-heading">
              · {fill(t("destinations.related_articles", "Articles about {city}"), vars)}
            </h2>
            <Link
              to="/blog"
              search={{ category: dest.name }}
              className="underline underline-offset-4 hover:text-coral normal-case font-normal text-xs shrink-0"
            >
              {fill(t("destinations.all_articles", "All articles about {city}"), vars)} →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-b-2 border-ink">
            {articles.map((post) => (
              <BlogCard key={post.slug} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* OTHER DESTINATIONS */}
      <section aria-labelledby="other-destinations-heading">
        <div className="border-b-2 border-ink bg-ink text-paper px-6 md:px-12 py-3 uppercase font-bold text-sm flex items-center justify-between">
          <h2 id="other-destinations-heading">
            · {t("destinations.other_destinations", "Other destinations")}
          </h2>
          <Link
            to="/destinations"
            className="underline underline-offset-4 hover:text-coral normal-case font-normal text-xs"
          >
            {t("destinations.view_all_cities", "View all cities")} →
          </Link>
        </div>
        {others.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4">
            {others.map((d, i) => (
              <Reveal key={d.slug} delay={(i % 4) * 60}>
                <DestinationCard destination={d} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <div className="p-8 md:p-12 flex items-center justify-center border-t-2 border-ink">
        <Link
          to="/contact"
          search={{ city: dest.name }}
          className="transition-transform hover:scale-105 active:scale-95"
        >
          <CoralBadge>
            {fill(t("destinations.plan_cta", "Plan my architecture tour in {city}"), vars)}
          </CoralBadge>
        </Link>
      </div>
    </Layout>
  );
}
