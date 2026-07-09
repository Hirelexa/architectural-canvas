import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, CoralBadge } from "@/components/site/ui";
import { LightboxTrigger } from "@/components/site/Lightbox";
import { Reveal } from "@/components/site/Reveal";
import groupArchitects from "@/assets/blog/group-architects.jpg";
import southOfFrance from "@/assets/blog/south-of-france.jpg";
import chinaRealArchitecture from "@/assets/blog/china-real-architecture.jpg";
import chinaBestTime from "@/assets/blog/china-best-time.jpg";
import alvarAalto from "@/assets/blog/alvar-aalto.jpg";
import berlin from "@/assets/blog/berlin.jpg";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "Blog — Architecture Travel Journal · Artchitectours" },
      { name: "description", content: "Notes from the road: reflections, guide-architect essays and photo journals from our architecture tours." },
    ],
  }),
  component: Page,
});

const POSTS = [
  {
    t: "Why travelling with a group of architects changes the way you see architecture",
    img: groupArchitects,
    tag: "Essay",
    url: "https://www.artchitectours.com/group-architecture-trip-benefits/",
  },
  {
    t: "This is how our journey through the South of France unfolded: from the Cité Radieuse to Château La Coste",
    img: southOfFrance,
    tag: "Journal",
    url: "https://www.artchitectours.com/architecture-journey-south-france-may-2026/",
  },
  {
    t: "Architecture trip to China: beyond tourist tours, closer to real architecture",
    img: chinaRealArchitecture,
    tag: "Journal",
    url: "https://www.artchitectours.com/architecture-trip-china-beyond-tourism/",
  },
  {
    t: "The best time to travel to China if you are interested in architecture: why October makes all the difference",
    img: chinaBestTime,
    tag: "Guide",
    url: "https://www.artchitectours.com/best-time-visit-china-architecture-october/",
  },
  {
    t: "Alvar Aalto: the master of Nordic architecture and his legacy in Finland",
    img: alvarAalto,
    tag: "History",
    url: "https://www.artchitectours.com/alvar-aalto-architecture-finland-legacy/",
  },
  {
    t: "Book your architecture tour in Berlin: the city that reinvented itself through design and urban renewal",
    img: berlin,
    tag: "Guide",
    url: "https://www.artchitectours.com/berlin-architecture-tour-urban-renewal/",
  },
];

function Page() {
  return (
    <Layout>
      <PageTitle eyebrow="· Blog" title="Notes from architecture travel" intro="Essays and photo journals from our architect-guides, on the buildings, cities and journeys that shape our tours." />
      <div className="grid grid-cols-1 md:grid-cols-2">
        {POSTS.map((p, i) => (
          <Reveal key={p.t} delay={(i % 4) * 80}>
            <article className="border-2 border-ink -m-[1px] bg-paper">
              <div className="relative aspect-[16/10] border-b-2 border-ink overflow-hidden">
                <LightboxTrigger
                  src={p.img}
                  alt={p.t}
                  caption={p.tag}
                  href={p.url}
                  linkLabel="Read article ↗"
                >
                  <img src={p.img} alt={p.t} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/lightbox:scale-105" />
                </LightboxTrigger>
                <div className="pointer-events-none absolute top-3 left-3"><CoralBadge>{p.tag}</CoralBadge></div>
              </div>
              <a
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="block p-6 md:p-8 transition-colors hover:bg-neutral-500/10"
              >
                <h2 className="uppercase font-bold text-lg md:text-xl leading-tight">{p.t}</h2>
                <p className="mt-4 text-xs uppercase tracking-widest text-graphite">Read article →</p>
              </a>
            </article>
          </Reveal>
        ))}
      </div>
    </Layout>
  );
}