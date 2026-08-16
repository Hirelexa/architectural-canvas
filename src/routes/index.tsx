import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { CoralBadge } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { useDestinations, useCmsPage, getCmsSection, useReviews, useBlogPosts } from "@/hooks/use-api";
import { useMemo, useState } from "react";
import { useLanguage } from "../lib/i18n";
import { absoluteUrl } from "@/lib/site";
import video1 from "@/assets/Video 1.mp4";
import video2 from "@/assets/Video 2.mp4";
import video3 from "@/assets/Video 3.MOV";


export const Route = createFileRoute("/")({
  head: () => ({
    links: [{ rel: "canonical", href: absoluteUrl("/") }],
    meta: [{ property: "og:url", content: absoluteUrl("/") }],
  }),
  component: Index,
});

const FEATURED_SLUGS = [
  "copenhagen-2",
  "tokyo-2",
  "milan-2",
  "buenos-aires",
  "oslo-2",
  "barcelona-4",
];

// Non-empty so the homepage always ships a real, server-rendered <h1> even before
// the CMS "home" page content loads client-side (previously this was "", so the
// h1 block never rendered until hydration — Google saw a headless homepage).
const HERO_TITLE_FALLBACK = "Architecture Tours Led by Local Architects";
const HERO_SUBTITLE_FALLBACK = "";

