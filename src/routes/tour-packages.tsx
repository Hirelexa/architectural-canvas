import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, CoralBadge, SectionHeader } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { TourCard } from "@/components/site/TourCard";
import { TOURS } from "@/data/tours";

export const Route = createFileRoute("/tour-packages")({
  head: () => ({
    meta: [
      { title: "Tour Packages — 4h, 8h, 2-Day & 3-Day Architecture Tours · Artchitectours" },
      { name: "description", content: "Choose a 4-hour, 8-hour, 2-day or 3-day guided architecture tour package led by architects." },
    ],
  }),
  component: Page,
});

const PACKAGES = [
  { d: "4H", title: "Half-day essentials", body: "One neighborhood, one architect, one architectural theme. Perfect for a first taste of the city's design DNA." },
  { d: "8H", title: "Full-day deep dive", body: "Two contrasting districts, lunch stop at a design-forward venue, and a curated selection of contemporary and heritage buildings." },
  { d: "2D", title: "Weekend immersion", body: "A structured two-day route covering the city's canonical modernism and its most relevant contemporary interventions." },
  { d: "3D", title: "Long-weekend program", body: "Three days across the metro area, including studio visits and access to buildings otherwise closed to the public." },
];

function Page() {
  return (
    <Layout>
      <PageTitle
        eyebrow="· Tour Packages"
        title="4-hour, 8-hour, 2-day and 3-day architecture tours"
        intro="Our standard architecture tour packages have a fixed duration and route — usually 4 or 8 hours, but by connecting different tours they can extend to two or three days. Let our architects advise you on how to take the most advantage of your guided visit in every city."
      />

      <div className="grid grid-cols-1 md:grid-cols-2">
        {PACKAGES.map((p, i) => (
          <Reveal key={p.d} delay={(i % 2) * 80}>
            <div className="border-2 border-ink -m-[1px] bg-paper p-8 md:p-10 min-h-[280px] flex flex-col transition-colors hover:bg-neutral-500/10">
              <div className="flex items-center justify-between mb-6">
                <span className="text-5xl md:text-6xl font-bold tracking-tight">{p.d}</span>
                <CoralBadge>Package</CoralBadge>
              </div>
              <h3 className="uppercase font-bold text-lg md:text-xl">{p.title}</h3>
              <p className="mt-3 text-sm text-graphite leading-relaxed">{p.body}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <SectionHeader title="Example tour: view a full itinerary" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {TOURS.map((t, i) => (
          <Reveal key={t.slug} delay={(i % 3) * 80}>
            <TourCard tour={t} />
          </Reveal>
        ))}
      </div>

      <div className="p-6 md:p-12 bg-ink">
        <ContactForm
          title="Book a tour package"
          fields={[
            { name: "name", label: "Name", required: true },
            { name: "email", label: "Email", type: "email", required: true },
            { name: "city", label: "City" },
            { name: "package", label: "Package (4h / 8h / 2d / 3d)" },
            { name: "date", label: "Preferred date", type: "date" },
            { name: "group", label: "Group size" },
            { name: "message", label: "Anything else?", textarea: true, full: true },
          ]}
          submitLabel="Request package"
        />
      </div>
    </Layout>
  );
}