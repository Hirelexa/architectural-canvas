import { createFileRoute } from "@tanstack/react-router";
import { localizedSeo } from "@/lib/seo-i18n";
import { buildHead } from "@/lib/seo";
import { DEFAULT_LOCALE, languageForLocale } from "@/lib/locale";
import { useMemo, useState } from "react";
import { Layout } from "@/components/site/Layout";
import { PageTitle, LoadingState, ErrorState } from "@/components/site/ui";
import { DestinationCard } from "@/components/site/DestinationCard";
import { Reveal } from "@/components/site/Reveal";
import {
  useDestinationRegions,
  useDestinations,
  destinationsQueryOptions,
  useCmsPage,
  getCmsSection,
} from "@/hooks/use-api";
import { useLanguage } from "../lib/i18n";
import { isToursDestination } from "@/lib/destinations/slug";
import { normalizeText, queryMatchesCity } from "@/lib/search/cities";

const DESTINATIONS_QUERY_PARAMS = { limit: 500, destination_type: "tours" } as const;

export const Route = createFileRoute("/destinations")({
  // ?country= comes from the city page breadcrumb (Country → City → Tour, §8.3).
  validateSearch: (search: Record<string, unknown>): { country?: string; q?: string } => ({
    country: typeof search.country === "string" && search.country ? search.country : undefined,
    q: typeof search.q === "string" && search.q ? search.q : undefined,
  }),
  // Prefetches into the query cache so the destination grid is present in the raw
  // server-rendered HTML instead of only appearing after client-side hydration.
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(
      destinationsQueryOptions(
        DESTINATIONS_QUERY_PARAMS,
        languageForLocale(context.locale ?? DEFAULT_LOCALE),
      ),
    ),
  head: () =>
    buildHead({
      ...localizedSeo("destinations", {
        title: "Destinations — Architecture Tours in Cities · Artchitectours",
        description:
          "Explore architecture destinations across Europe, Asia, the Americas and beyond. Guided tours by local architects in top design cities worldwide.",
      }),
      rawTitle: true,
      path: "/destinations",
    }),
  component: DestinationsPage,
});

// Matches the region grouping used on artchitectours.com/architecture-tourism/
const REGION_ORDER = [
  "Europe",
  "Asia",
  "Middle East",
  "Africa",
  "North & Central America",
  "South America",
  "Oceania",
];