function Index() {
  const featuredQuery = useDestinations({
    slugs: FEATURED_SLUGS.join(","),
  });
  const cmsPageQuery = useCmsPage("home");
  const heroSection = getCmsSection(cmsPageQuery.data, "hero");
  const heroTitle = heroSection?.title || HERO_TITLE_FALLBACK;
  const heroSubtitle = heroSection?.subtitle || HERO_SUBTITLE_FALLBACK;
  const heroVideosSection = getCmsSection(cmsPageQuery.data, "hero_videos");
  const eventsSection = getCmsSection(cmsPageQuery.data, "events");
  const toursSection = getCmsSection(cmsPageQuery.data, "tours");
  const tripsSection = getCmsSection(cmsPageQuery.data, "trips");
  const reviewsSection = getCmsSection(cmsPageQuery.data, "reviews_row");
  const instagramSection = getCmsSection(cmsPageQuery.data, "instagram");
  const blogSection = getCmsSection(cmsPageQuery.data, "blog");
  const reviewsQuery = useReviews({ limit: 2 });
  const reviews = reviewsQuery.data?.data ?? [];
  const blogPostsQuery = useBlogPosts({ limit: 2 });
  const blogPosts = blogPostsQuery.data?.data ?? [];

  const { t } = useLanguage();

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
        <Reveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0">
            {[0, 1, 2, 3].map((colIndex) => {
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
                    <div className="relative aspect-[4/6] border-2 border-ink -m-[1px] bg-graphite text-paper p-4 md:p-6 flex flex-col justify-between overflow-y-auto">
                      <div className="text-xs md:text-sm leading-relaxed overflow-hidden text-ellipsis line-clamp-[10] md:line-clamp-[12]">
                        {activeDest.description ? activeDest.description.replace(/<[^>]*>/g, "") : ""}
                      </div>
                      <div className="mt-4 shrink-0">
                        <Link
                          to="/destinations/$slug"
                          params={{ slug: activeDest.slug }}
                          className="inline-block text-xs uppercase tracking-wider font-bold text-coral hover:underline"
                        >
                          Read More →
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
                if (colIndex === 3) {
                  if (rowIndex === 0) return null;
                  if (rowIndex === 1) return bySlug.get("buenos-aires") ?? null;
                  if (rowIndex === 2) return null;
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
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
            {/* Row 1 */}
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-10 flex items-center justify-center text-center aspect-[4/3] h-full w-full">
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
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-10 flex items-center justify-center text-center aspect-[4/3] h-full w-full">
              <p className="max-w-md text-xs md:text-sm font-mono leading-relaxed">
                {toursSection?.body || "Organize your study trip to update your team or as an incentive for your clients or suppliers. We adapt the contents according to the interests of your company or institution. Delegate the success of your trips to our professionals and get the best possible performance to your budget."}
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
            <Link
              to="/architecture-trips"
              className="relative border-2 border-ink -m-[1px] aspect-[4/3] bg-paper flex items-center justify-center transition-colors hover:bg-neutral-500/10 h-full w-full"
            >
              <CoralBadge>Trips</CoralBadge>
            </Link>
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-10 flex items-center justify-center text-center aspect-[4/3] h-full w-full">
              <p className="max-w-md text-xs md:text-sm font-mono leading-relaxed">
                {tripsSection?.body || "As experts in architecture we will find the best location for your congress, hotels with an interest in design and architecture, the thematic activities best suited to your target or group, the best speakers, routes, guide-architects, services and caterings."}
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* REVIEWS / INSTAGRAM / BLOG */}
      <section className="border-b-2 border-ink">
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
            {/* Row 1 */}
            <Link
              to="/reviews"
              className="group relative block border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden bg-neutral-900"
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
                <CoralBadge>Reviews</CoralBadge>
              </div>
            </Link>
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-8 flex items-center text-center aspect-[4/3] justify-center">
              {reviewsSection?.title ? (
                <p className="text-sm md:text-[15px] leading-relaxed">"{reviewsSection.title}"</p>
              ) : reviews[0] ? (
                <p className="text-sm md:text-[15px] leading-relaxed">"{reviews[0].body}"</p>
              ) : null}
            </div>
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-8 flex items-center text-center aspect-[4/3] justify-center">
              {reviewsSection?.subtitle ? (
                <p className="text-sm md:text-[15px] leading-relaxed">"{reviewsSection.subtitle}"</p>
              ) : reviews[1] ? (
                <p className="text-sm md:text-[15px] leading-relaxed">"{reviews[1].body}"</p>
              ) : null}
            </div>

            {/* Row 2 */}
            <div className="border-2 border-ink -m-[1px] bg-paper aspect-[4/3]" />
            <a
              href="https://www.instagram.com/artchitectours"
              target="_blank"
              rel="noreferrer"
              className="group relative border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden bg-neutral-900"
            >
              {instagramSection?.image_url && (
                <img
                  src={instagramSection.image_url}
                  alt="Instagram feed"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 flex items-center justify-center">
                <CoralBadge>Instagram</CoralBadge>
              </div>
            </a>
            <div className="border-2 border-ink -m-[1px] bg-paper aspect-[4/3]" />

            {/* Row 3 */}
            <Link
              to="/blog"
              className="group relative border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden bg-neutral-900"
            >
              {blogSection?.image_url && (
                <img
                  src={blogSection.image_url}
                  alt="Villa Savoye blog"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 flex items-center justify-center">
                <CoralBadge>Blog</CoralBadge>
              </div>
            </Link>
            <Link
              to="/blog"
              className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-8 flex items-center justify-center text-center aspect-[4/3] transition-colors hover:bg-graphite/80"
            >
              {blogSection?.title ? (
                <p className="text-sm md:text-base leading-relaxed underline underline-offset-4">
                  {blogSection.title}
                </p>
              ) : blogPosts[0] ? (
                <p className="text-sm md:text-base leading-relaxed underline underline-offset-4">
                  {blogPosts[0].title}
                </p>
              ) : null}
            </Link>
            <Link
              to="/blog"
              className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-8 flex items-center justify-center text-center aspect-[4/3] transition-colors hover:bg-graphite/80"
            >
              {blogSection?.subtitle ? (
                <p className="text-sm md:text-base leading-relaxed underline underline-offset-4">
                  {blogSection.subtitle}
                </p>
              ) : blogPosts[1] ? (
                <p className="text-sm md:text-base leading-relaxed underline underline-offset-4">
                  {blogPosts[1].title}
                </p>
              ) : null}
            </Link>
          </div>
        </Reveal>
      </section>
    </Layout>
  );
}
