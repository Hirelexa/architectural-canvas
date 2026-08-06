import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import heroImg from "@/assets/hero-homepage.jpg";
import serviceTours from "@/assets/service-tours.jpg";
import serviceTrips from "@/assets/service-trips.jpg";
import reviewGroup from "@/assets/review-group.jpg";
import instagramImg from "@/assets/instagram.jpg";
import blogImg from "@/assets/blog.jpg";
import { Layout } from "@/components/site/Layout";
import { CoralBadge } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { LightboxTrigger } from "@/components/site/Lightbox";
import { useDestinations, useReviews, useBlogPosts } from "@/hooks/use-api";
import type { DestinationOut } from "@/lib/api/types";
import { useMemo, useState } from "react";
import { useLanguage } from "../lib/i18n";

export const Route = createFileRoute("/")({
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

function Index() {
  const featuredQuery = useDestinations({
    slugs: FEATURED_SLUGS.join(","),
  });
  const reviewsQuery = useReviews({ limit: 2 });
  const blogQuery = useBlogPosts({ limit: 2 });
  const { t } = useLanguage();

  const bySlug = useMemo(
    () => new Map((featuredQuery.data?.data ?? []).map((d) => [d.slug, d])),
    [featuredQuery.data],
  );
  const reviews = reviewsQuery.data?.data ?? [];
  const blogPosts = blogQuery.data?.data ?? [];

  const [activeColumnDest, setActiveColumnDest] = useState<Record<number, string | null>>({});

  const handleToggleActive = (colIndex: number, slug: string | null) => {
    setActiveColumnDest((prev) => ({
      ...prev,
      [colIndex]: prev[colIndex] === slug ? null : slug,
    }));
  };

  return (
    <Layout marquee={t("home_marquee")}>
      {/* HERO */}
      <section className="relative border-b-2 border-ink">
        <div className="relative h-[85vh] min-h-[600px] w-full overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 h-full w-full gap-0">
            {/* Card 1 */}
            <div className="relative border-b border-ink md:border-b-0 md:border-r-2 border-ink h-full overflow-hidden bg-neutral-900 group">
              <video
                className="absolute inset-0 h-full w-full object-cover opacity-80"
                autoPlay
                loop
                muted
                playsInline
                src="" /* to be replaced with client video source */
              />
              <img
                src={serviceTours}
                alt="Architecture tour card placeholder"
                className="absolute inset-0 h-full w-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-ink/10" />
            </div>

            {/* Card 2 */}
            <div className="relative border-b border-ink md:border-b-0 md:border-r-2 border-ink h-full overflow-hidden bg-neutral-900 group">
              <video
                className="absolute inset-0 h-full w-full object-cover opacity-80"
                autoPlay
                loop
                muted
                playsInline
                src="" /* to be replaced with client video source */
              />
              <img
                src={heroImg}
                alt="Contemporary architecture card placeholder"
                className="absolute inset-0 h-full w-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-ink/10" />
            </div>

            {/* Card 3 */}
            <div className="relative h-full overflow-hidden bg-neutral-900 group">
              <video
                className="absolute inset-0 h-full w-full object-cover opacity-80"
                autoPlay
                loop
                muted
                playsInline
                src="" /* to be replaced with client video source */
              />
              <img
                src={serviceTrips}
                alt="Architecture workshops card placeholder"
                className="absolute inset-0 h-full w-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-ink/10" />
            </div>
          </div>

          {/* Overlaid Center Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-ink/30 px-6 text-center pointer-events-none z-10">
            <h1 className="uppercase font-extrabold tracking-tight text-white text-4xl sm:text-6xl md:text-7xl lg:text-8xl leading-[0.95] max-w-5xl">
              Discover
              <br />
              Cities Through
              <br />
              Architecture
            </h1>
            <p className="mt-6 text-[10px] sm:text-xs md:text-sm font-bold uppercase tracking-[0.2em] text-white/95 max-w-3xl leading-relaxed">
              Private architecture tours, events, talks and workshops led by local architects
            </p>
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
                        {activeDest.description}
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
                {t("guides.description")}
              </p>
            </div>
            <div className="group relative border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden h-full w-full">
              <img
                src={serviceTours}
                alt="Architects touring a museum"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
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
                Organize your study trip to update your team or as an incentive for your clients or
                suppliers. We adapt the contents according to the interests of your company or
                institution. Delegate the success of your trips to our professionals and get the
                best possible performance to your budget.
              </p>
            </div>
            <div className="group relative border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden h-full w-full">
              <img
                src={serviceTrips}
                alt="Group visiting concrete interior"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            {/* Row 3 */}
            <div className="group relative border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden h-full w-full">
              <img
                src={serviceTrips}
                alt="Architecture trip participants"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <Link
              to="/architecture-trips"
              className="relative border-2 border-ink -m-[1px] aspect-[4/3] bg-paper flex items-center justify-center transition-colors hover:bg-neutral-500/10 h-full w-full"
            >
              <CoralBadge>Trips</CoralBadge>
            </Link>
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-10 flex items-center justify-center text-center aspect-[4/3] h-full w-full">
              <p className="max-w-md text-xs md:text-sm font-mono leading-relaxed">
                As experts in architecture we will find the best location for your congress, hotels
                with an interest in design and architecture, the thematic activities best suited to
                your target or group, the best speakers, routes, guide-architects, services and
                caterings.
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
              className="group relative block border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden"
            >
              <img
                src={reviewGroup}
                alt="Tour group review"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <CoralBadge>Reviews</CoralBadge>
              </div>
            </Link>
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-8 flex items-center text-center aspect-[4/3]">
              {reviews[0] && (
                <p className="text-sm md:text-[15px] leading-relaxed">"{reviews[0].body}"</p>
              )}
            </div>
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-8 flex items-center text-center aspect-[4/3]">
              {reviews[1] && (
                <p className="text-sm md:text-[15px] leading-relaxed">"{reviews[1].body}"</p>
              )}
            </div>

            {/* Row 2 */}
            <div className="border-2 border-ink -m-[1px] bg-paper aspect-[4/3]" />
            <a
              href="https://www.instagram.com/artchitectours"
              target="_blank"
              rel="noreferrer"
              className="group relative border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden"
            >
              <img
                src={instagramImg}
                alt="Instagram feed"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <CoralBadge>Instagram</CoralBadge>
              </div>
            </a>
            <div className="border-2 border-ink -m-[1px] bg-paper aspect-[4/3]" />

            {/* Row 3 */}
            <Link
              to="/blog"
              className="group relative border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden"
            >
              <img
                src={blogImg}
                alt="Villa Savoye blog"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <CoralBadge>Blog</CoralBadge>
              </div>
            </Link>
            <Link
              to="/blog"
              className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-8 flex items-center justify-center text-center aspect-[4/3] transition-colors hover:bg-graphite/80"
            >
              {blogPosts[0] && (
                <p className="text-sm md:text-base leading-relaxed underline underline-offset-4">
                  {blogPosts[0].title}
                </p>
              )}
            </Link>
            <Link
              to="/blog"
              className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-8 flex items-center justify-center text-center aspect-[4/3] transition-colors hover:bg-graphite/80"
            >
              {blogPosts[1] && (
                <p className="text-sm md:text-base leading-relaxed underline underline-offset-4">
                  {blogPosts[1].title}
                </p>
              )}
            </Link>
          </div>
        </Reveal>
      </section>
    </Layout>
  );
}
