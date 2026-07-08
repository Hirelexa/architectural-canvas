import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Layout } from "@/components/site/Layout";
import { PageTitle } from "@/components/site/ui";
import { CoralBadge } from "@/components/site/ui";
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
          className="flex-1 border-2 border-ink bg-paper px-4 py-3 uppercase tracking-wider text-sm font-bold placeholder:text-graphite focus:outline-none"
        />
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="border-2 border-ink bg-paper px-4 py-3 uppercase tracking-wider text-sm font-bold"
        >
          <option value="">ALL COUNTRIES</option>
          {countries.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((d) => (
          <Link
            key={d.slug}
            to="/destinations/$slug"
            params={{ slug: d.slug }}
            className="relative aspect-[4/3] border-2 border-ink -m-[1px] overflow-hidden group"
          >
            <img
              src={d.image}
              alt={d.name}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute top-3 left-3">
              <span className="bg-ink text-paper text-[10px] uppercase tracking-widest px-2 py-1">
                {d.country}
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-4 flex justify-center">
              <CoralBadge>{d.name}</CoralBadge>
            </div>
          </Link>
        ))}
      </div>
    </Layout>
  );
}