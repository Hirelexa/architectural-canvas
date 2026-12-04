import { createFileRoute, Link } from "@tanstack/react-router";
import { localizedSeo } from "@/lib/seo-i18n";
import { useMemo, useState } from "react";
import { Layout } from "@/components/site/Layout";
import { CoralBadge, SectionHeader } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { HeroPanel } from "@/components/site/HeroMedia";
import { MarqueeHeader, useCmsMarquee } from "@/components/site/MarqueeHeader";
import { InstagramFeedRow } from "@/components/site/InstagramFeed";
import { getDestinationImageUrl } from "@/components/site/DestinationCard";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import {
  blogPostsQueryOptions,
  cmsPageQueryOptions,
  destinationsQueryOptions,
  getCmsSection,
  reviewsQueryOptions,
  useBlogPosts,
  useCmsPage,
  useDestinations,
  useReviews,
} from "@/hooks/use-api";
import type { DestinationOut } from "@/lib/api/types";
import { useLanguage } from "../lib/i18n";
import { buildHead } from "@/lib/seo";
import { DEFAULT_LOCALE, languageForLocale } from "@/lib/locale";
import { TRIPS_SITE_URL } from "@/lib/site";
import { resolveBlogImage } from "@/lib/blog-images";
import { optimizedSrc, srcSetFor, SIZES } from "@/lib/images";
import chinaRealArchitectureImg from "@/assets/blog/china-real-architecture.jpg";

// SEO-11: bundled hero media is the optimised set in /public/hero (720p H.264,
// ≤3 MB each, generated from the original files by audit/scripts/media — the
// originals in src/assets were 14 MB and one was a QuickTime .MOV that Chromium
// could not play). Posters are real frames from the same videos. The CMS
// (home › hero_videos) can still override each slot with an uploaded MP4.
const HERO_VIDEOS = ["/hero/hero-1.mp4", "/hero/hero-2.mp4", "/hero/hero-3.mp4"];
const HERO_POSTERS = ["/hero/poster-1.jpg", "/hero/poster-2.jpg", "/hero/poster-3.jpg"];

const FAQ_ITEMS = [
  {
    question: "What is an architecture tour?",
    answer:
      "An architecture tour is a guided visit focused on a city's buildings, urban design, and architectural history, led by a professional local architect.",
  },
  {
    question: "Who leads Artchitectours tours?",
    answer:
      "Our tours are led by local architects, urban planners, professors, designers, and other architecture professionals who live and work in the city you are visiting.",
  },
  {
    question: "Who can join an architecture tour?",
    answer:
      "Our architecture tours are open to anyone with an interest in architecture, design, urbanism, and the built environment. No professional background or previous knowledge is required.",
  },
  {
    question: "Which cities do you offer architecture tours in?",
    answer:
      "We run architecture tours in design-forward cities worldwide with new destinations added regularly. Check our list of destinations for more information.",
  },
  {
    question: "Do you offer scheduled tours?",
    answer:
      "No. All our tours are private and customized to each client’s interests, schedule, and level of knowledge. We can tailor the itinerary around specific architects, buildings, neighbourhoods, themes, or architectural periods, creating a unique experience for each group.",
  },
  {
    question: "How do I book an architecture tour?",
    answer:
      "Browse our tours page to see current itineraries or contact us directly to plan a custom architecture trip for your group.",
  },
  {
    question: "Why choose an architecture tour?",
    answer:
      "An architecture tour offers a different way to discover and understand a city through its buildings, spaces, history, and urban development. Rather than simply visiting landmarks, you gain insight into the ideas, people, and stories behind the places you see.",
  },
  {
    question: "What languages are your architecture tours available in?",
    answer:
      "The languages available depend on the destination and the availability of our local guides.\n\nWe offer tours in different languages depending on the city. If you have a specific language request, feel free to contact us and we’ll do our best to accommodate it.",
  },
];

