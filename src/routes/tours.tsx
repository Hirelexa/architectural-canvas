import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { localizedSeo } from "@/lib/seo-i18n";
import { buildHead } from "@/lib/seo";
import { DEFAULT_LOCALE, languageForLocale } from "@/lib/locale";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Layout } from "@/components/site/Layout";
import { useLanguage } from "@/lib/i18n";
import {
  PageTitle,
  SectionHeader,
  CoralBadge,
  LoadingState,
  ErrorState,
} from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { LightboxTrigger } from "@/components/site/Lightbox";
import {
  blogPostsQueryOptions,
  getCmsSection,
  toursQueryOptions,
  useBlogPosts,
  useCmsPage,
  useTours,
} from "@/hooks/use-api";
import { pickDiverseTours } from "@/lib/tour-selection";
import { resolveBlogImage } from "@/lib/blog-images";
import type { BlogPostOut } from "@/lib/api/types";

import tailorMadeImg from "@/assets/about17.jpeg";
import tourPackagesImg from "@/assets/about18.jpeg";
import workshopsImg from "@/assets/about16.jpeg";
import talksImg from "@/assets/about15.jpeg";

function getSectionImage(cmsImageUrl: string | undefined | null, fallbackImg: string): string {
  if (!cmsImageUrl) return fallbackImg;
  if (
    cmsImageUrl.includes("tailor-made-tours.jpg") ||
    cmsImageUrl.includes("tour-packages.jpg") ||
    cmsImageUrl.includes("workshops.jpg") ||
    cmsImageUrl.includes("architecture-talks.jpg")
  ) {
    return fallbackImg;
  }
  return cmsImageUrl;
}

// Admin-flagged recommendations first; if none are flagged, a diverse sample of
// the catalogue (SEO-02: the strip is server-rendered either way, and the page
// no longer embeds the whole inventory — the catalogue page handles search).
const RECOMMENDED_PARAMS = { recommendedOnly: true, limit: 24 } as const;
const SAMPLE_PARAMS = { limit: 60 } as const;
const BLOG_PARAMS = { limit: 3 } as const;
/** Below this many admin-flagged tours the strip is topped up with a diverse catalogue sample. */
const MIN_STRIP_SIZE = 8;

export const Route = createFileRoute("/tours")({
  loader: async ({ context }) => {
    const { queryClient } = context;
    const language = languageForLocale(context.locale ?? DEFAULT_LOCALE);
    const recommended = await queryClient
      .ensureQueryData(toursQueryOptions(RECOMMENDED_PARAMS, language))
      .catch(() => null);
    await Promise.all([
      (recommended?.data.length ?? 0) < MIN_STRIP_SIZE
        ? queryClient.ensureQueryData(toursQueryOptions(SAMPLE_PARAMS, language)).catch(() => null)
        : Promise.resolve(null),
      queryClient.ensureQueryData(blogPostsQueryOptions(BLOG_PARAMS, language)).catch(() => null),
    ]);
  },
  head: () =>
    buildHead({
      ...localizedSeo("tours", {
        title: "Architecture Tours — Guided by Architects · Artchitectours",
        description:
          "Guided architecture tours by local architects worldwide. Explore Tour Catalogue, Tailor-Made Tours, Architecture Workshops, and Architecture Talks.",
      }),
      rawTitle: true,
      path: "/tours",
    }),
  component: ToursPage,
});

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

