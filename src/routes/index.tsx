import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { CoralBadge, SectionHeader } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { useDestinations, useCmsPage, getCmsSection, useReviews, useBlogPosts } from "@/hooks/use-api";
import { useMemo, useState, type CSSProperties } from "react";
import { useLanguage } from "../lib/i18n";
import video1 from "@/assets/Video 1.mp4";
import video2 from "@/assets/Video 2.mp4";
import video3 from "@/assets/Video 3.MOV";
import { InstagramFeedRow } from "@/components/site/InstagramFeed";
import { resolveBlogImage } from "@/lib/blog-images";
import chinaRealArchitectureImg from "@/assets/blog/china-real-architecture.jpg";

const HOME_URL = "https://architectural-canvas-three.vercel.app/";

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

export const Route = createFileRoute("/")({
  head: () => ({
    links: [{ rel: "canonical", href: HOME_URL }],
    meta: [{ property: "og:url", content: HOME_URL }],
  }),
  component: Index,
});

const FEATURED_SLUGS = [
  "copenhagen-2",
  "tokyo-2",
  "milan-2",
  "oslo-2",
  "barcelona-4",
];

// Non-empty so the hero H1/subtitle are present in the raw server-rendered HTML
// before the CMS query resolves client-side (search/AI crawlers read this first paint).
const HERO_TITLE_FALLBACK = "Discover Cities\nThrough Architecture";
const HERO_SUBTITLE_FALLBACK =
  "Private architecture tours, events, talks and workshops led by local architects.";