// §8.2: the grid shows the Tours destinations marked "Featured on the Tours
// website" in Admin → Content → Destinations (first five, alphabetical). When
// none is marked, these five are shown (database or clean slugs both match).
const FALLBACK_FEATURED_SLUGS = ["copenhagen-2", "milan-2", "barcelona-4", "tokyo-2", "oslo-2"];
const FEATURED_PARAMS = { is_featured: true, destination_type: "tours", limit: 5 } as const;
const FALLBACK_PARAMS = {
  slugs: FALLBACK_FEATURED_SLUGS.join(","),
  destination_type: "tours",
} as const;
// Grid positions (column, row) filled in order by the featured destinations.
const GRID_POSITIONS: Array<[number, number]> = [
  [0, 0],
  [1, 1],
  [0, 2],
  [2, 0],
  [2, 2],
];

// Non-empty so the hero H1/subtitle are present in the raw server-rendered HTML
// even when the CMS request fails.
const HERO_TITLE_FALLBACK = "Discover Cities\nThrough Architecture";
const HERO_SUBTITLE_FALLBACK =
  "Private architecture tours, events, talks and workshops led by local architects.";

export const Route = createFileRoute("/")({
  // SEO-01: everything the first paint needs is fetched on the server and
  // hydrated into the same cache keys the hooks below use.
  loader: async ({ context }) => {
    const { queryClient } = context;
    // SEO-08: prefetch in the language of the requested URL so SSR cache keys match the hooks.
    const language = languageForLocale(context.locale ?? DEFAULT_LOCALE);
    await Promise.all([
      queryClient
        .ensureQueryData(destinationsQueryOptions(FEATURED_PARAMS, language))
        .then((res) =>
          res && res.data.length > 0
            ? res
            : queryClient.ensureQueryData(destinationsQueryOptions(FALLBACK_PARAMS, language)),
        )
        .catch(() => null),
      queryClient.ensureQueryData(blogPostsQueryOptions({ limit: 2 }, language)).catch(() => null),
      queryClient.ensureQueryData(reviewsQueryOptions({ limit: 2 }, language)).catch(() => null),
      queryClient.ensureQueryData(cmsPageQueryOptions("home", language)).catch(() => null),
    ]);
  },
  head: () =>
    buildHead({
      ...localizedSeo("home", {
        title: "Artchitectours — Private Architecture Tours Led by Local Architects",
        description:
          "Private architecture tours, study trips, events and workshops in design-forward cities worldwide, designed and guided by local architects since 2005.",
      }),
      rawTitle: true,
      path: "/",
    }),
  component: Index,
});

function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_m, key: string) => values[key] ?? "");
}

function FeaturedCell({
  destination: d,
  expanded,
  onToggle,
}: {
  destination: DestinationOut;
  expanded: boolean;
  onToggle: () => void;
}) {
  const { t } = useLanguage();
  const panelId = `featured-${d.slug}`;
  return (
    <div className="relative aspect-[4/3] border-2 border-ink -m-[1px] bg-paper">
      {/* SEO-16: a real, crawlable link to the destination page */}
      <Link
        to="/destinations/$slug"
        params={{ slug: d.slug }}
        className="group relative block h-full w-full overflow-hidden focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-coral/70"
        aria-label={fill(t("home.read_more_about", "Read more about {city}"), { city: d.name })}
      >
        <img
          src={optimizedSrc(getDestinationImageUrl(d), 800)}
          srcSet={srcSetFor(getDestinationImageUrl(d))}
          sizes={SIZES.cardThird}
          alt=""
          width={800}
          height={600}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute inset-0 flex items-center justify-center">
          <CoralBadge>{d.name}</CoralBadge>
        </span>
      </Link>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={panelId}
        aria-label={fill(
          expanded
            ? t("home.hide_preview", "Hide {city} preview")
            : t("home.preview_destination", "Preview {city}"),
          { city: d.name },
        )}
        className="absolute top-3 right-3 z-10 h-9 w-9 rounded-full border-2 border-ink bg-paper text-ink font-bold text-xl leading-none shadow-[2px_2px_0_0_rgba(0,0,0,0.3)] hover:bg-ink hover:text-paper focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-coral/70 transition-colors"
      >
        {expanded ? "–" : "+"}
      </button>
    </div>
  );
}

