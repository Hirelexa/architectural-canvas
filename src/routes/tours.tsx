import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import {
  PageTitle,
  SectionHeader,
  CoralBadge,
  LoadingState,
  ErrorState,
} from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { LightboxTrigger } from "@/components/site/Lightbox";
import { useNews, useTours } from "@/hooks/use-api";
import heroArchitecture from "@/assets/hero-architecture.jpg";
import serviceTrips from "@/assets/service-trips.jpg";
import blogJpg from "@/assets/blog.jpg";
import reviewGroup from "@/assets/review-group.jpg";

import tripBarcelona from "@/assets/popular-tours/trip-barcelona.jpg";
import tripBrasilia from "@/assets/popular-tours/trip-brasilia.jpg";
import tripPorto from "@/assets/popular-tours/trip-porto.jpg";
import tripTokyo from "@/assets/popular-tours/trip-tokyo.jpg";
import tripCopenhagen from "@/assets/popular-tours/trip-copenhagen.jpg";
import tripChicago from "@/assets/popular-tours/trip-chicago.jpg";

export const Route = createFileRoute("/tours")({
  head: () => ({
    meta: [
      { title: "Architecture Tours — Guided by Architects · Artchitectours" },
      {
        name: "description",
        content:
          "Guided architecture tours by architects. Tailor Made Tours, Tour Packages, Workshops, and Architecture Talks.",
      },
    ],
  }),
  component: ToursPage,
});

const STATIC_POPULAR_TOURS = [
  {
    id: "barcelona",
    title: "Barcelona 21st Century Urbanism: Spaces for People",
    lines: ["Barcelona", "21st Century Urbanism", "Spaces for People"],
    image: tripBarcelona,
    link: "/destinations",
  },
  {
    id: "brasilia",
    title: "Brasilia Axis and Monumental Modernism",
    lines: ["Brasilia Axis", "and Monumental", "Modernism"],
    image: tripBrasilia,
    link: "/destinations",
  },
  {
    id: "lyon",
    title: "Lyon Confluence Phase 2 - WWF Zero Carbon",
    lines: ["Lyon Confluence", "Phase 2 - WWF", "Zero Carbon"],
    image: tripPorto,
    link: "/destinations",
  },
  {
    id: "tokyo",
    title: "Tokyo Contemporary Architecture",
    lines: ["Tokyo Contemporary", "Architecture"],
    image: tripTokyo,
    link: "/destinations",
  },
  {
    id: "copenhagen",
    title: "Copenhagen Sustainable Urbanism & Housing",
    lines: ["Copenhagen Sustainable", "Urbanism & Housing"],
    image: tripCopenhagen,
    link: "/destinations",
  },
  {
    id: "chicago",
    title: "Chicago Modernism & Highrise Origins",
    lines: ["Chicago Modernism", "& Highrise Origins"],
    image: tripChicago,
    link: "/destinations",
  },
];

function formatTitleLines(city: string, title: string): string[] {
  const parts = title
    .split(/[–:-]/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return parts.slice(0, 3);
  }
  const words = title.split(" ");
  if (words.length <= 3) return [title];
  if (words.length <= 6) {
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
  }
  const chunk = Math.ceil(words.length / 3);
  return [
    words.slice(0, chunk).join(" "),
    words.slice(chunk, chunk * 2).join(" "),
    words.slice(chunk * 2).join(" "),
  ];
}

