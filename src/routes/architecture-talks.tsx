import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, LoadingState, ErrorState } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { useTestimonials } from "@/hooks/use-api";

export const Route = createFileRoute("/architecture-talks")({
  head: () => ({
    meta: [
      { title: "Architecture Talks — Presentations by Local Professionals · Artchitectours" },
      {
        name: "description",
        content:
          "Add a presentation or talk by a local architecture or design professional to your trip or guided tour, with simultaneous translation available.",
      },
    ],
  }),
  component: Page,
});

function Page() {
  const { data, isLoading, isError } = useTestimonials({ tag: "talks" });
  const testimonials = data?.data ?? [];

  return (
    <Layout>
      <PageTitle
        eyebrow="· Talks"
        title="Architecture talks & presentations"
        intro="Add a high added-value component to your architecture, urbanism or design trip or guided tour. Our team searches our local network to select the best professional of the construction or design sector to bring a professional presentation to your group."
      />
      <div className="border-b-2 border-ink px-6 md:px-12 py-8 md:py-10">
        <p className="max-w-3xl text-sm md:text-base leading-relaxed text-graphite">
          An introductory presentation or talk by an architecture or design professional at the
          beginning of the activities will focus the group on the desired topic and help bring out
          the best of your guided visit. We offer simultaneous translation and interpretation
          services, so language is never a reason to renounce the best speaker.
        </p>
      </div>
      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState />
      ) : (
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 border-b-2 border-ink">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="border-2 border-ink -m-[1px] p-8 md:p-10 min-h-[200px] flex flex-col justify-between"
              >
                <p className="text-sm md:text-base leading-relaxed italic">"{t.quote}"</p>
                <p className="mt-5 text-xs uppercase tracking-widest text-graphite">
                  {t.authorName}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      )}
      <div className="p-6 md:p-12">
        <ContactForm
          title="Add a talk to my tour"
          formType="talk"
          fields={[
            { name: "name", label: "Name", required: true },
            { name: "email", label: "Email", type: "email", required: true },
            { name: "city", label: "City / destination", required: true },
            { name: "date", label: "Date", type: "date" },
            { name: "message", label: "Topic / message", textarea: true, full: true },
          ]}
          submitLabel="Request proposal"
        />
      </div>
    </Layout>
  );
}
