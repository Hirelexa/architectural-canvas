import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, LinkButton, CoralBadge } from "@/components/site/ui";
import serviceTrips from "@/assets/service-trips.jpg";

export const Route = createFileRoute("/architecture-trips")({
  head: () => ({
    meta: [
      { title: "Architecture Trips — Programmed & Tailor Made · Artchitectours" },
      { name: "description", content: "Multi-day architecture study trips, curated and led by architects. Programmed departures and tailor-made expeditions." },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Layout>
      <PageTitle
        eyebrow="· Architecture Trips"
        title="Multi-day architecture trips led by architects"
        intro="Programmed departures and tailor-made expeditions across Europe, Asia and the Americas. Study trips, incentive travel and design pilgrimages."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 border-b-2 border-ink">
        <div className="relative min-h-[380px] border-b-2 lg:border-b-0 lg:border-r-2 border-ink overflow-hidden">
          <img src={serviceTrips} alt="Architecture trip group" className="absolute inset-0 h-full w-full object-cover" />
        </div>
        <div className="bg-graphite text-paper p-8 md:p-12">
          <p className="text-xs uppercase tracking-[0.2em] opacity-80">· Artchitectours Travel</p>
          <h2 className="mt-4 uppercase font-bold text-2xl md:text-4xl leading-tight">
            Programmed & tailor-made architecture trips
          </h2>
          <p className="mt-6 text-sm md:text-base leading-relaxed max-w-xl">
            Trips include curated visits to signature buildings, meetings with
            local studios where possible, transfers, hand-picked hotels with an
            architectural point of view, and a full-time architect-guide.
          </p>
          <div className="mt-8 flex gap-3 flex-wrap">
            <LinkButton to="/contact" variant="coral">Plan a trip</LinkButton>
            <LinkButton to="/tailor-made-tours" variant="outline">Tailor made</LinkButton>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3">
        {["Programmed departures", "Study trips", "Incentive travel"].map((t) => (
          <div key={t} className="border-2 border-ink -m-[1px] p-8 md:p-10 min-h-[220px] flex flex-col justify-between">
            <h3 className="uppercase font-bold text-lg">{t}</h3>
            <div className="mt-6">
              <CoralBadge>Trips</CoralBadge>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}