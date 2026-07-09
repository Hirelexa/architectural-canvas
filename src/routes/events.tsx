import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, CoralBadge, LinkButton } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Architecture Events & Congress Support · Artchitectours" },
      { name: "description", content: "Congress support, speakers, thematic routes, guide-architects, services and catering for architecture events." },
    ],
  }),
  component: Page,
});

const CATEGORIES = [
  {
    t: "Congresses",
    b: "From medium and small studios to big international associations have trusted us for their annual congress organisation in Nantes, London, Barcelona, Seville, Saint Petersburg, Moscow and more.",
  },
  {
    t: "Conventions",
    b: "Group meetings abroad or in your own city. Meeting rooms, briefing spaces, coffee breaks, transportation, contact with speakers, hotels, transfers, tours and workshops — all in one place.",
  },
  {
    t: "Fairs",
    b: "Complementary services for construction, design and architecture fairs: guided visits in the host city, guided itineraries inside the fair, competitions and after-work events for exhibitors.",
  },
  {
    t: "Seminars",
    b: "We help organise your company or teaching seminar end to end, connecting specialists from the architecture, urbanism and design sector with your participants.",
  },
];

const OFFER = [
  { t: "Congress locations", b: "Venues with a design and architecture point of view, hand-picked for your target audience." },
  { t: "Design-forward hotels", b: "Accommodation curated for architects, editors and industry delegations." },
  { t: "Thematic routes", b: "Half-day and full-day itineraries built around the event's programme." },
  { t: "Speakers", b: "Access to local practising architects, historians and critics." },
  { t: "Guide-architects", b: "Bilingual architect-guides briefed on your congress theme." },
  { t: "Services & catering", b: "On-site logistics, transfers and design-minded catering partners." },
];

const TESTIMONIALS = [
  {
    q: "Muchas gracias por el buen servicio que nos diste en la fira. Me parece muy interesante que ofrezcan turismo de arquitectura.",
    n: "Jesús Campos Ángeles, General Manager — Hydrex Ingenieros SAC",
  },
  {
    q: "Les visites que vam fer ens van agradar molt. Us felicito per la iniciativa, la bona tria dels edificis i la professionalitat de tot l'equip.",
    n: "Pich-Aguilera Studio — Construmat",
  },
];

function Page() {
  return (
    <Layout>
      <PageTitle
        eyebrow="· Events"
        title="Architecture events, congresses & delegations"
        intro="We are an events agency formed by architects, specialised in construction, architecture, urbanism and design. We coordinate the architectural side of your event end-to-end: venue, thematic routes, speakers and guide-architects."
      />

      <Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <div key={c.t} className="group border-2 border-ink -m-[1px] p-6 md:p-8 min-h-[240px] bg-graphite text-paper flex flex-col transition-colors hover:bg-ink">
              <CoralBadge>{c.t}</CoralBadge>
              <p className="mt-5 text-sm leading-relaxed opacity-90">{c.b}</p>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {OFFER.map((o) => (
            <div key={o.t} className="border-2 border-ink -m-[1px] p-6 md:p-8 min-h-[220px] bg-paper flex flex-col transition-colors hover:bg-neutral-500/10">
              <CoralBadge>{o.t}</CoralBadge>
              <p className="mt-5 text-sm text-graphite leading-relaxed">{o.b}</p>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 border-t-2 border-ink">
          {TESTIMONIALS.map((t) => (
            <div key={t.n} className="border-2 border-ink -m-[1px] p-8 md:p-10 min-h-[180px] flex flex-col justify-between">
              <p className="text-sm md:text-base leading-relaxed italic">"{t.q}"</p>
              <p className="mt-5 text-xs uppercase tracking-widest text-graphite">{t.n}</p>
            </div>
          ))}
        </div>
      </Reveal>

      <div className="p-8 md:p-12 border-t-2 border-ink flex flex-wrap items-center justify-between gap-4">
        <p className="uppercase font-bold text-lg md:text-xl">
          Planning a congress or a delegation?
        </p>
        <LinkButton to="/contact">Talk to our events team</LinkButton>
      </div>
    </Layout>
  );
}