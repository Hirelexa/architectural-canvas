import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Layout } from "@/components/site/Layout";
import { PageTitle, LoadingState, ErrorState } from "@/components/site/ui";
import { TourCard } from "@/components/site/TourCard";
import { Reveal } from "@/components/site/Reveal";
import { useTours, toursQueryOptions } from "@/hooks/use-api";
import { absoluteUrl } from "@/lib/site";

const TOURS_LIST_PARAMS = { limit: 100 };

export const Route = createFileRoute("/tours-display")({
  // Without this, the full catalogue rendered as "Loading tours catalogue…"
  // in the server HTML with zero links to any /tour/$slug page — the single
  // biggest crawl-discovery gap on the site (see SEO audit, Sheet A02).
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(toursQueryOptions(TOURS_LIST_PARAMS));
  },
  head: () => ({
    meta: [
      { title: "All Architecture Tours — Catalogue · Artchitectours" },
      {
        name: "description",
        content:
          "Browse our complete catalogue of architect-led guided tours across cities worldwide.",
      },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/tours-display") }],
  }),
  component: ToursDisplayPage,
});

function ToursDisplayPage() {
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");

  const toursQuery = useTours(TOURS_LIST_PARAMS);
  const tours = useMemo(() => toursQuery.data?.data ?? [], [toursQuery.data]);

  const cities = useMemo(
    () => Array.from(new Set(tours.map((t) => t.city).filter(Boolean))).sort(),
    [tours],
  );

  const filtered = useMemo(() => {
    return tours.filter((t) => {
      const matchQ =
        t.title.toLowerCase().includes(q.toLowerCase()) ||
        t.city.toLowerCase().includes(q.toLowerCase());
      const matchCity = !city || t.city === city;
      return matchQ && matchCity;
    });
  }, [tours, q, city]);

  return (
    <Layout>
      {/* Filter Bar */}
      <div className="border-b-2 border-ink px-6 md:px-12 py-5 flex flex-col md:flex-row gap-3 md:items-center font-mono">
        <input
          suppressHydrationWarning
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="SEARCH TOUR OR CITY..."
          className="flex-1 border-2 border-ink bg-paper px-4 py-3 uppercase tracking-wider text-sm font-bold placeholder:text-graphite focus:outline-none transition-colors focus:border-coral"
        />
        <select
          suppressHydrationWarning
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="border-2 border-ink bg-paper px-4 py-3 uppercase tracking-wider text-sm font-bold transition-colors focus:border-coral focus:outline-none cursor-pointer"
        >
          <option value="">ALL CITIES</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {(q || city) && (
          <button
            suppressHydrationWarning
            type="button"
            onClick={() => {
              setQ("");
              setCity("");
            }}
            className="border-2 border-ink px-4 py-3 uppercase tracking-wider text-sm font-bold transition-all hover:bg-ink hover:text-paper active:scale-95 cursor-pointer"
          >
            Clear ×
          </button>
        )}
      </div>

      {toursQuery.isLoading ? (
        <LoadingState label="Loading tours catalogue…" />
      ) : toursQuery.isError ? (
        <ErrorState label="Unable to load tours catalogue. Please try again later." />
      ) : (
        <>
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-b-2 border-r-2 border-ink bg-paper">
              {filtered.map((tour, i) => (
                <Reveal key={tour.slug} delay={(i % 6) * 60}>
                  <TourCard tour={tour} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="px-6 md:px-12 py-20 text-center font-mono">
              <p className="text-lg font-bold uppercase tracking-wider">
                No tours match your search
              </p>
              <p className="mt-2 text-sm text-graphite">
                Try a different search term or clear the city filter.
              </p>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
