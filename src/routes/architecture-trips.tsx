import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, LinkButton, CoralBadge } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { LightboxTrigger } from "@/components/site/Lightbox";
import serviceTrips from "@/assets/service-trips.jpg";

export const Route = createFileRoute("/architecture-trips")({
  head: () => ({
    meta: [
      { title: "Architecture Trips — Programmed & Tailor Made · Artchitectours" },
      {
        name: "description",
        content:
          "Multi-day architecture study trips, curated and led by architects. Programmed departures and tailor-made expeditions.",
      },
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
        intro="From our headquarters in Barcelona, our architects design your travel programme in Spanish, English, French, Portuguese, German or Catalan. As experts in destinations, routes and architecture trips, a lot of our routes, itineraries and buildings are not part of the usual touristic circuit."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 border-b-2 border-ink">
        <div className="relative min-h-[380px] border-b-2 lg:border-b-0 lg:border-r-2 border-ink overflow-hidden">
          <LightboxTrigger src={serviceTrips} alt="Architecture trip group">
            <img
              src={serviceTrips}
              alt="Architecture trip group"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </LightboxTrigger>
        </div>
        <div className="bg-graphite text-paper p-8 md:p-12">
          <p className="text-xs uppercase tracking-[0.2em] opacity-80">· Artchitectours Travel</p>
          <h2 className="mt-4 uppercase font-bold text-2xl md:text-4xl leading-tight">
            Programmed & tailor-made architecture trips
          </h2>
          <p className="mt-6 text-sm md:text-base leading-relaxed max-w-xl">
            Trips include curated visits to signature buildings, meetings with local studios where
            possible, transfers, hand-picked hotels with an architectural point of view, and a
            full-time architect-guide.
          </p>
          <div className="mt-8 flex gap-3 flex-wrap">
            <LinkButton to="/contact" variant="coral">
              Plan a trip
            </LinkButton>
            <LinkButton to="/tailor-made-tours" variant="outline">
              Tailor made
            </LinkButton>
          </div>
        </div>
      </div>

      <Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
          {["Academic", "Professional", "Ludic", "University"].map((t) => (
            <div
              key={t}
              className="border-2 border-ink -m-[1px] p-8 md:p-10 min-h-[220px] flex flex-col justify-between transition-colors hover:bg-neutral-500/10"
            >
              <h3 className="uppercase font-bold text-lg">{t}</h3>
              <div className="mt-6">
                <CoralBadge>Trips</CoralBadge>
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal as="section" className="border-t-2 border-ink px-6 md:px-12 py-10 md:py-14">
        <p className="uppercase text-xs tracking-[0.2em] text-graphite mb-4">
          · We are in charge of
        </p>
        <ul className="max-w-3xl space-y-2 text-sm md:text-base leading-relaxed text-graphite list-disc pl-5">
          <li>Personal advising about the best itinerary depending on the trip's objective.</li>
          <li>Local contacts in destination with renowned architects and designers.</li>
          <li>Rooms reservations and presentations and seminars' organisation in destination.</li>
          <li>Research and documentation of the locations and cities to visit.</li>
          <li>
            Management of the trip's logistics (transportation, accommodation, follow-up, visas…).
          </li>
          <li>Purchase of tickets for expositions and museums.</li>
        </ul>
        <p className="mt-6 max-w-3xl text-sm md:text-base leading-relaxed text-graphite">
          For the full catalogue of destinations, offers and news, visit our dedicated travel site{" "}
          <a
            href="https://www.artchitectourstravel.com"
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            artchitectourstravel.com
          </a>
          .
        </p>
      </Reveal>
    </Layout>
  );
}
