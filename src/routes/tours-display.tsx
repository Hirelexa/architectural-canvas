import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Layout } from "@/components/site/Layout";
import { PageTitle, LoadingState, ErrorState } from "@/components/site/ui";
import { TourCard } from "@/components/site/TourCard";
import { Reveal } from "@/components/site/Reveal";
import { useTours, useCmsPage, getCmsSection } from "@/hooks/use-api";
import { useLanguage } from "@/lib/i18n";

const TOURS_DISPLAY_URL = "https://architectural-canvas-three.vercel.app/tours-display";

type ToursDisplaySearch = { city?: string };

export const Route = createFileRoute("/tours-display")({
  validateSearch: (search: Record<string, unknown>): ToursDisplaySearch => ({
    city: typeof search.city === "string" ? search.city : undefined,
  }),
  head: () => ({
    meta: [
      { title: "All Architecture Tours — Catalogue · Artchitectours" },
      {
        name: "description",
        content:
          "Browse our complete catalogue of architect-led guided architecture tours across cities worldwide, filterable by destination and keyword.",
      },
      { property: "og:url", content: TOURS_DISPLAY_URL },
    ],
    links: [{ rel: "canonical", href: TOURS_DISPLAY_URL }],
  }),
  component: ToursDisplayPage,
});

function ToursDisplayPage() {
  const { t } = useLanguage();
  const cmsPageQuery = useCmsPage("tours-display");
  const heroSection = getCmsSection(cmsPageQuery.data, "hero");
  const { city: cityFromSearch } = Route.useSearch();
  const [q, setQ] = useState("");
  const [city, setCity] = useState(cityFromSearch ?? "");
  const [lockFilter, setLockFilter] = useState<"all" | "unlocked" | "locked">("all");

  const toursQuery = useTours({ limit: 1000 });
  const tours = useMemo(() => toursQuery.data?.data ?? [], [toursQuery.data]);

  const cities = useMemo(
    () => Array.from(new Set(tours.map((t) => t.city).filter(Boolean))).sort(),
    [tours],
  );

  // If a matching city arrives after the tours have loaded (e.g. deep link
  // from a destination page), sync it in once so the filter select reflects it.
  useEffect(() => {
    if (cityFromSearch && cities.includes(cityFromSearch)) {
      setCity(cityFromSearch);
    }
  }, [cityFromSearch, cities]);

  const filtered = useMemo(() => {
    return tours
      .filter((t) => {
        const matchQ =
          t.title.toLowerCase().includes(q.toLowerCase()) ||
          t.city.toLowerCase().includes(q.toLowerCase());
        const matchCity = !city || t.city === city;
        const isBookable = t.is_bookable !== false;
        const matchLock =
          lockFilter === "all"
            ? true
            : lockFilter === "unlocked"
            ? isBookable
            : !isBookable;
        return matchQ && matchCity && matchLock;
      })
      .sort((a, b) => {
        // Prioritize featured/recommended tours first
        const aFeat = a.is_featured || a.is_recommended ? 1 : 0;
        const bFeat = b.is_featured || b.is_recommended ? 1 : 0;
        if (aFeat !== bFeat) return bFeat - aFeat;
        return 0;
      });
  }, [tours, q, city, lockFilter]);

  return (
    <Layout
      breadcrumbs={[
        { label: t("nav.tours", "Tours"), to: "/tours" },
        {
          label: city
            ? `${t("tours.packages_badge", "Tour Catalogue")} (${city})`
            : t("tours.packages_badge", "Tour Catalogue"),
        },
      ]}
      backFallback="/tours"
    >
      <PageTitle
        eyebrow={heroSection?.subtitle || t("tours.catalogue_eyebrow", "Catalogue")}
        title={heroSection?.title || t("tours.all_architecture_tours", "All Architecture Tours")}
        intro={heroSection?.body || t("tours.all_tours_intro", "Browse our full catalogue of architect-led guided tours across cities worldwide.")}
      />

      {/* Lock Filter Tabs (Separating Locked vs Unlocked Tours) */}
      <div className="border-b-2 border-ink px-6 md:px-12 py-3 flex gap-2 overflow-x-auto bg-paper font-mono text-xs font-bold uppercase tracking-wider">
        <button
          type="button"
          onClick={() => setLockFilter("all")}
          className={`px-4 py-2 border-2 border-ink transition-colors cursor-pointer ${
            lockFilter === "all" ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-ink/10"
          }`}
        >
          {t("tours.filter_all", "All Tours")} ({tours.length})
        </button>
        <button
          type="button"
          onClick={() => setLockFilter("unlocked")}
          className={`px-4 py-2 border-2 border-ink transition-colors cursor-pointer flex items-center gap-1.5 ${
            lockFilter === "unlocked" ? "bg-[#10B981] text-white border-[#10B981]" : "bg-paper text-ink hover:bg-[#10B981]/10"
          }`}
        >
          {t("tours.filter_unlocked", "Unlocked · Online Booking")} ({tours.filter((t) => t.is_bookable !== false).length})
        </button>
        <button
          type="button"
          onClick={() => setLockFilter("locked")}
          className={`px-4 py-2 border-2 border-ink transition-colors cursor-pointer flex items-center gap-1.5 ${
            lockFilter === "locked" ? "bg-[#FF5A50] text-white border-[#FF5A50]" : "bg-paper text-ink hover:bg-[#FF5A50]/10"
          }`}
        >
          {t("tours.filter_locked", "Locked · On Request")} ({tours.filter((t) => t.is_bookable === false).length})
        </button>
      </div>

      {/* Filter Bar */}
      <div className="border-b-2 border-ink px-6 md:px-12 py-5 flex flex-col md:flex-row gap-3 md:items-center font-mono">
        <input
          suppressHydrationWarning
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("tours.search_placeholder", "SEARCH TOUR OR CITY...")}
          className="flex-1 border-2 border-ink bg-paper px-4 py-3 uppercase tracking-wider text-sm font-bold placeholder:text-graphite focus:outline-none transition-colors focus:border-coral"
        />
        <select
          suppressHydrationWarning
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="border-2 border-ink bg-paper px-4 py-3 uppercase tracking-wider text-sm font-bold transition-colors focus:border-coral focus:outline-none cursor-pointer"
        >
          <option value="">{t("tours.all_cities", "ALL CITIES")}</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {(q || city || lockFilter !== "all") && (
          <button
            suppressHydrationWarning
            type="button"
            onClick={() => {
              setQ("");
              setCity("");
              setLockFilter("all");
            }}
            className="border-2 border-ink px-4 py-3 uppercase tracking-wider text-sm font-bold transition-all hover:bg-ink hover:text-paper active:scale-95 cursor-pointer"
          >
            {t("common.clear_search", "Clear ×")}
          </button>
        )}
      </div>

      {toursQuery.isLoading ? (
        <LoadingState label={t("tours.loading_recommended", "Loading tours catalogue…")} />
      ) : toursQuery.isError ? (
        <ErrorState label="Unable to load tours catalogue. Please try again later." />
      ) : (
        <>
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 border-b-2 border-r-2 border-ink bg-paper">
              {filtered.map((tour, i) => (
                <Reveal key={tour.slug} delay={(i % 6) * 60}>
                  <TourCard tour={tour} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="px-6 md:px-12 py-20 text-center font-mono">
              <p className="text-lg font-bold uppercase tracking-wider">
                {t("tours.no_tours_match", "No tours match your search")}
              </p>
              <p className="mt-2 text-sm text-graphite">
                {t("tours.try_different_search", "Try a different search term or clear the city filter.")}
              </p>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
