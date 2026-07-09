import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/architecture-workshops")({
  head: () => ({
    meta: [
      { title: "Architecture Workshops — Educational Workshops · Artchitectours" },
      { name: "description", content: "Educational architecture workshops for students or the general public, led by local architects, from a 4-hour session to 2-3 day courses." },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Layout>
      <PageTitle
        eyebrow="· Workshops"
        title="Educational architecture workshops"
        intro="Workshops for students or the general public to learn the fundamentals of architecture and capture the architectonic focus of each building or activity — a strong incentive that motivates teamwork and brings groups together."
      />
      <div className="border-b-2 border-ink px-6 md:px-12 py-8 md:py-10">
        <p className="max-w-3xl text-sm md:text-base leading-relaxed text-graphite">
          We design your workshop in architecture and design with local
          universities, from a mini one of 4 hours to courses of 2-3 days. These
          workshops put students in contact with local ones, providing training
          that in some cases can count as study credit at their home university.
        </p>
      </div>
      <Reveal as="section" className="border-b-2 border-ink p-8 md:p-10 bg-graphite text-paper">
        <p className="text-sm md:text-base leading-relaxed italic">
          "Thank you for your workshop last week, we had a large group of 160
          people and you did a great job with conceptualization, planning,
          logistics and then performing at the park in front of Sagrada Família
          creating those 3 models by groups under the Barcelona sun… fantastic…
          and thanks for the umbrellas!! The interior special visit to Sagrada
          Família combined excellently, congratulations to all 4
          architect-guides."
        </p>
        <p className="mt-5 text-xs uppercase tracking-widest opacity-80">
          Workshop in Barcelona — Consultancy, German Firm
        </p>
      </Reveal>
      <div className="p-6 md:p-12">
        <ContactForm
          title="Design my architecture workshop"
          fields={[
            { name: "name", label: "Name", required: true },
            { name: "email", label: "Email", type: "email", required: true },
            { name: "city", label: "City / destination", required: true },
            { name: "group", label: "Group size" },
            { name: "date", label: "Date", type: "date" },
            { name: "duration", label: "Duration (4h / 2-3 days)" },
            { name: "message", label: "Message", textarea: true, full: true },
          ]}
          submitLabel="Request proposal"
        />
      </div>
    </Layout>
  );
}
