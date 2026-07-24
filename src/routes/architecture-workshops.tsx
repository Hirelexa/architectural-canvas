import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, LoadingState, ErrorState } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { useTestimonials } from "@/hooks/use-api";

export const Route = createFileRoute("/architecture-workshops")({
  head: () => ({
    meta: [
      { title: "Architecture Workshops — Educational Workshops · Artchitectours" },
      {
        name: "description",
        content:
          "Educational architecture workshops for students or the general public, led by local architects, from a 4-hour session to 2-3 day courses.",
      },
    ],
  }),
  component: Page,
});

function Page() {
  const { data, isLoading, isError } = useTestimonials({ tag: "workshops" });
  const testimonials = data?.data ?? [];

  return (
    <Layout>
      <PageTitle
        eyebrow="· Workshops"
        title="Educational architecture workshops"
        intro="Workshops for students or the general public to learn the fundamentals of architecture and capture the architectonic focus of each building or activity — a strong incentive that motivates teamwork and brings groups together."
      />
      <div className="border-b-2 border-ink px-6 md:px-12 py-8 md:py-10">
        <p className="max-w-3xl text-sm md:text-base leading-relaxed text-graphite">
          We design your workshop in architecture and design with local universities, from a mini
          one of 4 hours to courses of 2-3 days. These workshops put students in contact with local
          ones, providing training that in some cases can count as study credit at their home
          university.
        </p>
      </div>
      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState />
      ) : (
        testimonials.map((t) => (
          <Reveal
            key={t.id}
            as="section"
            className="border-b-2 border-ink p-8 md:p-10 bg-graphite text-paper"
          >
            <p className="text-sm md:text-base leading-relaxed italic">"{t.quote}"</p>
            <p className="mt-5 text-xs uppercase tracking-widest opacity-80">{t.authorName}</p>
          </Reveal>
        ))
      )}
      <div className="p-6 md:p-12">
        <ContactForm
          title="Design my architecture workshop"
          formType="workshop"
          fields={[
            { name: "name", label: "Name", required: true },
            { name: "email", label: "Email", type: "email", required: true },
            { name: "city", label: "City / destination", required: true },
            { name: "group", label: "Group size", apiField: "groupSize" },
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