function Index() {
  const { t } = useLanguage();
  const featuredFlagged = useDestinations(FEATURED_PARAMS);
  const useFallback = featuredFlagged.isSuccess && featuredFlagged.data.data.length === 0;
  const fallbackQuery = useDestinations(FALLBACK_PARAMS);
  const featuredQuery = useFallback ? fallbackQuery : featuredFlagged;
  const cmsPageQuery = useCmsPage("home");
  const heroSection = getCmsSection(cmsPageQuery.data, "hero");
  const heroTitle = heroSection?.title || t("home.hero_title", HERO_TITLE_FALLBACK);
  const heroSubtitle = heroSection?.subtitle || t("home.hero_subtitle", HERO_SUBTITLE_FALLBACK);
  const heroVideosSection = getCmsSection(cmsPageQuery.data, "hero_videos");
  const eventsSection = getCmsSection(cmsPageQuery.data, "events");
  const toursSection = getCmsSection(cmsPageQuery.data, "tours");
  const tripsSection = getCmsSection(cmsPageQuery.data, "trips");
  const reviewsSection = getCmsSection(cmsPageQuery.data, "reviews_row");
  const instagramSection = getCmsSection(cmsPageQuery.data, "instagram");
  const blogSection = getCmsSection(cmsPageQuery.data, "blog");
  const faqSection = getCmsSection(cmsPageQuery.data, "faq");
  const homeMarquee = useCmsMarquee("marquee", "home_marquee");

  const faqTitle = faqSection?.title || t("home.faq_title", "Frequently Asked Questions");

  const localizedFaqItems = useMemo(
    () =>
      FAQ_ITEMS.map((item, i) => ({
        question: t(`faq.q${i + 1}`, item.question),
        answer: t(`faq.a${i + 1}`, item.answer),
      })),
    [t],
  );
  const languagesFaq = localizedFaqItems[localizedFaqItems.length - 1];

  const dynamicFaqs = useMemo(() => {
    const base =
      faqSection?.items && faqSection.items.length > 0
        ? faqSection.items.map((item) => ({ question: item.title || "", answer: item.body || "" }))
        : localizedFaqItems;
    const alreadyHasLanguagesFaq = base.some(
      (item) =>
        item.question.toLowerCase().includes("language") ||
        item.question.toLowerCase().includes("idioma") ||
        item.question.toLowerCase().includes("langue"),
    );
    return (alreadyHasLanguagesFaq ? base : [...base, languagesFaq]).filter(
      (item) => item.question && item.answer,
    );
  }, [faqSection, localizedFaqItems, languagesFaq]);

  const reviewsQuery = useReviews({ limit: 2 });
  const reviews = reviewsQuery.data?.data ?? [];
  const blogPostsQuery = useBlogPosts({ limit: 2 });
  const blogPosts = blogPostsQuery.data?.data ?? [];
  const post0 = blogPosts[0];
  const post1 = blogPosts[1];
  const post0Title = blogSection?.title || post0?.title;
  const post1Title = blogSection?.subtitle || post1?.title;
  const post0Image = resolveBlogImage(post0?.image, 0);
  const post1Image = resolveBlogImage(post1?.image, 1);

  const bySlug = useMemo(
    () => new Map((featuredQuery.data?.data ?? []).map((d) => [d.slug, d])),
    [featuredQuery.data],
  );

  const [activeColumnDest, setActiveColumnDest] = useState<Record<number, string | null>>({});
  const handleToggleActive = (colIndex: number, slug: string | null) => {
    setActiveColumnDest((prev) => ({ ...prev, [colIndex]: prev[colIndex] === slug ? null : slug }));
  };

  const heroSources = [
    heroVideosSection?.image_url || HERO_VIDEOS[0],
    heroVideosSection?.title || HERO_VIDEOS[1],
    heroVideosSection?.subtitle || HERO_VIDEOS[2],
  ];

  const columnLayout: Array<Array<string | null>> = [
    [null, null, null],
    [null, null, null],
    [null, null, null],
  ];
  (featuredQuery.data?.data ?? []).slice(0, GRID_POSITIONS.length).forEach((d, i) => {
    const [col, row] = GRID_POSITIONS[i];
    columnLayout[col][row] = d.slug;
  });

  return (
    <Layout>
      {/* HERO (SEO-11: posters server-side, video only where it can play) */}
      <section className="relative border-b-2 border-ink" aria-labelledby="hero-heading">
        <div className="relative h-[85vh] min-h-[600px] w-full overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 h-full w-full gap-0 bg-neutral-900">
            {heroSources.map((src, i) => (
              <HeroPanel
                key={i}
                src={src}
                fallbackSrc={HERO_VIDEOS[i]}
                poster={HERO_POSTERS[i] ?? HERO_POSTERS[0]}
                alt=""
                index={i}
                className={i < 2 ? "border-b border-ink md:border-b-0 md:border-r-2" : ""}
              />
            ))}
          </div>

          {/* Client 23/11 §1.1: lighter overlay — a soft vignette behind the text only, so the footage stays clear while the headline keeps its contrast. */}
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.38)_0%,rgba(0,0,0,0.18)_55%,rgba(0,0,0,0.08)_100%)] px-6 text-center z-10">
            <h1
              id="hero-heading"
              className="uppercase font-extrabold tracking-tight text-white text-4xl sm:text-6xl md:text-7xl lg:text-8xl leading-[0.95] max-w-5xl [text-shadow:0_2px_12px_rgba(0,0,0,0.45)]"
            >
              {heroTitle.split("\n").map((line, i, arr) => (
                <span key={i}>
                  {line}
                  {i < arr.length - 1 && <br />}
                </span>
              ))}
            </h1>
            {heroSubtitle && (
              <p className="mt-6 text-[11px] sm:text-xs md:text-sm font-bold uppercase tracking-[0.2em] text-white max-w-3xl leading-relaxed [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]">
                {heroSubtitle}
              </p>
            )}
            {/* SEO-15: a real hero call-to-action, not a decorative phrase */}
            <div className="mt-8 flex flex-wrap gap-3 justify-center">
              <Link
                to="/destinations"
                className="inline-flex items-center gap-2 bg-coral text-ink border-2 border-ink px-5 py-3 text-xs md:text-sm font-bold uppercase tracking-wider hover:brightness-95 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/80"
              >
                {t("nav.destinations", "Destinations")} →
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 bg-paper text-ink border-2 border-ink px-5 py-3 text-xs md:text-sm font-bold uppercase tracking-wider hover:bg-ink hover:text-paper active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/80"
              >
                {t("tours.book_your_architecture_tour", "Plan my architecture tour")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <MarqueeHeader
        items={homeMarquee.items}
        mode={homeMarquee.mode}
        linkTo={homeMarquee.linkTo}
        label={t("common.site_message", "Site message")}
      />

      {/* DESTINATIONS GRID */}
      <section className="border-b-2 border-ink" aria-labelledby="featured-destinations-heading">
        <SectionHeader
          id="featured-destinations-heading"
          title={t(
            "home.destinations_title",
            "Architecture Tours in the World's Most Design-Forward Cities",
          )}
        />
        <p className="px-6 md:px-12 py-6 text-sm md:text-base text-graphite leading-relaxed text-justify w-full">
          {t(
            "home.destinations_intro",
            "Every itinerary is built around buildings, not sightseeing checklists. Our architecture tours are guided by local architects who know each city's design history, current projects, and the studios worth visiting — from Copenhagen's modernist housing to Tokyo's experimental residential architecture.",
          )}
        </p>
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
            {columnLayout.map((rows, colIndex) => {
              const activeSlug = activeColumnDest[colIndex];
              const activeDest = activeSlug ? bySlug.get(activeSlug) : null;

              if (activeDest) {
                return (
                  <div key={colIndex} className="flex flex-col col-span-1">
                    <FeaturedCell
                      destination={activeDest}
                      expanded
                      onToggle={() => handleToggleActive(colIndex, activeDest.slug)}
                    />
                    <div
                      id={`featured-${activeDest.slug}`}
                      // Scrollable text panel: keyboard-focusable (WCAG 2.1.1, axe scrollable-region-focusable)
                      tabIndex={0}
                      role="region"
                      aria-label={activeDest.name}
                      className="relative aspect-[4/6] border-2 border-ink -m-[1px] bg-graphite text-paper p-4 md:p-6 flex flex-col justify-between overflow-y-auto scrollbar-hide focus-visible:outline-2 focus-visible:outline-coral"
                    >
                      <p className="text-xs md:text-sm leading-relaxed">{activeDest.description}</p>
                      <div className="mt-4 shrink-0">
                        <Link
                          to="/destinations/$slug"
                          params={{ slug: activeDest.slug }}
                          className="inline-block text-xs uppercase tracking-wider font-bold text-coral hover:underline"
                        >
                          {t("read_more", "Read More")} →
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div key={colIndex} className="flex flex-col col-span-1">
                  {rows.map((slug, rowIndex) => {
                    const d = slug ? bySlug.get(slug) : null;
                    if (!d) {
                      return (
                        <div
                          key={rowIndex}
                          className="relative aspect-[4/3] border-2 border-ink -m-[1px] bg-paper"
                          aria-hidden="true"
                        />
                      );
                    }
                    return (
                      <FeaturedCell
                        key={rowIndex}
                        destination={d}
                        expanded={false}
                        onToggle={() => handleToggleActive(colIndex, d.slug)}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
        </Reveal>
        <div className="px-6 md:px-12 py-5 text-xs md:text-sm font-bold uppercase tracking-wider">
          <Link to="/destinations" className="hover:text-coral transition-colors">
            {t("destinations.view_all_cities", "View all cities")} →
          </Link>
        </div>
      </section>

      {/* SERVICES GRID */}
      <section className="border-b-2 border-ink" aria-labelledby="services-heading">
        <SectionHeader
          id="services-heading"
          title={t("home.services_title", "Guided Architecture Tours, Events & Corporate Trips")}
        />
        <p className="px-6 md:px-12 py-6 text-sm md:text-base text-graphite leading-relaxed text-justify w-full">
          {t(
            "home.services_intro",
            "Whether you are travelling solo, planning a study trip for your team or organising a congress, we design architecture-focused travel around your group's interests — private tours, private events and fully managed corporate trips.",
          )}
        </p>
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
            {/* Row 1 */}
            {/* Text tiles: from md up they take their content height (the 4:3 image
                tiles beside them set the row height and stretch along), so a long CMS
                text grows its row instead of spilling over the neighbouring tiles and
                the next section heading on tablets. */}
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-10 flex flex-col items-center justify-center text-center aspect-[4/3] md:aspect-auto min-h-full w-full">
              <h3 className="mb-3 text-xs md:text-sm font-bold uppercase tracking-wider">
                {t("home.events_talks_title", "Architecture Events & Guided Talks")}
              </h3>
              <p className="max-w-md text-xs md:text-sm font-mono leading-relaxed">
                {eventsSection?.body || t("guides.description")}
              </p>
            </div>
            <div className="group relative border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden h-full w-full bg-paper">
              {eventsSection?.image_url && (
                <img
                  src={optimizedSrc(eventsSection.image_url, 800)}
                  srcSet={srcSetFor(eventsSection.image_url)}
                  sizes={SIZES.cardThird}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
            </div>
            <Link
              to="/events"
              className="relative border-2 border-ink -m-[1px] aspect-[4/3] bg-paper flex items-center justify-center transition-colors hover:bg-neutral-500/10 h-full w-full"
            >
              <CoralBadge>{t("events", "Events")}</CoralBadge>
            </Link>

            {/* Row 2 */}
            <Link
              to="/tours"
              className="relative border-2 border-ink -m-[1px] aspect-[4/3] bg-paper flex items-center justify-center transition-colors hover:bg-neutral-500/10 h-full w-full"
            >
              <CoralBadge>{t("tours")}</CoralBadge>
            </Link>
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-10 flex flex-col items-center justify-center text-center aspect-[4/3] md:aspect-auto min-h-full w-full">
              <h3 className="mb-3 text-xs md:text-sm font-bold uppercase tracking-wider">
                {t("home.study_trips_title", "Corporate Study Tours")}
              </h3>
              <p className="max-w-md text-xs md:text-sm font-mono leading-relaxed">
                {toursSection?.body ||
                  t(
                    "home.study_trips_desc",
                    "Organize a corporate tour to inspire your team, offer a unique experience to your clients, or strengthen relationships with your suppliers. We tailor each tour to the interests and objectives of your company or institution. Trust our professionals to create a memorable experience while making the most of your budget.",
                  )}
              </p>
            </div>
            <div className="group relative border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden h-full w-full bg-paper">
              {toursSection?.image_url && (
                <img
                  src={optimizedSrc(toursSection.image_url, 800)}
                  srcSet={srcSetFor(toursSection.image_url)}
                  sizes={SIZES.cardThird}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
            </div>

            {/* Row 3 */}
            <div className="group relative border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden h-full w-full bg-paper">
              {tripsSection?.image_url && (
                <img
                  src={optimizedSrc(tripsSection.image_url, 800)}
                  srcSet={srcSetFor(tripsSection.image_url)}
                  sizes={SIZES.cardThird}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
            </div>
            <a
              href={TRIPS_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="relative border-2 border-ink -m-[1px] aspect-[4/3] bg-paper flex items-center justify-center transition-colors hover:bg-neutral-500/10 h-full w-full"
              aria-label={`${t("nav.trips", "Trips")} (${t("common.opens_new_window", "opens in a new window")})`}
            >
              <CoralBadge>{t("nav.trips", "Trips")}</CoralBadge>
            </a>
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-10 flex flex-col items-center justify-center text-center aspect-[4/3] md:aspect-auto min-h-full w-full">
              <h3 className="mb-3 text-xs md:text-sm font-bold uppercase tracking-wider">
                {t("home.congresses_title", "Congresses & Group Trips")}
              </h3>
              <p className="max-w-md text-xs md:text-sm font-mono leading-relaxed">
                {tripsSection?.body ||
                  t(
                    "home.congresses_desc",
                    "As experts in architecture we will find the best location for your congress, hotels with an interest in design and architecture, the thematic activities best suited to your target or group, the best speakers, routes, guide-architects, services and caterings.",
                  )}
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* REVIEWS / INSTAGRAM / BLOG */}
      <section className="border-b-2 border-ink" aria-labelledby="stories-heading">
        <SectionHeader
          id="stories-heading"
          title={t("home.stories_title", "Traveler Reviews, Instagram & Architecture Stories")}
        />
        <p className="px-6 md:px-12 py-6 text-sm md:text-base text-graphite leading-relaxed text-justify w-full">
          {t(
            "home.stories_intro",
            "See what past travelers say about touring with local architects, follow along on Instagram, and read our latest architecture and travel stories from cities around the world.",
          )}
        </p>
        <Reveal>
          <div className="flex flex-col gap-0 border-t-2 border-ink">
            {/* Row 1: reviews */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:aspect-[4/1] min-h-[240px] md:min-h-0">
              <Link
                to="/reviews"
                className="group relative block border-2 border-ink -m-[1px] w-full h-full overflow-hidden bg-neutral-900 aspect-[4/3] md:aspect-auto"
                aria-label={t("nav.reviews", "Reviews")}
              >
                {reviewsSection?.image_url && (
                  <img
                    src={optimizedSrc(reviewsSection.image_url, 800)}
                    srcSet={srcSetFor(reviewsSection.image_url)}
                    sizes={SIZES.half}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 flex items-center justify-center">
                  <CoralBadge>{t("nav.reviews", "Reviews")}</CoralBadge>
                </div>
              </Link>
              {[
                reviewsSection?.title || reviews[0]?.body,
                reviewsSection?.subtitle || reviews[1]?.body,
              ].map((quote, i) => (
                <div
                  key={i}
                  tabIndex={0}
                  className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-8 flex items-start text-center justify-center w-full h-full overflow-y-auto aspect-[4/3] md:aspect-auto scrollbar-hide focus-visible:outline-2 focus-visible:outline-coral"
                >
                  {quote ? (
                    // my-auto centres a short quote; a long one starts at the top and
                    // scrolls (items-center pushed its first lines out of reach).
                    <blockquote className="my-auto text-sm md:text-[15px] leading-relaxed">
                      “{quote}”
                    </blockquote>
                  ) : null}
                </div>
              ))}
            </div>

            {/* Row 2: Instagram */}
            <InstagramFeedRow
              instagramSection={instagramSection}
              badgeLabel={t("home.instagram", "Instagram")}
            />

            {/* Row 3: journal — every card opens its own article (SEO-26) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:aspect-[4/1] min-h-[240px] md:min-h-0">
              <Link
                to="/blog"
                className="group relative border-2 border-ink -m-[1px] w-full h-full overflow-hidden bg-neutral-900 aspect-[4/3] md:aspect-auto"
                aria-label={t("nav.blog", "Blog")}
              >
                <img
                  src={optimizedSrc(blogSection?.image_url || chinaRealArchitectureImg, 800)}
                  srcSet={srcSetFor(blogSection?.image_url)}
                  sizes={SIZES.half}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-ink/20 group-hover:bg-ink/10 transition-colors flex items-center justify-center">
                  <CoralBadge>{t("nav.blog", "Blog")}</CoralBadge>
                </div>
              </Link>
              {[
                { post: post0, title: post0Title, image: post0Image },
                { post: post1, title: post1Title, image: post1Image },
              ].map(({ post, title, image }, i) =>
                post?.slug && title ? (
                  <Link
                    key={post.slug}
                    to="/blog/$slug"
                    params={{ slug: post.slug }}
                    className="group relative border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-8 flex items-center justify-center text-center w-full h-full overflow-hidden aspect-[4/3] md:aspect-auto"
                  >
                    {image && (
                      <img
                        src={optimizedSrc(image, 800)}
                        srcSet={srcSetFor(image)}
                        sizes={SIZES.cardThird}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-40 group-hover:opacity-50"
                      />
                    )}
                    <div
                      className="absolute inset-0 bg-graphite/75 group-hover:bg-graphite/60 transition-colors"
                      aria-hidden="true"
                    />
                    <span className="relative z-10 text-sm md:text-base font-bold leading-relaxed underline underline-offset-4 max-w-sm">
                      {title}
                    </span>
                  </Link>
                ) : (
                  <div
                    key={i}
                    className="border-2 border-ink -m-[1px] bg-graphite aspect-[4/3] md:aspect-auto"
                    aria-hidden="true"
                  />
                ),
              )}
            </div>
          </div>
        </Reveal>
      </section>

      {/* FAQ — collapsed accordion; answers stay in the server HTML (hidden until opened) for SEO-25 */}
      <section className="border-b-2 border-ink bg-paper" aria-labelledby="faq-heading">
        <SectionHeader id="faq-heading" title={faqTitle} />
        <div className="w-full max-w-7xl px-6 md:px-12 py-10 mx-auto">
          <FaqAccordion twoColumns items={dynamicFaqs} />
        </div>
      </section>
    </Layout>
  );
}