function DestinationsPage() {
  const initialSearch = Route.useSearch();
  const [q, setQ] = useState(initialSearch.q ?? "");
  const [country, setCountry] = useState(initialSearch.country ?? "");
  const [region, setRegion] = useState("");

  const destinationsQuery = useDestinations(DESTINATIONS_QUERY_PARAMS);
  const regionsQuery = useDestinationRegions();
  const { t } = useLanguage();
  const cmsPageQuery = useCmsPage("destinations");
  const heroSection = getCmsSection(cmsPageQuery.data, "hero");

  const destinations = useMemo(() => {
    // §8.2: only Tours destinations — including legacy records shared with the
    // Trips site ("both", e.g. Seville), which this filter used to drop.
    return (destinationsQuery.data?.data ?? []).filter(isToursDestination);
  }, [destinationsQuery.data]);

  const regionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const d of destinations) {
      if (d.continent) {
        counts[d.continent] = (counts[d.continent] || 0) + 1;
      }
    }
    return counts;
  }, [destinations]);

  const orderedRegions = REGION_ORDER.filter((r) => regionCounts[r]);

  const countryToContinent = useMemo(() => {
    const map: Record<string, string> = {};
    for (const d of destinations) map[d.country] = d.continent;
    return map;
  }, [destinations]);

  const countries = useMemo(
    () =>
      Array.from(new Set(destinations.map((d) => d.country)))
        .filter((c) => !region || countryToContinent[c] === region)
        .sort(),
    [destinations, region, countryToContinent],
  );

  const filtered = useMemo(() => {
    const list = destinations.filter((d) => {
      // Name, country or a local city name ("Sevilla", "Londres") — §8.2 / §11.2.
      const nq = normalizeText(q);
      const matchQ =
        !nq ||
        normalizeText(d.name).includes(nq) ||
        normalizeText(d.country).includes(nq) ||
        queryMatchesCity(q, d.name);
      const matchC = !country || d.country === country;
      const matchR = !region || d.continent === region;
      return matchQ && matchC && matchR;
    });

    return [...list].sort((a, b) => {
      const aFeatured = a.is_featured ? 1 : 0;
      const bFeatured = b.is_featured ? 1 : 0;
      if (aFeatured !== bFeatured) {
        return bFeatured - aFeatured;
      }
      return a.name.localeCompare(b.name);
    });
  }, [destinations, q, country, region]);

  return (
    <Layout breadcrumbs={[{ label: t("nav.destinations", "Destinations") }]} backFallback="/">
      {/* Page Title (Left Aligned with Filters) */}
      <div className="border-b-2 border-ink px-6 md:px-10 py-10 md:py-16 bg-paper">
        <div className="w-full">
          <p className="uppercase tracking-[0.2em] text-xs text-graphite mb-4">
            {heroSection?.subtitle || "· DESTINATIONS"}
          </p>
          <h1 className="uppercase font-bold tracking-tight text-3xl md:text-5xl lg:text-6xl leading-[1.05] text-ink">
            {heroSection?.title || t("destinations.title")}
          </h1>
          {(heroSection?.body || t("destinations.intro")) && (
            <p className="mt-6 text-sm md:text-base text-graphite leading-relaxed text-justify w-full">
              {heroSection?.body || t("destinations.intro")}
            </p>
          )}
        </div>
      </div>

      <div className="border-b-2 border-ink px-6 md:px-10 py-5 flex flex-wrap gap-2">
        <button
          suppressHydrationWarning
          type="button"
          onClick={() => setRegion("")}
          className={`border-2 border-ink px-3 py-1.5 rounded-md uppercase tracking-wider text-xs font-bold transition-all hover:scale-105 active:scale-95 ${
            region === ""
              ? "bg-coral text-coral-foreground"
              : "bg-paper text-ink hover:bg-neutral-500/10"
          }`}
        >
          {t("destinations.all_regions")}
        </button>
        {orderedRegions.map((c) => (
          <button
            suppressHydrationWarning
            key={c}
            type="button"
            onClick={() => {
              setRegion(c);
              setCountry("");
            }}
            className={`border-2 border-ink px-3 py-1.5 rounded-md uppercase tracking-wider text-xs font-bold transition-all hover:scale-105 active:scale-95 ${
              region === c
                ? "bg-coral text-coral-foreground"
                : "bg-paper text-ink hover:bg-neutral-500/10"
            }`}
          >
            {c} · {regionCounts[c]}
          </button>
        ))}
      </div>

      <div
        className="border-b-2 border-ink px-6 md:px-10 py-5 flex flex-col md:flex-row gap-3 md:items-center"
        role="search"
      >
        <label className="flex-1 flex flex-col">
          <span className="sr-only">{t("destinations.search_placeholder")}</span>
          <input
            suppressHydrationWarning
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("destinations.search_placeholder").toUpperCase()}
            className="w-full border-2 border-ink bg-paper px-4 py-3 uppercase tracking-wider text-sm font-bold placeholder:text-graphite focus:outline-none transition-colors focus:border-coral"
          />
        </label>
        <label className="flex flex-col">
          <span className="sr-only">{t("destinations.select_country")}</span>
          <select
            suppressHydrationWarning
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="border-2 border-ink bg-paper px-4 py-3 uppercase tracking-wider text-sm font-bold transition-colors focus:border-coral focus:outline-none"
          >
            <option value="">{t("destinations.select_country").toUpperCase()}</option>
            {countries.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        {(q || country || region) && (
          <button
            suppressHydrationWarning
            type="button"
            onClick={() => {
              setQ("");
              setCountry("");
              setRegion("");
            }}
            className="border-2 border-ink px-4 py-3 uppercase tracking-wider text-sm font-bold transition-all hover:bg-ink hover:text-paper active:scale-95"
          >
            {t("clear")} ×
          </button>
        )}
      </div>

      {destinationsQuery.isLoading ? (
        <LoadingState />
      ) : destinationsQuery.isError ? (
        <ErrorState />
      ) : (
        <>
          <div className="border-b-2 border-ink px-6 md:px-10 py-3 text-xs uppercase tracking-widest text-graphite">
            {filtered.length} {filtered.length === 1 ? t("city") : t("cities")} {t("found")}
          </div>

          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((d, i) => (
                <Reveal key={d.slug} delay={(i % 6) * 60}>
                  <DestinationCard destination={d} showCountry />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="px-6 md:px-10 py-20 text-center">
              <p className="text-lg font-bold uppercase tracking-wider">
                {t("destinations.no_matches")}
              </p>
              <p className="mt-2 text-sm text-graphite">{t("destinations.no_matches_tip")}</p>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
