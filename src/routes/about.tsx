import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, CoralBadge } from "@/components/site/ui";
import hero from "@/assets/hero-architecture.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Artchitectours — Architecture Travel Agency Since 2005" },
      { name: "description", content: "Artchitectours started in 2005 with guided architecture visits in Barcelona and grew into a worldwide network of architect-guides in 90+ cities." },
    ],
  }),
  component: Page,
});

const CHAPTERS = [
  { y: "2005", t: "Barcelona origins", b: "The project starts with architect-led guided visits in Barcelona." },
  { y: "2010", t: "European network", b: "The network expands across major European architecture capitals." },
  { y: "2015", t: "Global reach", b: "First tours in Asia and the Americas. Congress and events division opens." },
  { y: "Today", t: "90+ cities", b: "A worldwide travel agency curated by architects, for architects and design-minded travellers." },
];

function Page() {
  return (
    <Layout>
      <PageTitle
        eyebrow="· About Us"
        title="A travel agency curated by architects"
        intro="Artchitectours is a worldwide architecture travel agency. Our guides are practising architects, urbanists, landscapers and engineers — residents of the cities they show."
      />

      <div className="relative h-[42vh] min-h-[320px] border-b-2 border-ink overflow-hidden">
        <img src={hero} alt="Contemporary architecture" className="absolute inset-0 h-full w-full object-cover" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2">
        {CHAPTERS.map((c) => (
          <div key={c.y} className="border-2 border-ink -m-[1px] p-8 md:p-10 min-h-[220px] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <span className="text-4xl md:text-5xl font-bold">{c.y}</span>
              <CoralBadge>Chapter</CoralBadge>
            </div>
            <h3 className="uppercase font-bold text-lg">{c.t}</h3>
            <p className="mt-3 text-sm text-graphite leading-relaxed">{c.b}</p>
          </div>
        ))}
      </div>

      <div className="border-t-2 border-ink bg-graphite text-paper p-8 md:p-12">
        <h2 className="uppercase font-bold text-2xl md:text-3xl">· Our mission</h2>
        <p className="mt-4 max-w-3xl text-sm md:text-base leading-relaxed">
          Make architecture travel meaningful. Every route is built with the same
          criteria a practising architect would apply on their own trip — with
          the logistics, access and local relationships of a full travel agency.
        </p>
      </div>
    </Layout>
  );
}