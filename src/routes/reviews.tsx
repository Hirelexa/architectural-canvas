import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, CoralBadge } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";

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
  {
    c: "Congress · Barcelona",
    n: "Senior Director, AIA Meetings",
    b: "Thank you so much for making the CAE Conference in Barcelona so enjoyable and smooth. We could not have done it without you. You really helped me get up to speed quickly, and made the event meaningful and enjoyable for our attendees.",
  },
  {
    c: "Congress · London",
    n: "Senior Manager, Intbau U.K.",
    b: "Huge thanks to all of you for your fantastic work last week in London. It was a pleasure to collaborate with you again. A big improvement on last year's Congress, thanks to your efforts.",
  },
  {
    c: "Study trip · Madrid",
    n: "Ms Nadine Smeyers, Transportation Research Institute (IMOB), Hasselt University",
    b: "I would really like to thank you for preparing our study visit and presenting us through Madrid Río park and the M30 control centre. We really enjoyed it and so did our students — we are thinking of revisiting Madrid for our study visit in future years.",
  },
  {
    c: "Workshop · Barcelona",
    n: "Consultancy, German Firm",
    b: "Thank you for your workshop last week, we had a large group of 160 people and you did a great job with conceptualization, planning, logistics and then performing at the park in front of Sagrada Família — congratulations to all 4 architect-guides.",
  },
  {
    c: "Seminar · Málaga",
    n: "Administrasjonssjef, SPIR (Norway)",
    b: "We would like to thank you for organizing our study trip. We had a great time — nice guides, nice program and restaurants. We will gladly recommend you to other companies.",
  },
  {
    c: "Seminar · Barcelona",
    n: "IESE Continuous Education",
    b: "The feedback was great — from participants, the client and us! The session worked really well and was interesting. I also really liked our guide, she was very engaging. Thank you again!",
  },
];

function Page() {
  return (
    <Layout>
      <PageTitle eyebrow="· Reviews" title="What our travellers say" intro="A selection of recent reviews from our architecture tours around the world." />
      <div className="grid grid-cols-1 md:grid-cols-2">
        {REVIEWS.map((r, i) => (
          <Reveal key={r.n} delay={(i % 2) * 80}>
            <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-8 md:p-10 min-h-[260px] flex flex-col transition-colors hover:bg-ink">
              <div className="mb-4">
                <CoralBadge>{r.c}</CoralBadge>
              </div>
              <p className="text-sm md:text-base leading-relaxed">"{r.b}"</p>
              <p className="mt-5 text-xs uppercase tracking-wider opacity-80">{r.n}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Layout>
  );
}