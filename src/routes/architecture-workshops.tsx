import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, LoadingState, ErrorState } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { useTestimonials } from "@/hooks/use-api";
import { ReferenceGallery } from "@/components/site/ReferenceGallery";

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
      <Reveal as="section" className="border-b-2 border-ink px-6 md:px-12 py-12 md:py-16 bg-paper text-ink">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-normal uppercase tracking-wide text-ink mb-12">
            ARCHITECTURE WORKSHOPS
          </h1>
          
          <div className="space-y-6 text-sm md:text-base leading-relaxed text-graphite text-left">
            <p>
              <strong>Educational architecture workshops</strong> for students or for the general public to learn the basic fundamentals of <strong>architecture</strong> and capture the architectonic focus of each building or activity.
            </p>
            <p>
              The <strong>workshops are very useful as an incentive</strong>, motivating teamwork, making people think and collaborate in a manual and intellectual activity can be very positive and make groups come together.
            </p>
            <p>
              Architecture and design are part of our daily life, so participants will remember our workshops in architecture and design for a long time.
            </p>
            <p>
              <strong>Architecture workshops and workshops for students</strong>, we design your <strong>workshop in architecture and desin local universities</strong>, from a mini one of 4 hours until courses of 2-3 days. These workshops put the students in contact with local ones, they provide a training plus needed into de journey and, in some cases, can be valid as study credit in their home university.
            </p>
          </div>
          
          <p className="mt-12 text-sm md:text-base font-normal">
            <Link to="/contact" className="text-coral hover:underline">Contact us</Link> and we will inform you.
          </p>
        </div>
      </Reveal>
      <ReferenceGallery pageSlug="architecture-workshops" />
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
            { name: "firstName", label: "First name", required: true },
            { name: "lastName", label: "Last name", required: true },
            { name: "email", label: "Email", type: "email", required: true },
            { name: "phone", label: "Phone", type: "tel" },
            { name: "destination", label: "City / destination", required: true },
            { name: "groupSize", label: "Group size", type: "number", required: true },
            { name: "date", label: "Date", type: "date" },
            { name: "duration", label: "Duration (4h / 2-3 days)" },
            { name: "message", label: "Message", textarea: true, full: true },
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