function Index() {
  const { t } = useLanguage();
  const featuredQuery = useDestinations({
    slugs: FEATURED_SLUGS.join(","),
  });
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

  const faqTitle = faqSection?.title || t("home.faq_title", "Frequently Asked Questions");

  const localizedFaqItems = useMemo(() => [
    { question: t("faq.q1", FAQ_ITEMS[0].question), answer: t("faq.a1", FAQ_ITEMS[0].answer) },
    { question: t("faq.q2", FAQ_ITEMS[1].question), answer: t("faq.a2", FAQ_ITEMS[1].answer) },
    { question: t("faq.q3", FAQ_ITEMS[2].question), answer: t("faq.a3", FAQ_ITEMS[2].answer) },
    { question: t("faq.q4", FAQ_ITEMS[3].question), answer: t("faq.a4", FAQ_ITEMS[3].answer) },
    { question: t("faq.q5", FAQ_ITEMS[4].question), answer: t("faq.a5", FAQ_ITEMS[4].answer) },
    { question: t("faq.q6", FAQ_ITEMS[5].question), answer: t("faq.a6", FAQ_ITEMS[5].answer) },
    { question: t("faq.q7", FAQ_ITEMS[6].question), answer: t("faq.a7", FAQ_ITEMS[6].answer) },
    { question: t("faq.q8", FAQ_ITEMS[7].question), answer: t("faq.a8", FAQ_ITEMS[7].answer) },
  ], [t]);

  const languagesFaq = localizedFaqItems[localizedFaqItems.length - 1];

  const dynamicFaqs = useMemo(() => {
    const base =
      faqSection?.items && faqSection.items.length > 0
        ? faqSection.items.map((item) => ({
            question: item.title || "",
            answer: item.body || "",
          }))
        : localizedFaqItems;

    // Guarantee the client's requested "what languages" FAQ is present even
    // if the CMS-managed set (when populated) predates this request.
    const alreadyHasLanguagesFaq = base.some((item) =>
      item.question.toLowerCase().includes("language") ||
      item.question.toLowerCase().includes("idioma") ||
      item.question.toLowerCase().includes("langue"),
    );
    return alreadyHasLanguagesFaq ? base : [...base, languagesFaq];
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
    setActiveColumnDest((prev) => ({
      ...prev,
      [colIndex]: prev[colIndex] === slug ? null : slug,
    }));
  };

  // CMS Section Values
  const v1 = heroVideosSection?.image_url || video1;
  const v2 = heroVideosSection?.title || video2;
  const v3 = heroVideosSection?.subtitle || video3;

  const eventsImage = eventsSection?.image_url || "";
  const eventsBody = eventsSection?.body || "";

  const toursImage = toursSection?.image_url || "";
  const toursBody = toursSection?.body || "";

  const tripsImage = tripsSection?.image_url || "";
  const tripsBody = tripsSection?.body || "";

  const reviewsRowSection = getCmsSection(cmsPageQuery.data, "reviews_row");
  const reviewImage = reviewsRowSection?.image_url || "";
  const review1Text = reviewsRowSection?.title || "";
  const review2Text = reviewsRowSection?.subtitle || "";

  const instagramImage = instagramSection?.image_url || "";

  const blogImage = blogSection?.image_url || "";
  const blog1Title = blogSection?.title || "";
  const blog2Title = blogSection?.subtitle || "";

  return (
    <Layout marquee={t("home_marquee")}>
      {/* HERO */}
      <section className="relative border-b-2 border-ink">
        <div className="relative h-[85vh] min-h-[600px] w-full overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 h-full w-full gap-0 bg-neutral-900">
            {/* Card 1 */}
            <div className="relative border-b border-ink md:border-b-0 md:border-r-2 border-ink h-full overflow-hidden bg-neutral-900 group">
              {(() => {
                const src = heroVideosSection?.image_url || video1;
                const isVideo = src.toLowerCase().includes(".mp4") || src.toLowerCase().includes(".mov") || src.toLowerCase().includes(".webm");
                return isVideo ? (
                  <video
                    className="absolute inset-0 h-full w-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
                    autoPlay
                    loop
                    muted
                    playsInline
                    src={src}
                  />
                ) : (
                  <img
                    className="absolute inset-0 h-full w-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
                    src={src}
                    alt="Hero Video 1"
                  />
                );
              })()}
              <div className="absolute inset-0 bg-ink/10" />
            </div>

            {/* Card 2 */}
            <div className="relative border-b border-ink md:border-b-0 md:border-r-2 border-ink h-full overflow-hidden bg-neutral-900 group">
              {(() => {
                const src = heroVideosSection?.title || video2;
                const isVideo = src.toLowerCase().includes(".mp4") || src.toLowerCase().includes(".mov") || src.toLowerCase().includes(".webm");
                return isVideo ? (
                  <video
                    className="absolute inset-0 h-full w-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
                    autoPlay
                    loop
                    muted
                    playsInline
                    src={src}
                  />
                ) : (
                  <img
                    className="absolute inset-0 h-full w-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
                    src={src}
                    alt="Hero Video 2"
                  />
                );
              })()}
              <div className="absolute inset-0 bg-ink/10" />
            </div>

            {/* Card 3 */}
            <div className="relative h-full overflow-hidden bg-neutral-900 group">
              {(() => {
                const src = heroVideosSection?.subtitle || video3;
                const isVideo = src.toLowerCase().includes(".mp4") || src.toLowerCase().includes(".mov") || src.toLowerCase().includes(".webm");
                return isVideo ? (
                  <video
                    className="absolute inset-0 h-full w-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
                    autoPlay
                    loop
                    muted
                    playsInline
                    src={src}
                  />
                ) : (
                  <img
                    className="absolute inset-0 h-full w-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
                    src={src}
                    alt="Hero Video 3"
                  />
                );
              })()}
              <div className="absolute inset-0 bg-ink/10" />
            </div>
          </div>

          {/* Overlaid Center Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-ink/30 px-6 text-center pointer-events-none z-10">
            {heroTitle && (
              <h1 className="uppercase font-extrabold tracking-tight text-white text-4xl sm:text-6xl md:text-7xl lg:text-8xl leading-[0.95] max-w-5xl">
                {heroTitle.split("\n").map((line, i) => (
                  <span key={i}>
                    {line}
                    {i < heroTitle.split("\n").length - 1 && <br />}
                  </span>
                ))}
              </h1>
            )}
            {heroSubtitle && (
              <p className="mt-6 text-[10px] sm:text-xs md:text-sm font-bold uppercase tracking-[0.2em] text-white/95 max-w-3xl leading-relaxed">
                {heroSubtitle}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* MARQUEE STRIP INSIDE PAGE */}
      <div className="border-b-2 border-ink bg-paper overflow-hidden">
        <div className="flex marquee-track whitespace-nowrap gap-8 py-3 px-6 text-xs md:text-sm font-bold uppercase tracking-wider">
          {Array.from({ length: 16 }).map((_, i) => (
            <span key={i} className="shrink-0">
              {t("default_marquee")}
            </span>
          ))}
        </div>
      </div>

      {/* DESTINATIONS GRID */}
      <section className="border-b-2 border-ink">
        <SectionHeader title={t("home.destinations_title", "Architecture Tours in the World's Most Design-Forward Cities")} />
        <p className="px-6 md:px-12 py-6 text-sm md:text-base text-graphite leading-relaxed text-justify w-full">
          {t("home.destinations_intro", "Every itinerary is built around buildings, not sightseeing checklists. Our architecture tours are guided by local architects who know each city's design history, current projects, and the studios worth visiting — from Copenhagen's modernist housing to Tokyo's experimental residential architecture.")}
        </p>
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
            {[0, 1, 2].map((colIndex) => {
              const activeSlug = activeColumnDest[colIndex];
              const activeDest = activeSlug ? bySlug.get(activeSlug) : null;

              if (activeDest) {
                return (
                  <div key={colIndex} className="flex flex-col col-span-1">
                    {/* Row 1: Image of the active destination */}
                    <div className="relative aspect-[4/3] border-2 border-ink -m-[1px] bg-paper">
                      <div
                        onClick={() => handleToggleActive(colIndex, activeDest.slug)}
                        className="group relative block h-full w-full cursor-pointer overflow-hidden text-left"
                      >
                        <img
                          src={activeDest.image}
                          alt={`${activeDest.name} architecture`}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <CoralBadge>{activeDest.name}</CoralBadge>
                        </div>
                      </div>
                    </div>

                    {/* Rows 2 & 3: Description content spanning down */}
                    <div className="relative aspect-[4/6] border-2 border-ink -m-[1px] bg-graphite text-paper p-4 md:p-6 flex flex-col justify-between overflow-y-auto scrollbar-hide">
                      <div className="text-xs md:text-sm leading-relaxed overflow-hidden text-ellipsis line-clamp-[10] md:line-clamp-[12]">
                        {activeDest.description ? activeDest.description.replace(/<[^>]*>/g, "") : ""}
                      </div>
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

              // Original cell layouts per column
              const getOriginalCell = (rowIndex: number) => {
                if (colIndex === 0) {
                  if (rowIndex === 0) return bySlug.get("copenhagen-2") ?? null;
                  if (rowIndex === 1) return null;
                  if (rowIndex === 2) return bySlug.get("barcelona-4") ?? null;
                }
                if (colIndex === 1) {
                  if (rowIndex === 0) return null;
                  if (rowIndex === 1) return bySlug.get("milan-2") ?? null;
                  if (rowIndex === 2) return null;
                }
                if (colIndex === 2) {
                  if (rowIndex === 0) return bySlug.get("tokyo-2") ?? null;
                  if (rowIndex === 1) return null;
                  if (rowIndex === 2) return bySlug.get("oslo-2") ?? null;
                }
                return null;
              };

              return (
                <div key={colIndex} className="flex flex-col col-span-1">
                  {[0, 1, 2].map((rowIndex) => {
                    const d = getOriginalCell(rowIndex);
                    return (
                      <div
                        key={rowIndex}
                        className="relative aspect-[4/3] border-2 border-ink -m-[1px] bg-paper"
                      >
                        {d && (
                          <div
                            onClick={() => handleToggleActive(colIndex, d.slug)}
                            className="group relative block h-full w-full cursor-pointer overflow-hidden text-left"
                          >
                            <img
                              src={d.image}
                              alt={`${d.name} architecture`}
                              loading="lazy"
                              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <CoralBadge>{d.name}</CoralBadge>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* SERVICES GRID */}
      <section className="border-b-2 border-ink">
        <SectionHeader title={t("home.services_title", "Guided Architecture Tours, Events & Corporate Trips")} />
        <p className="px-6 md:px-12 py-6 text-sm md:text-base text-graphite leading-relaxed text-justify w-full">
          {t("home.services_intro", "Whether you're traveling solo, planning a study trip for your team, or organizing a congress, we design architecture-focused travel around your group's interests — public tours, private events, and fully managed corporate trips.")}
        </p>
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
            {/* Row 1 */}
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-10 flex flex-col items-center justify-center text-center aspect-[4/3] h-full w-full">
              <h3 className="mb-3 text-xs md:text-sm font-bold uppercase tracking-wider">
                {t("home.events_talks_title", "Architecture Events & Guided Talks")}
              </h3>
              <p className="max-w-md text-xs md:text-sm font-mono leading-relaxed">
                {eventsSection?.body || t("guides.description")}
              </p>
            </div>
            <div className="group relative border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden h-full w-full">
              {eventsSection?.image_url && (
                <img
                  src={eventsSection.image_url}
                  alt="Architects touring a museum"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
            </div>
            <Link
              to="/events"
              className="relative border-2 border-ink -m-[1px] aspect-[4/3] bg-paper flex items-center justify-center transition-colors hover:bg-neutral-500/10 h-full w-full"
            >
              <CoralBadge>{t("events")}</CoralBadge>
            </Link>

            {/* Row 2 */}
            <Link
              to="/tours"
              className="relative border-2 border-ink -m-[1px] aspect-[4/3] bg-paper flex items-center justify-center transition-colors hover:bg-neutral-500/10 h-full w-full"
            >
              <CoralBadge>{t("tours")}</CoralBadge>
            </Link>
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-10 flex flex-col items-center justify-center text-center aspect-[4/3] h-full w-full">
              <h3 className="mb-3 text-xs md:text-sm font-bold uppercase tracking-wider">
                {t("home.study_trips_title", "Corporate Study Tours")}
              </h3>
              <p className="max-w-md text-xs md:text-sm font-mono leading-relaxed">
                {toursSection?.body || t("home.study_trips_desc", "Organize a corporate tour to inspire your team, offer a unique experience to your clients, or strengthen relationships with your suppliers. We tailor each tour to the interests and objectives of your company or institution. Trust our professionals to create a memorable experience while making the most of your budget.")}
              </p>
            </div>
            <div className="group relative border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden h-full w-full">
              {toursSection?.image_url && (
                <img
                  src={toursSection.image_url}
                  alt="Group visiting concrete interior"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
            </div>

            {/* Row 3 */}
            <div className="group relative border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden h-full w-full">
              {tripsSection?.image_url && (
                <img
                  src={tripsSection.image_url}
                  alt="Architecture trip participants"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
            </div>
            <a
              href="https://artchitectours-grid-journey.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="relative border-2 border-ink -m-[1px] aspect-[4/3] bg-paper flex items-center justify-center transition-colors hover:bg-neutral-500/10 h-full w-full"
            >
              <CoralBadge>{t("nav.trips", "Trips")}</CoralBadge>
            </a>
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-10 flex flex-col items-center justify-center text-center aspect-[4/3] h-full w-full">
              <h3 className="mb-3 text-xs md:text-sm font-bold uppercase tracking-wider">
                {t("home.congresses_title", "Congresses & Group Trips")}
              </h3>
              <p className="max-w-md text-xs md:text-sm font-mono leading-relaxed">
                {tripsSection?.body || t("home.congresses_desc", "As experts in architecture we will find the best location for your congress, hotels with an interest in design and architecture, the thematic activities best suited to your target or group, the best speakers, routes, guide-architects, services and caterings.")}
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* REVIEWS / INSTAGRAM / BLOG */}
      <section className="border-b-2 border-ink">
        <SectionHeader title={t("home.stories_title", "Traveler Reviews, Instagram & Architecture Stories")} />
        <p className="px-6 md:px-12 py-6 text-sm md:text-base text-graphite leading-relaxed text-justify w-full">
          {t("home.stories_intro", "See what past travelers say about touring with local architects, follow along on Instagram, and read our latest architecture and travel stories from cities around the world.")}
        </p>
        <Reveal>
          <div className="flex flex-col gap-0 border-t-2 border-ink">
            {/* Row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:aspect-[4/1] min-h-[240px] md:min-h-0">
              <Link
                to="/reviews"
                className="group relative block border-2 border-ink -m-[1px] w-full h-full overflow-hidden bg-neutral-900 aspect-[4/3] md:aspect-auto"
              >
                {reviewsSection?.image_url && (
                  <img
                    src={reviewsSection.image_url}
                    alt="Tour group review"
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 flex items-center justify-center">
                  <CoralBadge>{t("nav.reviews", "Reviews")}</CoralBadge>
                </div>
              </Link>
              <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-8 flex items-center text-center justify-center w-full h-full overflow-y-auto aspect-[4/3] md:aspect-auto scrollbar-hide">
                {reviewsSection?.title ? (
                  <p className="text-sm md:text-[15px] leading-relaxed">"{reviewsSection.title}"</p>
                ) : reviews[0] ? (
                  <p className="text-sm md:text-[15px] leading-relaxed">"{reviews[0].body}"</p>
                ) : null}
              </div>
              <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-8 flex items-center text-center justify-center w-full h-full overflow-y-auto aspect-[4/3] md:aspect-auto scrollbar-hide">
                {reviewsSection?.subtitle ? (
                  <p className="text-sm md:text-[15px] leading-relaxed">"{reviewsSection.subtitle}"</p>
                ) : reviews[1] ? (
                  <p className="text-sm md:text-[15px] leading-relaxed">"{reviews[1].body}"</p>
                ) : null}
              </div>
            </div>

            {/* Row 2: Live Instagram Feed */}
            <InstagramFeedRow
              instagramSection={instagramSection}
              badgeLabel={t("home.instagram", "Instagram")}
            />

            {/* Row 3: Blog Posts with Matching Thumbnails */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:aspect-[4/1] min-h-[240px] md:min-h-0">
              <Link
                to="/blog"
                className="group relative border-2 border-ink -m-[1px] w-full h-full overflow-hidden bg-neutral-900 aspect-[4/3] md:aspect-auto"
              >
                <img
                  src={blogSection?.image_url || chinaRealArchitectureImg}
                  alt="Architecture blog stories"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-ink/20 group-hover:bg-ink/10 transition-colors flex items-center justify-center">
                  <CoralBadge>{t("nav.blog", "Blog")}</CoralBadge>
                </div>
              </Link>
              <Link
                to="/blog"
                className="group relative border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-8 flex items-center justify-center text-center w-full h-full overflow-hidden aspect-[4/3] md:aspect-auto"
              >
                {post0Image && (
                  <img
                    src={post0Image}
                    alt={post0Title || "Blog story"}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-40 group-hover:opacity-50"
                  />
                )}
                <div className="absolute inset-0 bg-graphite/75 group-hover:bg-graphite/60 transition-colors" />
                {post0Title && (
                  <p className="relative z-10 text-sm md:text-base font-bold leading-relaxed underline underline-offset-4 max-w-sm">
                    {post0Title}
                  </p>
                )}
              </Link>
              <Link
                to="/blog"
                className="group relative border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-8 flex items-center justify-center text-center w-full h-full overflow-hidden aspect-[4/3] md:aspect-auto"
              >
                {post1Image && (
                  <img
                    src={post1Image}
                    alt={post1Title || "Blog story"}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-40 group-hover:opacity-50"
                  />
                )}
                <div className="absolute inset-0 bg-graphite/75 group-hover:bg-graphite/60 transition-colors" />
                {post1Title && (
                  <p className="relative z-10 text-sm md:text-base font-bold leading-relaxed underline underline-offset-4 max-w-sm">
                    {post1Title}
                  </p>
                )}
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* FAQ */}
      <section className="border-b-2 border-ink bg-paper">
        <SectionHeader title={faqTitle} />
        <div className="w-full max-w-7xl px-6 md:px-12 py-10 mx-auto">
          <Accordion
            type="multiple"
            className="grid grid-cols-1 md:grid-cols-2 gap-x-12 md:grid-flow-col md:[grid-template-rows:repeat(var(--faq-rows),minmax(0,auto))]"
            style={{ "--faq-rows": Math.ceil(dynamicFaqs.length / 2) } as CSSProperties}
          >
            {dynamicFaqs.map((item, idx) => (
              <AccordionItem key={item.question || `faq-${idx}`} value={item.question || `faq-${idx}`}>
                <AccordionTrigger className="text-base md:text-lg font-bold uppercase tracking-wide py-4 text-left">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm md:text-base text-graphite leading-relaxed whitespace-pre-line">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </Layout>
  );
}
