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

export const Route = createFileRoute("/")({
  component: Index,
});

const FEATURED_SLUGS = ["copenhagen", "tokyo", "milan", "buenos-aires", "oslo", "barcelona"];

function Index() {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const featuredQuery = useDestinations({ slugs: FEATURED_SLUGS.join(",") });
  const reviewsQuery = useReviews({ limit: 2 });
  const blogQuery = useBlogPosts({ limit: 2 });

  const bySlug = useMemo(
    () => new Map((featuredQuery.data?.data ?? []).map((d) => [d.slug, d])),
    [featuredQuery.data],
  );
  const opened = openSlug ? (bySlug.get(openSlug) ?? null) : null;
  const reviews = reviewsQuery.data?.data ?? [];
  const blogPosts = blogQuery.data?.data ?? [];

  // Grid layout mirroring the PDF: 4 columns x 3 rows with specific cells filled
  const gridCells: (DestinationOut | null)[] = [
    bySlug.get(FEATURED_SLUGS[0]) ?? null, // r1c1 copenhagen
    null,
    bySlug.get(FEATURED_SLUGS[1]) ?? null, // r1c3 tokyo
    null,
    null,
    bySlug.get(FEATURED_SLUGS[2]) ?? null, // r2c2 milan
    null,
    bySlug.get(FEATURED_SLUGS[3]) ?? null, // r2c4 buenos aires
    bySlug.get(FEATURED_SLUGS[5]) ?? null, // r3c1 barcelona
    null,
    bySlug.get(FEATURED_SLUGS[4]) ?? null, // r3c3 oslo
    null,
  ];

  return (
    <Layout marquee="TRAVEL AGENCY EXPERT IN ARCHITECTURAL TOURS · CURATED BY ARCHITECTS · ARCHITECTURAL, URBANISM AND DESIGN FOCUS · TRAVEL : LIVE THE ARCHITECTURE ·">
      {/* HERO */}
      <section className="relative border-b-2 border-ink">
        <div className="relative h-[70vh] min-h-[520px] w-full overflow-hidden">
          <img
            src={heroImg}
            alt="Contemporary concrete architecture with cantilevered volumes"
            width={1600}
            height={900}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
            <h1 className="uppercase font-bold tracking-tight text-ink text-4xl md:text-6xl lg:text-7xl leading-[0.95]">
              TYPOGRAPHIE:
              <br />
              TT INTERPHASES
              <br />
              MONO
            </h1>
          </div>
        </div>
      </section>

      {/* MARQUEE STRIP INSIDE PAGE */}
      <div className="border-b-2 border-ink bg-paper overflow-hidden">
        <div className="flex marquee-track whitespace-nowrap gap-8 py-3 px-6 text-xs md:text-sm font-bold uppercase tracking-wider">
          {Array.from({ length: 16 }).map((_, i) => (
            <span key={i} className="shrink-0">
              PLAN YOUR YEAR OF ARCHITECTURE TOURS · BOOK YOUR SPOT NOW · START DISCOVERING ·
            </span>
          ))}
        </div>
      </div>

      {/* DESTINATIONS GRID */}
      <section className="border-b-2 border-ink">
        <Reveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0">
            {gridCells.map((d, i) => (
              <div key={i} className="relative aspect-[4/3] border-2 border-ink -m-[1px] bg-paper">
                {d && (
                  <button
                    suppressHydrationWarning
                    type="button"
                    onClick={() => setOpenSlug(openSlug === d.slug ? null : d.slug)}
                    className="group relative block h-full w-full overflow-hidden text-left"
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
                  </button>
                )}
              </div>
            ))}
          </div>
        </Reveal>

        {/* Destination detail panel */}
        {opened && (
          <Reveal as="div" className="border-t-2 border-ink grid grid-cols-1 md:grid-cols-2">
            <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[380px] border-b-2 md:border-b-0 md:border-r-2 border-ink overflow-hidden">
              <LightboxTrigger
                src={opened.image}
                alt={opened.name}
                caption={`${opened.name}, ${opened.country}`}
              >
                <img
                  src={opened.image}
                  alt={opened.name}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </LightboxTrigger>
              <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
                <CoralBadge>{opened.name}</CoralBadge>
              </div>
            </div>
            <div className="bg-graphite text-paper p-6 md:p-10 flex flex-col justify-center">
              <p className="text-xs uppercase tracking-[0.2em] opacity-70">· {opened.country}</p>
              <h3 className="mt-2 uppercase font-bold text-2xl md:text-3xl leading-tight">
                {opened.name}
              </h3>
              <p className="mt-4 text-sm md:text-base leading-relaxed max-w-xl">
                {opened.description}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/contact"
                  search={{ city: opened.name }}
                  className="inline-flex items-center bg-coral text-white uppercase font-bold text-xs px-4 py-2 rounded-md transition-transform hover:scale-[1.03] active:scale-[0.97]"
                >
                  Request this tour →
                </Link>
                <Link
                  to="/destinations/$slug"
                  params={{ slug: opened.slug }}
                  className="inline-flex items-center border-2 border-paper text-paper uppercase font-bold text-xs px-4 py-2 rounded-md transition-transform hover:scale-[1.03] active:scale-[0.97] hover:bg-paper hover:text-ink"
                >
                  View full destination →
                </Link>
              </div>
            </div>
          </Reveal>
        )}
      </section>

      {/* SERVICES GRID */}
      <section className="border-b-2 border-ink">
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
            {/* Row 1 */}
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-10 flex items-center justify-center text-center aspect-[4/3]">
              <p className="max-w-md text-sm md:text-base leading-relaxed">
                Our guides are professionals in the field of construction: urbanists, architects,
                landscapers, engineers… All residents of the cities of our tours and trips. Don't
                miss the opportunity to live this unique experience where you will enjoy the
                experience and professionalism of our guides.
              </p>
            </div>
            <div className="group relative border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden">
              <img
                src={serviceTours}
                alt="Architects touring a museum"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <Link
              to="/events"
              className="relative border-2 border-ink -m-[1px] aspect-[4/3] bg-paper flex items-center justify-center transition-colors hover:bg-neutral-500/10"
            >
              <CoralBadge>Events</CoralBadge>
            </Link>

            {/* Row 2 */}
            <Link
              to="/tours"
              className="relative border-2 border-ink -m-[1px] aspect-[4/3] bg-paper flex items-center justify-center transition-colors hover:bg-neutral-500/10"
            >
              <CoralBadge>Tours</CoralBadge>
            </Link>
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-10 flex items-center justify-center text-center aspect-[4/3]">
              <p className="max-w-md text-sm md:text-base leading-relaxed">
                Organize your study trip to update your team or as an incentive for your clients or
                suppliers. We adapt the contents according to the interests of your company or
                institution. Delegate the success of your trips to our professionals and get the
                best possible performance to your budget.
              </p>
            </div>
            <div className="group relative border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden">
              <img
                src={serviceTrips}
                alt="Group visiting concrete interior"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            {/* Row 3 */}
            <div className="group relative border-2 border-ink -m-[1px] aspect-[4/3] overflow-hidden">
              <img
                src={serviceTrips}
                alt="Architecture trip participants"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <Link
              to="/architecture-trips"
              className="relative border-2 border-ink -m-[1px] aspect-[4/3] bg-paper flex items-center justify-center transition-colors hover:bg-neutral-500/10"
            >
              <CoralBadge>Trips</CoralBadge>
            </Link>
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-6 md:p-10 flex items-center justify-center text-center aspect-[4/3]">
              <p className="max-w-md text-sm md:text-base leading-relaxed">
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
