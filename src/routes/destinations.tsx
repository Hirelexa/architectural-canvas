import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Layout } from "@/components/site/Layout";
import { PageTitle } from "@/components/site/ui";
import { DestinationCard } from "@/components/site/DestinationCard";
import { Reveal } from "@/components/site/Reveal";
import { DESTINATIONS } from "@/data/destinations";

export const Route = createFileRoute("/destinations")({
  head: () => ({
    meta: [
      { title: "Destinations — Architecture Tours in 90+ Cities · Artchitectours" },
      { name: "description", content: "Explore architecture destinations across Europe, Asia and the Americas. Guided tours by architects in 90+ cities." },
    ],
  }),
  component: DestinationsPage,
});

function DestinationsPage() {
  const [q, setQ] = useState("");
  const [country, setCountry] = useState("");

  const countries = useMemo(
    () => Array.from(new Set(DESTINATIONS.map((d) => d.country))).sort(),
    [],
  );

  const filtered = DESTINATIONS.filter((d) => {
    const matchQ = d.name.toLowerCase().includes(q.toLowerCase());
    const matchC = !country || d.country === country;
    return matchQ && matchC;
  });

  return (
    <Layout>
      <PageTitle
        eyebrow="· Destinations"
        title="Architecture cities, curated by architects"
        intro="A living index of cities where our architect-guides run tours: canonical modernist landmarks, contemporary icons and hidden urbanist gems across 90+ destinations worldwide."
      />

      <div className="border-b-2 border-ink px-6 md:px-12 py-5 flex flex-col md:flex-row gap-3 md:items-center">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="SEARCH CITY..."
          className="flex-1 border-2 border-ink bg-paper px-4 py-3 uppercase tracking-wider text-sm font-bold placeholder:text-graphite focus:outline-none transition-colors focus:border-coral"
        />
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="border-2 border-ink bg-paper px-4 py-3 uppercase tracking-wider text-sm font-bold transition-colors focus:border-coral focus:outline-none"
        >
          <option value="">ALL COUNTRIES</option>
          {countries.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        {(q || country) && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setCountry("");
            }}
            className="border-2 border-ink px-4 py-3 uppercase tracking-wider text-sm font-bold transition-all hover:bg-ink hover:text-paper active:scale-95"
          >
            Clear ×
          </button>
        )}
      </div>

      <div className="border-b-2 border-ink px-6 md:px-12 py-3 text-xs uppercase tracking-widest text-graphite">
        {filtered.length} {filtered.length === 1 ? "city" : "cities"} found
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
        <div className="px-6 md:px-12 py-20 text-center">
          <p className="text-lg font-bold uppercase tracking-wider">No cities match your search</p>
          <p className="mt-2 text-sm text-graphite">Try a different city name or clear the country filter.</p>
        </div>
      )}
    </Layout>
  );
}