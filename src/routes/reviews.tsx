import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, CoralBadge } from "@/components/site/ui";

export const Route = createFileRoute("/reviews")({
  head: () => ({
    meta: [
      { title: "Reviews — What Our Travellers Say · Artchitectours" },
      { name: "description", content: "Reviews from architects, designers and design-minded travellers who joined our guided architecture tours." },
    ],
  }),
  component: Page,
});

const REVIEWS = [
  { c: "Tokyo · 4h tour", n: "M. — Barcelona", b: "We were delighted with our 4-hour architectural tour of Tokyo with Yamaki-san. Deep experience and knowledge, showing us the perfect combination of old and modern architecture." },
  { c: "Valencia · 4h tour", n: "L. — Madrid", b: "We did a 4-hour guided architecture visit of Valencia with César. It was fabulous! Very friendly and full of information. A wonderful way to discover the essence of this great city." },
  { c: "Copenhagen · 2 days", n: "A. — Berlin", b: "Two days of Copenhagen guided by a local architect. From BIG to Utzon, exactly the kind of route we would never have built on our own." },
  { c: "Milan · Design Week", n: "R. — Paris", b: "Perfect logistics during Salone. The guide-architect took us to buildings we didn't even know existed one block from the fair." },
];

function Page() {
  return (
    <Layout>
      <PageTitle eyebrow="· Reviews" title="What our travellers say" intro="A selection of recent reviews from our architecture tours around the world." />
      <div className="grid grid-cols-1 md:grid-cols-2">
        {REVIEWS.map((r) => (
          <div key={r.n} className="border-2 border-ink -m-[1px] bg-graphite text-paper p-8 md:p-10 min-h-[260px] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <CoralBadge>{r.c}</CoralBadge>
              <span className="text-xs uppercase tracking-wider opacity-80">{r.n}</span>
            </div>
            <p className="text-sm md:text-base leading-relaxed">"{r.b}"</p>
          </div>
        ))}
      </div>
    </Layout>
  );
}