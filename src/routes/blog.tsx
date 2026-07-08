import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, CoralBadge } from "@/components/site/ui";
import blogImg from "@/assets/blog.jpg";
import instaImg from "@/assets/instagram.jpg";
import serviceTours from "@/assets/service-tours.jpg";
import serviceTrips from "@/assets/service-trips.jpg";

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
  { t: "Why travelling with a group of architects changes the way you see architecture", img: blogImg, tag: "Essay" },
  { t: "This is how our journey through the South of France unfolded: from the Cité Radieuse to Château La Coste", img: serviceTrips, tag: "Journal" },
  { t: "Tokyo, up close: notes from a 4-hour architecture walk", img: instaImg, tag: "Notes" },
  { t: "What a good architect-guide actually does on a city tour", img: serviceTours, tag: "Practice" },
];

function Page() {
  return (
    <Layout>
      <PageTitle eyebrow="· Blog" title="Notes from architecture travel" intro="Essays and photo journals from our architect-guides, on the buildings, cities and journeys that shape our tours." />
      <div className="grid grid-cols-1 md:grid-cols-2">
        {POSTS.map((p) => (
          <article key={p.t} className="border-2 border-ink -m-[1px] bg-paper">
            <div className="relative aspect-[16/10] border-b-2 border-ink overflow-hidden">
              <img src={p.img} alt={p.t} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute top-3 left-3"><CoralBadge>{p.tag}</CoralBadge></div>
            </div>
            <div className="p-6 md:p-8">
              <h2 className="uppercase font-bold text-lg md:text-xl leading-tight">{p.t}</h2>
              <p className="mt-4 text-xs uppercase tracking-widest text-graphite">Read article →</p>
            </div>
          </article>
        ))}
      </div>
    </Layout>
  );
}