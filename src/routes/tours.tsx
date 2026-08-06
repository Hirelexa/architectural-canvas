import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { X, Search } from "lucide-react";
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
import { useNews, useTours, useBlogPosts } from "@/hooks/use-api";
import heroArchitecture from "@/assets/hero-architecture.jpg";
import serviceTrips from "@/assets/service-trips.jpg";
import blogJpg from "@/assets/blog.jpg";
import reviewGroup from "@/assets/review-group.jpg";
import type { NewsArticleOut } from "@/lib/api/types";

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

function BlogRow({ posts }: { posts: any[] }) {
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
                  src={p.image}
                  alt={p.title}
                  caption={p.tag}
                  href={p.url}
                  linkLabel={`${t("blog.read_article")} ↗`}
                >
                  <img
                    src={p.image}
                    alt={p.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/lightbox:scale-105"
                  />
                </LightboxTrigger>
                <div className="pointer-events-none absolute top-3 left-3">
                  <CoralBadge>{p.tag}</CoralBadge>
                </div>
              </div>

              {/* Text section taking 30% height */}
              <a
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="h-[30%] flex flex-col justify-between p-4 transition-colors hover:bg-neutral-500/10"
              >
                <h2 className="uppercase font-bold text-xs md:text-sm leading-snug line-clamp-2">
                  {p.title}
                </h2>
                <p className="mt-2 text-[11px] uppercase tracking-widest text-graphite">
                  {t("blog.read_article")} →
                </p>
              </a>
            </article>
          </div>
        );
      })}
    </div>
  );
}

