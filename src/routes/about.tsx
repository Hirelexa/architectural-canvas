import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, StatCounter, LoadingState, ErrorState } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { LightboxTrigger } from "@/components/site/Lightbox";
import { useStats } from "@/hooks/use-api";
import hero from "@/assets/hero-architecture.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Artchitectours — Architecture Travel Agency Since 2005" },
      {
        name: "description",
        content:
          "Artchitectours started in 2005 with guided architecture visits in Barcelona and grew into a worldwide network of architect-guides in 90+ cities.",
      },
    ],
  }),
  component: Page,
});

function Page() {
  const { data, isLoading, isError } = useStats();
  const stats = data
    ? [
        { v: String(data.collaborators), l: "Collaborators" },
        { v: String(data.cities), l: "Cities" },
        { v: String(data.countries), l: "Countries" },
        { v: data.personsPerYear.toLocaleString("en-US"), l: "Persons per year" },
        { v: String(data.clients), l: "Clients" },
      ]
    : [];

  return (
    <Layout>
      <PageTitle
        eyebrow="· About Us"
        title="A travel agency curated by architects"
        intro="Artchitectours is the world's reference travel, tours and events agency related to architecture and urban planning worldwide. Our guides are practising architects, urbanists, landscapers and engineers — residents of the cities they show."
      />

      <div className="relative h-[42vh] min-h-[320px] border-b-2 border-ink overflow-hidden">
        <LightboxTrigger src={hero} alt="Contemporary architecture">
          <img
            src={hero}
            alt="Contemporary architecture"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </LightboxTrigger>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState />
      ) : (
        <Reveal>
          <div className="grid grid-cols-2 md:grid-cols-5">
            {stats.map((s) => (
              <div
                key={s.l}
                className="border-2 border-ink -m-[1px] p-6 md:p-8 min-h-[140px] flex flex-col items-center justify-center text-center"
              >
                <span className="text-3xl md:text-5xl font-bold text-coral">
                  <StatCounter value={s.v} />
                </span>
                <span className="mt-2 uppercase text-[11px] md:text-xs tracking-widest text-graphite">
                  {s.l}
                </span>
              </div>
            ))}
          </div>
        </Reveal>
      )}

      <Reveal as="section" className="border-y-2 border-ink px-6 md:px-12 py-10 md:py-14">
        <p className="max-w-3xl text-sm md:text-base leading-relaxed text-graphite">
          We began in 2005 doing guided visits with architects in Barcelona and since then our
          vocation has been to expand ourselves, covering new countries and cities all over the
          world with our services: guided tours done by architects, events designed by architects
          and trips focused on architecture.
        </p>
        <p className="mt-4 max-w-3xl text-sm md:text-base leading-relaxed text-graphite">
          Our team, formed by local collaborator architects around the world, works to spread
          architecture, urbanism and design through their passion and knowledge. We give services to
          agents related to the construction sector — universities, corporations, public organisms —
          as well as the incentive, tourism and convention sector worldwide.
        </p>
        <p className="mt-4 max-w-3xl text-sm md:text-base leading-relaxed text-graphite">
          Our headquarters are in Barcelona (Spain), from where our architects' team designs and
          prepares your tailor-made journey or event, choosing the most suitable architect for your
          event, journey or guided visit depending on your group or destination.
        </p>
      </Reveal>

      <Reveal as="section" className="border-b-2 border-ink bg-graphite text-paper p-8 md:p-12">
        <h2 className="uppercase font-bold text-2xl md:text-3xl">· Our mission</h2>
        <p className="mt-4 max-w-3xl text-sm md:text-base leading-relaxed">
          Make architecture travel meaningful. Every route is built with the same criteria a
          practising architect would apply on their own trip — with the logistics, access and local
          relationships of a full travel agency.
        </p>
      </Reveal>
    </Layout>
  );
}
