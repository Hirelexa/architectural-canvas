import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, LoadingState, ErrorState } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { useTestimonials } from "@/hooks/use-api";
import { ReferenceGallery } from "@/components/site/ReferenceGallery";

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
      <Reveal as="section" className="border-b-2 border-ink px-6 md:px-12 py-12 md:py-16 bg-paper text-ink">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-normal uppercase tracking-wide text-ink mb-12">
            ARCHITECTURE TALKS
          </h1>
          
          <div className="space-y-6 text-sm md:text-base leading-relaxed text-graphite text-left">
            <p>
              Do you want to add a high added value component to your architecture, urbanism or design trip or guided tour?
            </p>
            <p>
              Our team will search in our local network in order to select the <strong>best professional of the construction or design sector</strong> with guarantees of bringing a high added value to the group during their activities through a <strong>professional presentation</strong>.
            </p>
            <p>
              <strong>Presentations about concrete topics</strong> suggested by our clients or suggested by Artchitectours, done in singular places.
            </p>
            <p>
              An <strong>introductory presentation or talk</strong> by an <strong>architecture or design professional</strong> at the beginning of the activities will focus the group in the desired topic, give key instructions and will help to bring out the best of your architecture guided visit.
            </p>
            <p>
              We offer simultaneous translation service, interpretation, etc. In order not to have to renounce to the the best speaker because of language problems.
            </p>
          </div>
          
          <p className="mt-12 text-sm md:text-base font-normal">
            <Link to="/contact" className="text-coral hover:underline">Contact us</Link> and we will advise you.
          </p>
        </div>
      </Reveal>
      <ReferenceGallery pageSlug="architecture-talks" />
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
            { name: "firstName", label: "First name", required: true },
            { name: "lastName", label: "Last name", required: true },
            { name: "email", label: "Email", type: "email", required: true },
            { name: "phone", label: "Phone", type: "tel" },
            { name: "destination", label: "City / destination", required: true },
            { name: "groupSize", label: "Group size", type: "number", required: true },
            { name: "date", label: "Date", type: "date" },
            { name: "message", label: "Topic / message", textarea: true, full: true },
            {
              name: "subscribeNewsletter",
              label: "Newsletter",
              select: true,
              required: true,
              placeholder: "Choose one option",
              options: [
                { value: "true", label: "Yes, I want to subscribe" },
                { value: "false", label: "No" },
              ],
            },
            {
              name: "language",
              label: "Language",
              select: true,
              required: true,
              placeholder: "Choose one option",
              options: [
                { value: "English", label: "English" },
                { value: "Spanish", label: "Spanish" },
                { value: "French", label: "French" },
                { value: "Portuguese", label: "Portuguese" },
                { value: "Other", label: "Other" },
              ],
            },
          ]}
          submitLabel="Request proposal"
        />
      </div>
    </Layout>
  );
}