function BlogRow({ posts }: { posts: BlogPostOut[] }) {
  const { t } = useLanguage();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <div
      onMouseLeave={() => setHoveredIndex(null)}
      className="flex flex-col md:flex-row border-b-2 border-r-2 border-ink bg-paper w-full overflow-hidden h-[420px] md:h-[460px]"
    >
      {posts.map((p, i) => {
        let flexClass = "flex-1";
        if (hoveredIndex !== null) {
          flexClass = hoveredIndex === i ? "flex-[2]" : "flex-1";
        }
        const slug = p.slug ?? p.url.replace(/^\/blog\//, "");

        return (
          <div
            key={p.id}
            onMouseEnter={() => setHoveredIndex(i)}
            className={`transition-[flex] duration-500 ease-in-out border-t-2 border-l-2 border-ink flex flex-col h-full min-w-0 ${flexClass}`}
          >
            <article className="h-full flex flex-col justify-between">
              {/* Image section taking 70% height */}
              <div className="relative h-[70%] border-b-2 border-ink overflow-hidden shrink-0">
                <LightboxTrigger
                  src={resolveBlogImage(p.image, i)}
                  alt={p.title}
                  caption={p.tag}
                  linkTo="/blog/$slug"
                  linkParams={{ slug }}
                  linkLabel={`${t("blog.read_article", "Read article")} →`}
                >
                  <img
                    src={resolveBlogImage(p.image, i)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/lightbox:scale-105"
                    onError={(e) => {
                      e.currentTarget.src = resolveBlogImage(null, i);
                    }}
                  />
                </LightboxTrigger>
                <div className="pointer-events-none absolute top-3 left-3">
                  <CoralBadge>{p.tag}</CoralBadge>
                </div>
              </div>

              {/* Text section taking 30% height — opens the article on this site (SEO-26) */}
              <Link
                to="/blog/$slug"
                params={{ slug }}
                className="h-[30%] flex flex-col justify-between p-4 transition-colors hover:bg-neutral-500/10"
              >
                <h3 className="uppercase font-bold text-xs md:text-sm leading-snug line-clamp-2">
                  {p.title}
                </h3>
                <p className="mt-2 text-[11px] uppercase tracking-widest text-graphite">
                  {t("blog.read_article", "Read article")} →
                </p>
              </Link>
            </article>
          </div>
        );
      })}
    </div>
  );
}

function ToursPage() {
  const { t } = useLanguage();

  const recommendedQuery = useTours(RECOMMENDED_PARAMS);
  const needsSample =
    !recommendedQuery.isSuccess || recommendedQuery.data.data.length < MIN_STRIP_SIZE;
  const sampleQuery = useTours(SAMPLE_PARAMS, { enabled: needsSample });
  const toursQuery = recommendedQuery;
  const blogQuery = useBlogPosts(BLOG_PARAMS);
  const blogPosts = blogQuery.data?.data ?? [];
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const cmsPageQuery = useCmsPage("tours");
  const heroSection = getCmsSection(cmsPageQuery.data, "hero");
  const tailorMadeSection = getCmsSection(cmsPageQuery.data, "tailor_made");
  const packagesSection = getCmsSection(cmsPageQuery.data, "packages");
  const workshopsSection = getCmsSection(cmsPageQuery.data, "workshops");
  const talksSection = getCmsSection(cmsPageQuery.data, "talks");

  const pageTitle = heroSection?.title || t("tours.page_title");
  const pageIntro = heroSection?.body || t("tours.page_intro");
  const tailorMadeBadge = tailorMadeSection?.title || t("tours.tailor_made_badge");
  const tailorMadeDesc = tailorMadeSection?.body || t("tours.tailor_made_desc");
  const packagesBadge =
    packagesSection?.title && !/package/i.test(packagesSection.title)
      ? packagesSection.title
      : t("tours.packages_badge");
  const packagesDesc = packagesSection?.body || t("tours.packages_desc");
  const workshopsBadge = workshopsSection?.title || t("tours.workshops_badge");
  const workshopsDesc = workshopsSection?.body || t("tours.workshops_desc");
  const talksBadge = talksSection?.title || t("tours.talks_badge");
  const talksDesc = talksSection?.body || t("tours.talks_desc");

  const RECOMMENDED_COUNT = 20;

  // Use administrator selections when marked; otherwise fall back to diverse selection.
  const baseRecommended = useMemo(() => {
    const adminSelected = toursQuery.data?.data ?? [];
    if (adminSelected.length >= MIN_STRIP_SIZE) return adminSelected;
    const selectedSlugs = new Set(adminSelected.map((t) => t.slug));
    const sample = (sampleQuery.data?.data ?? []).filter((t) => !selectedSlugs.has(t.slug));
    return [
      ...adminSelected,
      ...pickDiverseTours(sample, RECOMMENDED_COUNT - adminSelected.length),
    ];
  }, [toursQuery.data, sampleQuery.data]);

  // When a search term is present, match against all tours while prioritizing recommended ones,
  // ensuring the user can find any city without breaking recommended list order when not searching.
  const recommendedSource = useMemo(() => {
    const apiTours = [...(toursQuery.data?.data ?? []), ...(sampleQuery.data?.data ?? [])];
    if (!searchTerm.trim()) {
      return baseRecommended;
    }
    const term = searchTerm.trim().toLowerCase();
    const inRecommended = baseRecommended.filter(
      (t) =>
        t.title.toLowerCase().includes(term) ||
        t.city.toLowerCase().includes(term) ||
        Boolean(t.description && t.description.toLowerCase().includes(term)),
    );
    const inAll = apiTours.filter(
      (t) =>
        t.title.toLowerCase().includes(term) ||
        t.city.toLowerCase().includes(term) ||
        Boolean(t.description && t.description.toLowerCase().includes(term)),
    );
    const seen = new Set<string>();
    const combined: typeof apiTours = [];
    for (const t of [...inRecommended, ...inAll]) {
      const key = t.slug || t.title;
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(t);
      }
    }
    return combined;
  }, [baseRecommended, toursQuery.data, sampleQuery.data, searchTerm]);

  const popularList = useMemo(() => {
    return recommendedSource.map((tour) => ({
      id: tour.slug || tour.title,
      title: tour.title,
      city: tour.city,
      lines: formatTitleLines(tour.city, tour.title),
      image: tour.heroImage || "",
      slug: tour.slug,
      isNew: Boolean(tour.is_new),
      isRecommended: Boolean(tour.is_recommended),
    }));
  }, [recommendedSource]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 10);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = scrollContainerRef.current;
    if (!el) return;
    const onResize = () => updateScrollState();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [popularList, updateScrollState]);

  // Keep scroll position at start when search changes so first results are always accessible
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  }, [searchTerm]);

  const handleScroll = (distance: number) => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: distance, behavior: "smooth" });
    }
  };

  return (
    <Layout breadcrumbs={[{ label: t("nav.tours", "Tours") }]} backFallback="/">
      <div className="relative border-b-2 border-ink bg-paper px-6 md:px-10 pt-10 pb-6 md:pb-3">
        <div className="w-full">
          <p className="uppercase tracking-[0.2em] text-xs text-graphite mb-4">· Tours</p>
          <h1 className="uppercase font-bold tracking-tight text-3xl md:text-5xl lg:text-6xl leading-[1.05] text-ink">
            {pageTitle}
          </h1>
          {pageIntro && (
            <p className="mt-6 text-sm md:text-base text-graphite leading-relaxed text-justify w-full">
              {pageIntro}
            </p>
          )}
        </div>
        <div className="pb-6 flex justify-end mt-4">
          {/* Searches the whole catalogue (server-side) — a plain GET form, usable without JavaScript */}
          <form
            role="search"
            method="get"
            action="/tours-display"
            onSubmit={(e) => {
              e.preventDefault();
              navigate({ to: "/tours-display", search: { q: searchTerm.trim() || undefined } });
            }}
            className="relative w-full max-w-xs md:max-w-sm"
          >
            <label className="sr-only" htmlFor="tours-search">
              {t("tours.search_label", "Search tours")}
            </label>
            <input
              id="tours-search"
              type="search"
              name="q"
              placeholder={t("tours.search_placeholder", "Search by tour name or destination...")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-paper text-ink border-2 border-ink rounded-full px-5 py-2 pr-10 font-mono text-sm focus:outline-none focus:border-coral placeholder:text-ink/60 transition-colors"
            />
            <button
              type="submit"
              aria-label={t("tours.search_label", "Search tours")}
              className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 flex items-center justify-center rounded-full text-ink hover:bg-ink hover:text-paper transition-colors cursor-pointer"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>

      {/* Recommended Tours Section matching Client Requirements */}
      <Reveal as="div">
        <div className="border-b-2 border-ink bg-paper pt-2 pb-4 font-mono">
          <div className="px-6 md:px-10 mb-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="font-bold text-sm md:text-base text-ink">{t("tours.popular")}</h2>
              {popularList.length > 0 && (
                <span className="text-xs text-graphite font-mono">
                  ({popularList.length}{" "}
                  {popularList.length === 1 ? t("tours.tour", "tour") : t("tours.tours", "tours")})
                </span>
              )}
            </div>

            {/* Desktop Horizontal Scroll Controls */}
            {popularList.length > 0 && (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleScroll(-380)}
                  disabled={!canScrollLeft}
                  className="w-8 h-8 rounded-full border-2 border-ink bg-paper flex items-center justify-center text-ink hover:bg-ink hover:text-paper disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm"
                  aria-label="Scroll left"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleScroll(380)}
                  disabled={!canScrollRight}
                  className="w-8 h-8 rounded-full border-2 border-ink bg-paper flex items-center justify-center text-ink hover:bg-ink hover:text-paper disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm"
                  aria-label="Scroll right"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="relative bg-paper flex flex-row items-stretch border-y-2 border-ink group/scroller">
            {/* Mobile / Quick Left Overlay Button */}
            {canScrollLeft && (
              <button
                type="button"
                onClick={() => handleScroll(-320)}
                className="sm:hidden absolute left-2 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-ink/80 text-white flex items-center justify-center shadow-lg backdrop-blur-sm active:scale-95 transition-transform"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {/* Mobile / Quick Right Overlay Button */}
            {canScrollRight && (
              <button
                type="button"
                onClick={() => handleScroll(320)}
                className="sm:hidden absolute right-2 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-ink/80 text-white flex items-center justify-center shadow-lg backdrop-blur-sm active:scale-95 transition-transform"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}

            {toursQuery.isLoading ? (
              <div className="p-12 w-full flex justify-center">
                <LoadingState label="Loading Recommended tours…" />
              </div>
            ) : (
              <div
                ref={scrollContainerRef}
                onScroll={updateScrollState}
                className="flex-1 flex flex-row items-stretch overflow-x-auto scroll-smooth select-none"
                style={{ WebkitOverflowScrolling: "touch" }}
              >
                {popularList.length > 0 ? (
                  popularList.map((tour) => (
                    <Link
                      key={tour.id}
                      to="/tour/$slug"
                      params={{ slug: tour.slug }}
                      className="group relative w-[280px] sm:w-[320px] md:w-[360px] shrink-0 aspect-[4/3] border-r-2 border-ink overflow-hidden bg-ink flex items-center justify-center p-3"
                    >
                      <img
                        src={tour.image}
                        alt={tour.title}
                        className="absolute inset-0 h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-100"
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop";
                        }}
                      />

                      {/* City pill in Top-Left Corner */}
                      {tour.city && (
                        <div className="absolute top-3 left-3 z-20 pointer-events-none">
                          <span className="bg-ink/80 text-paper text-[10px] uppercase tracking-widest px-2 py-1 rounded backdrop-blur-sm border border-paper/20">
                            {tour.city}
                          </span>
                        </div>
                      )}

                      {/* NEW Tag in Top-Right Corner */}
                      {tour.isNew && (
                        <div className="absolute top-3 right-3 z-20 pointer-events-none">
                          <span className="bg-coral text-coral-foreground text-[10px] md:text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md shadow-md border border-white/30 backdrop-blur-sm">
                            {t("badge.new", "NEW")}
                          </span>
                        </div>
                      )}

                      {/* Flat Compact Organic Stacked Pill Badge (#FF6B5A) */}
                      <div className="relative z-10 text-center flex flex-col items-center justify-center max-w-[92%] select-none">
                        {tour.lines.map((line, lineIdx) => (
                          <span
                            key={lineIdx}
                            className={`bg-coral text-coral-foreground text-xs md:text-sm font-bold leading-[1.3] px-[14px] md:px-[16px] py-[6px] rounded-[16px] inline-block w-fit mx-auto shadow-md ${
                              lineIdx > 0 ? "-mt-[5px]" : ""
                            }`}
                          >
                            {line}
                          </span>
                        ))}
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="w-full py-12 text-center text-graphite/65 uppercase tracking-wider font-mono text-xs">
                    {t("tours.no_recommended_found", "No Recommended tours found")}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="px-6 md:px-10 mt-4 flex items-center justify-between text-xs md:text-sm font-bold uppercase tracking-wider">
            <Link
              to="/destinations"
              className="hover:text-coral transition-colors flex items-center gap-1"
            >
              ← {t("tours.view_all_destinations", "View all destinations")}
            </Link>
            <Link
              to="/tours-display"
              className="hover:text-coral transition-colors flex items-center gap-1"
            >
              {t("tours.view_all_tours", "View all tours")} →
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
                  src={getSectionImage(tailorMadeSection?.image_url, tailorMadeImg)}
                  alt="Tailor Made Tours"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
              <div className="-mt-3.5 z-10">
                <Link
                  to="/tailor-made-tours"
                  className="bg-coral text-coral-foreground text-[11px] md:text-xs font-bold tracking-wider uppercase px-4 py-1.5 rounded-2xl border border-ink shadow-sm inline-block transition-transform duration-200 hover:scale-105 hover:brightness-95 active:scale-95 cursor-pointer"
                >
                  {tailorMadeBadge}
                </Link>
              </div>
            </div>
            {/* Bottom: Text & CTA Button */}
            <div className="p-5 pt-4 flex-1 flex flex-col justify-between items-center text-center gap-6">
              <p className="text-[12px] leading-relaxed">{tailorMadeDesc}</p>
              <div className="pt-2 pb-1">
                <Link
                  to="/contact"
                  className="inline-block bg-coral text-coral-foreground text-[11px] md:text-[12px] font-bold tracking-wide px-3.5 py-2 rounded-2xl border border-white shadow transition-transform duration-200 hover:scale-105 hover:brightness-95 active:scale-95 text-center leading-snug"
                >
                  {t("tours.tailor_cta_btn", "Contact us and request your tailor made tour!")}
                </Link>
              </div>
            </div>
          </div>

          {/* COLUMN 2: Standard Intro & Tour Catalogue (White Container) */}
          <div className="border-b-2 lg:border-b-0 border-r-0 lg:border-r-2 border-ink bg-paper text-ink flex flex-col justify-between">
            {/* Top: Text + Link */}
            <div className="p-5 flex-1 flex flex-col justify-between items-center text-center">
              <p className="text-[12px] leading-relaxed">{packagesDesc}</p>
              <div className="mt-6">
                <Link
                  to="/destinations"
                  className="underline font-bold text-[12px] uppercase tracking-wider hover:text-coral transition-colors"
                >
                  {t("tours.view_all_destinations", "View all destinations")}
                </Link>
              </div>
            </div>
            {/* Bottom: Badge + Image */}
            <div className="p-3 pt-0 flex flex-col items-center justify-center">
              <div className="mb-[-14px] z-10">
                <Link
                  to="/tours-display"
                  className="bg-coral text-coral-foreground text-[11px] md:text-xs font-bold tracking-wider uppercase px-4 py-1.5 rounded-2xl border border-ink shadow-sm inline-block transition-transform duration-200 hover:scale-105 hover:brightness-95 active:scale-95 cursor-pointer"
                >
                  {packagesBadge}
                </Link>
              </div>
              <Link
                to="/tours-display"
                className="relative w-full aspect-[4/3] overflow-hidden group"
              >
                <img
                  src={getSectionImage(packagesSection?.image_url, tourPackagesImg)}
                  alt="Tour Catalogue"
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
                  src={getSectionImage(workshopsSection?.image_url, workshopsImg)}
                  alt="Workshops"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
              <div className="-mt-3.5 z-10">
                <Link
                  to="/architecture-workshops"
                  className="bg-coral text-coral-foreground text-[11px] md:text-xs font-bold tracking-wider uppercase px-4 py-1.5 rounded-2xl border border-ink shadow-sm inline-block transition-transform duration-200 hover:scale-105 hover:brightness-95 active:scale-95 cursor-pointer"
                >
                  {workshopsBadge}
                </Link>
              </div>
            </div>
            {/* Bottom: Text */}
            <div className="p-5 pt-4 flex-1 flex flex-col justify-between items-center text-center">
              <p className="text-[12px] leading-relaxed">{workshopsDesc}</p>
            </div>
          </div>

          {/* COLUMN 4: Architecture Talks (White Container) */}
          <div className="flex flex-col justify-between bg-paper text-ink">
            {/* Top: Text */}
            <div className="p-5 flex-1 flex flex-col justify-center items-center text-center">
              <p className="text-[12px] leading-relaxed">{talksDesc}</p>
            </div>
            {/* Bottom: Badge + Image */}
            <div className="p-3 pt-0 flex flex-col items-center justify-center">
              <div className="mb-[-14px] z-10">
                <Link
                  to="/architecture-talks"
                  className="bg-coral text-coral-foreground text-[11px] md:text-xs font-bold tracking-wider uppercase px-4 py-1.5 rounded-2xl border border-ink shadow-sm inline-block transition-transform duration-200 hover:scale-105 hover:brightness-95 active:scale-95 cursor-pointer"
                >
                  {talksBadge}
                </Link>
              </div>
              <Link
                to="/architecture-talks"
                className="relative w-full aspect-[4/3] overflow-hidden group"
              >
                <img
                  src={getSectionImage(talksSection?.image_url, talksImg)}
                  alt="Architecture Talks"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Recommended Blog Posts Section */}
      <Reveal as="div">
        <div className="border-b-2 border-ink bg-paper pt-2 pb-4 font-mono">
          <div className="px-6 md:px-10 mb-3">
            <h2 className="font-bold text-sm md:text-base text-ink">
              {t("tours.recommended_blog_posts", "Recommended Blog Posts")}
            </h2>
          </div>

          {blogQuery.isLoading ? (
            <div className="p-12 w-full flex justify-center bg-paper border-t-2 border-ink">
              <LoadingState label="Loading blog posts…" />
            </div>
          ) : blogQuery.isError ? (
            <div className="p-12 w-full flex justify-center bg-paper border-t-2 border-ink">
              <ErrorState label="Unable to load blog posts" />
            </div>
          ) : (
            <div className="flex flex-col">
              <BlogRow posts={blogPosts} />

              <div className="px-6 md:px-10 mt-4 flex items-center justify-end text-xs md:text-sm font-bold uppercase tracking-wider">
                <Link
                  to="/blog"
                  className="hover:text-coral transition-colors flex items-center gap-1"
                >
                  {t("tours.view_all_blog_posts", "View all blog posts")} →
                </Link>
              </div>
            </div>
          )}
        </div>
      </Reveal>

      <div className="p-8 md:p-12 flex items-center justify-center">
        <Link to="/contact" className="transition-transform hover:scale-105 active:scale-95">
          <CoralBadge>
            {t("tours.book_your_architecture_tour", "Plan my architecture tour")}
          </CoralBadge>
        </Link>
      </div>
    </Layout>
  );
}