function ToursPage() {
  const { t } = useLanguage();
  const newsQuery = useNews({ limit: 3 });
  const news = newsQuery.data?.data ?? [];
  const [selectedNews, setSelectedNews] = useState<NewsArticleOut | null>(null);

  const toursQuery = useTours({ limit: 100 });
  const blogQuery = useBlogPosts({ limit: 3 });
  const blogPosts = blogQuery.data?.data ?? [];
  const [searchTerm, setSearchTerm] = useState("");

  const popularList = useMemo(() => {
    const apiTours = toursQuery.data?.data ?? [];
    const filtered = apiTours.filter((t) => {
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      return (
        t.title.toLowerCase().includes(term) ||
        t.city.toLowerCase().includes(term) ||
        ((t as any).description && String((t as any).description).toLowerCase().includes(term))
      );
    });
    return filtered.map((t) => ({
      id: t.slug || t.title,
      title: t.title,
      lines: formatTitleLines(t.city, t.title),
      image: t.heroImage || heroArchitecture,
      slug: t.slug,
    }));
  }, [toursQuery.data, searchTerm]);

  return (
    <Layout>
      <div className="relative border-b-2 border-ink bg-paper">
        <PageTitle
          eyebrow="· Tours"
          title={t("tours.page_title")}
          intro={t("tours.page_intro")}
          borderB={false}
          className="!pb-2 md:!pb-3"
        />
        <div className="px-6 md:px-12 pb-6 flex justify-end">
          <div className="relative w-full max-w-xs md:max-w-sm">
            <input
              type="text"
              placeholder="Search a tour"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-paper text-ink border-2 border-ink rounded-full px-5 py-2 pr-10 font-mono text-sm focus:outline-none focus:ring-0 placeholder:text-ink/40"
            />
            <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink" />
          </div>
        </div>
      </div>

      {/* Recommended Tours Section matching Client Screenshot */}
      <Reveal as="div">
        <div className="border-b-2 border-ink bg-paper pt-2 pb-4 font-mono">
          <div className="px-6 md:px-12 mb-3">
            <h2 className="font-bold text-sm md:text-base text-ink">{t("tours.popular")}</h2>
          </div>

          <div className="relative bg-paper overflow-hidden flex flex-row items-stretch border-y-2 border-ink">
            {toursQuery.isLoading ? (
              <div className="p-12 w-full flex justify-center">
                <LoadingState label="Loading Recommended tours…" />
              </div>
            ) : (
              <div
                className={`flex-1 flex flex-row items-stretch ${popularList.length >= 4 ? "overflow-hidden" : "overflow-x-auto"}`}
              >
                {popularList.length > 0 ? (
                  <div
                    className={`flex flex-row items-stretch gap-0 ${popularList.length >= 4 ? "marquee-track hover:[animation-play-state:paused]" : ""}`}
                    style={
                      popularList.length >= 4
                        ? { animationDuration: `${popularList.length * 15}s` }
                        : undefined
                    }
                  >
                    {(popularList.length >= 4 ? popularList.concat(popularList) : popularList).map(
                      (t, idx) => (
                        <Link
                          key={t.id + "-" + idx}
                          to="/tour/$slug"
                          params={{ slug: t.slug }}
                          className="group relative w-[280px] md:w-[360px] shrink-0 aspect-[4/3] border-r-2 border-ink overflow-hidden bg-ink flex items-center justify-center p-3"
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
                      ),
                    )}
                  </div>
                ) : (
                  <div className="w-full py-12 text-center text-graphite/65 uppercase tracking-wider font-mono text-xs">
                    No Recommended tours found
                  </div>
                )}
              </div>
            )}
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

      {/* Recommended Blog Posts Section */}
      <Reveal as="div">
        <div className="border-b-2 border-ink bg-paper pt-2 pb-4 font-mono">
          <div className="px-6 md:px-12 mb-3">
            <h2 className="font-bold text-sm md:text-base text-ink">Recommended Blog Posts</h2>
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

              <div className="px-6 md:px-12 mt-4 flex items-center justify-end text-xs md:text-sm font-bold uppercase tracking-wider">
                <Link
                  to="/blog"
                  className="hover:text-coral transition-colors flex items-center gap-1"
                >
                  View all blog posts →
                </Link>
              </div>
            </div>
          )}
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
                  {t("tours.tailor_made_badge")}
                </Link>
              </div>
            </div>
            {/* Bottom: Text & CTA Button */}
            <div className="p-5 pt-4 flex-1 flex flex-col justify-between items-center text-center gap-6">
              <p className="text-[12px] leading-relaxed">{t("tours.tailor_made_desc")}</p>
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
              <p className="text-[12px] leading-relaxed">{t("tours.packages_desc")}</p>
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
                  {t("tours.packages_badge")}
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
                  {t("tours.workshops_badge")}
                </Link>
              </div>
            </div>
            {/* Bottom: Text */}
            <div className="p-5 pt-4 flex-1 flex flex-col justify-between items-center text-center">
              <p className="text-[12px] leading-relaxed">{t("tours.workshops_desc")}</p>
            </div>
          </div>

          {/* COLUMN 4: Architecture Talks (White Container) */}
          <div className="flex flex-col justify-between bg-paper text-ink">
            {/* Top: Text */}
            <div className="p-5 flex-1 flex flex-col justify-center items-center text-center">
              <p className="text-[12px] leading-relaxed">{t("tours.talks_desc")}</p>
            </div>
            {/* Bottom: Badge + Image */}
            <div className="p-3 pt-0 flex flex-col items-center justify-center">
              <div className="mb-[-14px] z-10">
                <Link
                  to="/architecture-talks"
                  className="bg-[#FF5A50] text-white text-[11px] md:text-xs font-bold tracking-wider uppercase px-4 py-1.5 rounded-2xl border border-ink shadow-sm inline-block transition-transform duration-200 hover:scale-105 hover:brightness-95 active:scale-95 cursor-pointer"
                >
                  {t("tours.talks_badge")}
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
      <SectionHeader title={t("tours.latest_news")} />
      {newsQuery.isLoading ? (
        <LoadingState />
      ) : newsQuery.isError ? (
        <ErrorState />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 border-b-2 border-r-2 border-ink">
          {news.map((n, i) => (
            <Reveal key={n.id} delay={(i % 3) * 80} className="h-full">
              <article
                className="border-t-2 border-l-2 border-ink bg-paper h-full flex flex-col justify-between cursor-pointer group/news"
                onClick={() => setSelectedNews(n)}
              >
                <div className="relative aspect-[16/10] border-b-2 border-ink overflow-hidden shrink-0">
                  <img
                    src={n.image}
                    alt={n.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/news:scale-105"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between p-6 transition-colors hover:bg-neutral-500/10">
                  <div>
                    <h3 className="uppercase font-bold text-base leading-snug">{n.title}</h3>
                    <p className="mt-3 text-sm text-graphite leading-relaxed line-clamp-5">
                      {n.body}
                    </p>
                  </div>
                  <p className="mt-6 text-xs uppercase tracking-widest text-graphite group-hover/news:text-coral transition-colors">
                    Read more →
                  </p>
                </div>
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

      {selectedNews && (
        <>
          {/* Overlay */}
          <div
            onClick={() => setSelectedNews(null)}
            className="fixed inset-0 bg-ink/75 backdrop-blur-sm z-50 transition-opacity"
          />
          {/* Centered Modal */}
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-3xl max-h-[85vh] overflow-y-auto bg-paper border-2 border-ink z-50 p-6 md:p-10 flex flex-col shadow-2xl animate-in fade-in zoom-in duration-300 text-ink event-category-modal">
            <style
              dangerouslySetInnerHTML={{
                __html: `
              .event-category-modal::-webkit-scrollbar {
                display: none;
              }
              .event-category-modal {
                -ms-overflow-style: none;
                scrollbar-width: none;
              }
            `,
              }}
            />
            <button
              onClick={() => setSelectedNews(null)}
              className="absolute top-4 right-4 text-ink hover:text-coral transition-colors"
              aria-label="Close dialog"
            >
              <X className="h-6 w-6" />
            </button>

            <div className="border-b-2 border-ink pb-4">
              <CoralBadge>LATEST NEWS</CoralBadge>
              <h2 className="mt-3 uppercase font-bold text-2xl md:text-3xl tracking-tight">
                {selectedNews.title}
              </h2>
            </div>

            <div className="mt-6 text-sm md:text-base leading-relaxed text-graphite whitespace-pre-wrap">
              {selectedNews.body}
            </div>

            {selectedNews.image && (
              <div className="mt-8">
                <h3 className="font-mono text-xs uppercase tracking-wider text-ink/40 border-b border-ink/10 pb-2 mb-4">
                  Reference Image
                </h3>
                <div className="max-w-md border-2 border-ink bg-neutral-100 overflow-hidden aspect-[16/10]">
                  <img
                    src={selectedNews.image}
                    alt={selectedNews.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            )}

            <div className="mt-8 flex justify-end gap-3 border-t border-ink/10 pt-6">
              <button
                onClick={() => setSelectedNews(null)}
                className="border-2 border-ink text-ink font-bold uppercase text-xs px-4 py-2 hover:bg-ink hover:text-paper transition-colors"
              >
                Close
              </button>
              {selectedNews.url && (
                <a
                  href={selectedNews.url}
                  target="_blank"
                  rel="noreferrer"
                  className="border-2 border-ink bg-coral text-white font-bold uppercase text-xs px-4 py-2 hover:brightness-95 hover:scale-[1.02] transition-all flex items-center justify-center"
                >
                  View Original Source ↗
                </a>
              )}
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}
