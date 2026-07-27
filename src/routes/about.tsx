import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Layout } from "@/components/site/Layout";
import { PageTitle, StatCounter, LoadingState, ErrorState } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { LightboxTrigger } from "@/components/site/Lightbox";
import { useStats } from "@/hooks/use-api";
import hero from "@/assets/hero-architecture.jpg";
import { NewsletterForm } from "@/components/site/NewsletterForm";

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
  const [isOpen, setIsOpen] = useState(false);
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

      <Reveal as="section" className="border-y-2 border-ink px-6 md:px-12 py-10 md:py-14 bg-paper">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl md:text-3xl text-center font-normal leading-normal text-ink mb-10">
            Artchitectours is the world’s reference travel, tours and events agency related to architecture and urban planning worldwide.
          </h2>
          
          <div className="space-y-6 text-sm md:text-base leading-relaxed text-graphite">
            <p>
              We began in 2005 doing guided visits with architects in Barcelona and since then our vocation has been to expand ourselves covering new countries and cities of all the world with our services on guided tours done by architects, events designed by architects and trips focused in architecture.
            </p>
            <p>
              Our team formed by local collaborator architects around the world work to spread architecture, urbanism and design through their passion and knowledge.
            </p>
            <p>
              We are a global travel and event agency that gives services to agents related to the construction sector (universities, closed corporations, public organisms), as well as the incentive, tourism and convention sector worldwide.
            </p>
            <p>
              Our clients come from different countries spread around the world and travelling to other countries in the earth.
            </p>
            <p>
              Our headquarters are in Barcelona (Spain), from where our architect’s team will design and prepare your tailor-made journey or event, as well as choose the most suitable architects for your <strong>event, journey or guided visit</strong> focused in architecture, depending on your group or destination.
            </p>
            <p>
              If you wish to have more information about Artchitectours, please do not hesitate to contact us at <a href="mailto:info@artchitectours.com" className="text-coral hover:underline">info@artchitectours.com</a>.
            </p>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="border-b-2 border-ink bg-graphite text-paper p-8 md:p-12">
        <h2 className="uppercase font-bold text-2xl md:text-3xl">· Our mission</h2>
        <p className="mt-4 max-w-3xl text-sm md:text-base leading-relaxed">
          Make architecture travel meaningful. Every route is built with the same criteria a
          practising architect would apply on their own trip — with the logistics, access and local
          relationships of a full travel agency.
        </p>
      </Reveal>

      <Reveal as="section" className="border-b-2 border-ink bg-paper text-ink">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-6 md:px-12 py-6 flex items-center justify-between text-left focus:outline-none hover:bg-neutral-100/50 transition-colors"
        >
          <div className="flex flex-col">
            <span className="uppercase font-mono text-[10px] tracking-wider text-ink/40">Keep Updated</span>
            <span className="uppercase font-bold text-lg md:text-xl text-ink">· Newsletter Subscription</span>
          </div>
          <span className={`text-sm transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}>
            ▼
          </span>
        </button>
        
        <div className={`overflow-hidden transition-all duration-300 ${isOpen ? "max-h-[1400px] border-t-2 border-ink bg-neutral-100/30 p-8 md:p-12" : "max-h-0"}`}>
          <div className="max-w-xl mx-auto">
            <p className="text-xs md:text-sm text-graphite text-center mb-8">
              Subscribe to our Newsletter to receive our last news and updates
            </p>
            <NewsletterForm />
          </div>
        </div>
      </Reveal>
    </Layout>
  );
}
