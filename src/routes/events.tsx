import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, CoralBadge, LinkButton } from "@/components/site/ui";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Architecture Events & Congress Support · Artchitectours" },
      { name: "description", content: "Congress support, speakers, thematic routes, guide-architects, services and catering for architecture events." },
    ],
  }),
  component: Page,
});

const OFFER = [
  { t: "Congress locations", b: "Venues with a design and architecture point of view, hand-picked for your target audience." },
  { t: "Design-forward hotels", b: "Accommodation curated for architects, editors and industry delegations." },
  { t: "Thematic routes", b: "Half-day and full-day itineraries built around the event's programme." },
  { t: "Speakers", b: "Access to local practising architects, historians and critics." },
  { t: "Guide-architects", b: "Bilingual architect-guides briefed on your congress theme." },
  { t: "Services & catering", b: "On-site logistics, transfers and design-minded catering partners." },
];

function Page() {
  return (
    <Layout>
      <PageTitle
        eyebrow="· Events"
        title="Architecture events, congresses & delegations"
        intro="We coordinate the architectural side of your event end-to-end: from the venue and thematic routes to the speakers and the guide-architects."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {OFFER.map((o) => (
          <div key={o.t} className="border-2 border-ink -m-[1px] p-6 md:p-8 min-h-[220px] bg-paper flex flex-col">
            <CoralBadge>{o.t}</CoralBadge>
            <p className="mt-5 text-sm text-graphite leading-relaxed">{o.b}</p>
          </div>
        ))}
      </div>
      <div className="p-8 md:p-12 border-t-2 border-ink flex flex-wrap items-center justify-between gap-4">
        <p className="uppercase font-bold text-lg md:text-xl">
          Planning a congress or a delegation?
        </p>
        <LinkButton to="/contact">Talk to our events team</LinkButton>
      </div>
    </Layout>
  );
}