function ToursPage() {
  const newsQuery = useNews({ limit: 3 });
  const news = newsQuery.data?.data ?? [];

  const toursQuery = useTours({ limit: 100 });
  const apiTours = toursQuery.data?.data ?? [];

  const [popularOffset, setPopularOffset] = useState(0);

  const popularList = useMemo(() => {
    if (apiTours.length > 0) {
      return apiTours.map((t) => ({
        id: t.slug || t.title,
        title: t.title,
        lines: formatTitleLines(t.city, t.title),
        image: t.heroImage || heroArchitecture,
        link: "/tours-display",
      }));
    }
    return STATIC_POPULAR_TOURS;
  }, [apiTours]);

  const visibleTours = useMemo(() => {
    if (popularList.length === 0) return [];
    return Array.from(
      { length: Math.min(4, popularList.length) },
      (_, i) => popularList[(popularOffset + i) % popularList.length],
    );
  }, [popularList, popularOffset]);

  const handleNextPopular = () => {
    if (popularList.length > 0) {
      setPopularOffset((prev) => (prev + 1) % popularList.length);
    }
  };

  return (
    <Layout>
      <PageTitle
        eyebrow="· Tours"
        title="Guided architecture tours in 90+ cities"
        intro="A worldwide catalogue of architect-led routes: contemporary icons, modernist heritage, urbanist walks and design-focused itineraries."
        borderB={false}
        className="!pb-2 md:!pb-3"
      />

      {/* Popular Tours Section matching Client Screenshot */}
      <Reveal as="div">
        <div className="border-b-2 border-ink bg-paper pt-2 pb-4 font-mono">
          <div className="px-6 md:px-12 mb-3">
            <h2 className="font-bold text-sm md:text-base text-ink">Popular tours</h2>
          </div>

          <div className="relative bg-paper overflow-hidden flex flex-row items-stretch">
            {toursQuery.isLoading ? (
              <div className="p-12 w-full flex justify-center">
                <LoadingState label="Loading popular tours…" />
              </div>
            ) : (
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y-2 border-ink">
                {visibleTours.map((t, idx) => (
                  <Link
                    key={t.id + idx}
                    to={t.link}
                    className={`group relative aspect-[4/3] border-ink overflow-hidden bg-ink flex items-center justify-center p-3 ${
                      idx === 0 ? "border-l-0" : "border-t-2 sm:border-t-0 border-l-2"
                    }`}
                  >
                    <img
                      src={t.image}
                      alt={t.title}
                      className="absolute inset-0 h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-100"
                      onError={(e) => {
                        e.currentTarget.src = heroArchitecture;
                      }}
                    />
                    {/* Flat Compact Organic Stacked Pill Badge (#FF6B5A) */}
                    <div className="relative z-10 text-center flex flex-col items-center justify-center max-w-[92%] select-none">
                      {t.lines.map((line, lineIdx) => (
                        <span
                          key={lineIdx}
                          className={`bg-[#FF6B5A] text-white text-xs md:text-sm font-bold leading-[1.3] px-[14px] md:px-[16px] py-[6px] rounded-[16px] inline-block w-fit mx-auto ${
                            lineIdx > 0 ? "-mt-[5px]" : ""
                          }`}
                        >
                          {line}
                        </span>
                      ))}
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Dedicated Right Action Cell for Arrow (No Top/Bottom Border Lines) */}
            <div className="shrink-0 w-10 md:w-14 bg-paper flex items-center justify-center border-l-2 border-ink">
              <button
                suppressHydrationWarning
                onClick={handleNextPopular}
                className="text-ink hover:text-coral transition-colors text-xl md:text-2xl font-bold font-mono cursor-pointer p-2"
                aria-label="Next popular tours"
              >
                →
              </button>
            </div>
          </div>

          <div className="px-6 md:px-12 mt-4 flex items-center justify-between text-xs md:text-sm font-bold uppercase tracking-wider">
            <Link
              to="/destinations"
              className="hover:text-coral transition-colors flex items-center gap-1"
            >
              ← View all destinations
            </Link>
            <Link
              to="/tours-display"
              className="hover:text-coral transition-colors flex items-center gap-1"
            >
              View all tours →
            </Link>
          </div>
        </div>
      </Reveal>

      {/* Main 4-Column Bento Grid matching Client Screenshot exactly */}
      <Reveal as="div">
        <div className="border-b-2 border-ink grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 bg-paper text-ink font-mono text-xs leading-relaxed">
          {/* COLUMN 1: Tailor Made Tours (Grey Container) */}
          <div className="border-b-2 lg:border-b-0 border-r-0 md:border-r-2 border-ink bg-[#383838] text-white flex flex-col justify-between">
            {/* Top: Image + Badge */}
            <div className="p-3 pb-0 flex flex-col items-center justify-center">
              <Link
                to="/tailor-made-tours"
                className="relative w-full aspect-[4/3] overflow-hidden group"
              >
                <img
                  src={reviewGroup}
                  alt="Tailor Made Tours"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
              <div className="-mt-3.5 z-10">
                <Link
                  to="/tailor-made-tours"
                  className="bg-[#FF5A50] text-white text-[11px] md:text-xs font-bold tracking-wider uppercase px-4 py-1.5 rounded-2xl border border-ink shadow-sm inline-block transition-transform duration-200 hover:scale-105 hover:brightness-95 active:scale-95 cursor-pointer"
                >
                  TAILOR MADE TOURS
                </Link>
              </div>
            </div>
            {/* Bottom: Text & CTA Button */}
            <div className="p-5 pt-4 flex-1 flex flex-col justify-between items-center text-center gap-6">
              <p className="text-[12px] leading-relaxed">
                Every project, group, and journey is unique. Share your interests, objectives, or
                the purpose of your visit, and we'll create a bespoke architecture or design tour
                with one of our expert local architects. Each itinerary is tailored to your goals,
                helping you make the most of your time.
              </p>
              <div className="pt-2 pb-1">
                <Link
                  to="/contact"
                  className="inline-block bg-[#FF5A50] text-white text-[11px] md:text-[12px] font-bold tracking-wide px-3.5 py-2 rounded-2xl border border-white shadow transition-transform duration-200 hover:scale-105 hover:brightness-95 active:scale-95 text-center leading-snug"
                >
                  Contact us and request
                  <br />
                  your tailor made tour!
                </Link>
              </div>
            </div>
          </div>

          {/* COLUMN 2: Standard Intro & Tour Packages (White Container) */}
          <div className="border-b-2 lg:border-b-0 border-r-0 lg:border-r-2 border-ink bg-paper text-ink flex flex-col justify-between">
            {/* Top: Text + Link */}
            <div className="p-5 flex-1 flex flex-col justify-between items-center text-center">
              <p className="text-[12px] leading-relaxed">
                Our standard architecture tours feature carefully designed itineraries with fixed
                routes and durations, offering an ideal introduction to each destination's
                architectural highlights. Led by expert local architects, tours typically last 4 or
                8 hours, with the option to combine itineraries into multi-day programmes.
              </p>
              <div className="mt-6">
                <Link
                  to="/destinations"
                  className="underline font-bold text-[12px] uppercase tracking-wider hover:text-coral transition-colors"
                >
                  View all destinations
                </Link>
              </div>
            </div>
            {/* Bottom: Badge + Image */}
            <div className="p-3 pt-0 flex flex-col items-center justify-center">
              <div className="mb-[-14px] z-10">
                <Link
                  to="/tour-packages"
                  className="bg-[#FF5A50] text-white text-[11px] md:text-xs font-bold tracking-wider uppercase px-4 py-1.5 rounded-2xl border border-ink shadow-sm inline-block transition-transform duration-200 hover:scale-105 hover:brightness-95 active:scale-95 cursor-pointer"
                >
                  TOUR PACKAGES
                </Link>
              </div>
              <Link
                to="/tour-packages"
                className="relative w-full aspect-[4/3] overflow-hidden group"
              >
                <img
                  src={heroArchitecture}
                  alt="Tour Packages"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
            </div>
          </div>

          {/* COLUMN 3: Workshops (Grey Container) */}
          <div className="border-b-2 lg:border-b-0 border-r-0 md:border-r-2 border-ink bg-[#383838] text-white flex flex-col justify-between">
            {/* Top: Image + Badge */}
            <div className="p-3 pb-0 flex flex-col items-center justify-center">
              <Link
                to="/architecture-workshops"
                className="relative w-full aspect-[4/3] overflow-hidden group"
              >
                <img
                  src={serviceTrips}
                  alt="Workshops"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
              <div className="-mt-3.5 z-10">
                <Link
                  to="/architecture-workshops"
                  className="bg-[#FF5A50] text-white text-[11px] md:text-xs font-bold tracking-wider uppercase px-4 py-1.5 rounded-2xl border border-ink shadow-sm inline-block transition-transform duration-200 hover:scale-105 hover:brightness-95 active:scale-95 cursor-pointer"
                >
                  WORKSHOPS
                </Link>
              </div>
            </div>
            {/* Bottom: Text */}
            <div className="p-5 pt-4 flex-1 flex flex-col justify-between items-center text-center">
              <p className="text-[12px] leading-relaxed">
                Our architecture workshops are designed for students, professionals, and anyone
                interested in architecture and design. Combining hands-on activities with expert
                guidance, they explore the principles of architecture while encouraging creativity,
                critical thinking, and a deeper understanding of the buildings, spaces, and cities
                participants visit.
              </p>
            </div>
          </div>

          {/* COLUMN 4: Architecture Talks (White Container) */}
          <div className="flex flex-col justify-between bg-paper text-ink">
            {/* Top: Text */}
            <div className="p-5 flex-1 flex flex-col justify-center items-center text-center">
              <p className="text-[12px] leading-relaxed">
                Enhance your architecture, urbanism, or design trip with an exclusive talk by a
                local architect, designer, or industry expert. Tailored to your group's interests
                and held in unique venues, these sessions offer valuable insights that enrich your
                experience. Simultaneous interpretation and translation can also be arranged when
                required.
              </p>
            </div>
            {/* Bottom: Badge + Image */}
            <div className="p-3 pt-0 flex flex-col items-center justify-center">
              <div className="mb-[-14px] z-10">
                <Link
                  to="/architecture-talks"
                  className="bg-[#FF5A50] text-white text-[11px] md:text-xs font-bold tracking-wider uppercase px-4 py-1.5 rounded-2xl border border-ink shadow-sm inline-block transition-transform duration-200 hover:scale-105 hover:brightness-95 active:scale-95 cursor-pointer"
                >
                  ARCHITECTURE TALKS
                </Link>
              </div>
              <Link
                to="/architecture-talks"
                className="relative w-full aspect-[4/3] overflow-hidden group"
              >
                <img
                  src={blogJpg}
                  alt="Architecture Talks"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Latest Tour News Section */}
      <SectionHeader title="Latest tour news" />
      {newsQuery.isLoading ? (
        <LoadingState />
      ) : newsQuery.isError ? (
        <ErrorState />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 border-b-2 border-r-2 border-ink">
          {news.map((n, i) => (
            <Reveal key={n.id} delay={(i % 3) * 80} className="h-full">
              <article className="border-t-2 border-l-2 border-ink bg-paper h-full flex flex-col justify-between">
                <div className="relative aspect-[16/10] border-b-2 border-ink overflow-hidden shrink-0">
                  <LightboxTrigger src={n.image} alt={n.title} href={n.url} linkLabel="Read more ↗">
                    <img
                      src={n.image}
                      alt={n.title}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/lightbox:scale-105"
                    />
                  </LightboxTrigger>
                </div>
                <a
                  href={n.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 flex flex-col justify-between p-6 transition-colors hover:bg-neutral-500/10"
                >
                  <div>
                    <h3 className="uppercase font-bold text-base leading-snug">{n.title}</h3>
                    <p className="mt-3 text-sm text-graphite leading-relaxed">{n.body}</p>
                  </div>
                  <p className="mt-6 text-xs uppercase tracking-widest text-graphite">
                    Read more →
                  </p>
                </a>
              </article>
            </Reveal>
          ))}
        </div>
      )}

      <div className="p-8 md:p-12 flex items-center justify-center">
        <Link to="/contact" className="transition-transform hover:scale-105 active:scale-95">
          <CoralBadge>Book your architecture tour</CoralBadge>
        </Link>
      </div>
    </Layout>
  );
}
