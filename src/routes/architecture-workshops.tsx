import { createFileRoute } from "@tanstack/react-router";
import { localizedSeo } from "@/lib/seo-i18n";
import { buildHead } from "@/lib/seo";
import { Layout } from "@/components/site/Layout";
import { LoadingState, ErrorState } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { useLanguage } from "../lib/i18n";
import { useTestimonials, useCmsPage, getCmsSection } from "@/hooks/use-api";

export const Route = createFileRoute("/architecture-workshops")({
  head: () =>
    buildHead({
      ...localizedSeo("architecture-workshops", {
        title: "Architecture Workshops — Hands-On Courses · Artchitectours",
        description:
          "Educational architecture workshops for students or the general public, led by local architects, from a 4-hour session to 2-3 day courses.",
      }),
      rawTitle: true,
      path: "/architecture-workshops",
    }),
  component: Page,
});

function Page() {
  const { t } = useLanguage();
  const cmsPageQuery = useCmsPage("workshops");
  const pageData = cmsPageQuery.data;

  const heroSection = getCmsSection(pageData, "hero");
  const section1 = getCmsSection(pageData, "section1");
  const section2 = getCmsSection(pageData, "section2");
  const testimonialSection = getCmsSection(pageData, "testimonial");

  const {
    data: testimonialData,
    isLoading: isTestimonialsLoading,
    isError: isTestimonialsError,
  } = useTestimonials({ tag: "workshops" });
  const testimonials = testimonialData?.data ?? [];

  const headline = heroSection?.title || t("workshops.title");

  const img1 = section1?.image_url || undefined;
  const s1Paragraphs = section1?.body
    ? section1.body.split(/\n\s*\n/)
    : [t("workshops.p1"), t("workshops.p2")];

  const img2 = section2?.image_url || undefined;
  const s2Paragraphs = section2?.body
    ? section2.body.split(/\n\s*\n/)
    : [t("workshops.p3"), t("workshops.p4")];

  const testimonialQuote = testimonialSection?.body;
  const testimonialAuthor = testimonialSection?.title;

  const isLoading = isTestimonialsLoading || cmsPageQuery.isLoading;
  const isError = isTestimonialsError || cmsPageQuery.isError;

  return (
    <Layout
      breadcrumbs={[
        { label: t("nav.events", "Events"), to: "/events" },
        { label: t("tours.workshops_badge", "Workshops") },
      ]}
      backFallback="/events"
    >
      {/* Page Title (Left Aligned with px-10) */}
      <div className="relative border-b-2 border-ink bg-paper px-6 md:px-10 pt-10 pb-6 md:pb-8">
        <div className="w-full">
          <h1 className="uppercase font-bold tracking-tight text-3xl md:text-5xl lg:text-6xl leading-[1.05] text-ink">
            {headline}
          </h1>
        </div>
      </div>

      {/* Section 1: Explain Us (Light Background) */}
      <Reveal
        as="section"
        className="border-b-2 border-ink bg-paper text-ink px-6 md:px-10 py-8 md:py-12 flex items-center min-h-[300px]"
      >
        <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          <div className="border-2 border-ink bg-paper w-full max-w-full aspect-[4/3] mx-auto overflow-hidden shadow-sm md:col-span-4">
            <img
              src={img1}
              alt="Architecture Workshop Activity"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="font-mono text-xs md:text-sm leading-relaxed text-graphite space-y-6 text-justify flex flex-col justify-center md:col-span-8">
            <h2 className="text-xs uppercase tracking-[0.2em] text-graphite/70 not-italic">
              · How Our Workshops Work
            </h2>
            {s1Paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Section 2: motivating teamwork & daily life (Dark Background) */}
      <Reveal
        as="section"
        className="border-b-2 border-ink bg-[#383838] text-white px-6 md:px-10 py-8 md:py-12 flex items-center min-h-[300px]"
      >
        <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          <div className="font-mono text-xs md:text-sm leading-relaxed text-paper/85 space-y-6 order-2 md:order-1 text-justify flex flex-col justify-center md:col-span-8">
            <h2 className="text-xs uppercase tracking-[0.2em] text-paper/60 not-italic">
              · Team-Building Through Design
            </h2>
            {s2Paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
          <div className="border-2 border-ink bg-paper w-full max-w-full aspect-[4/3] mx-auto overflow-hidden shadow-sm order-1 md:order-2 md:col-span-4">
            <img
              src={img2}
              alt="Architecture Workshop Prototype Model"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </Reveal>

      {/* Testimonials */}
      {testimonialQuote ? (
        <Reveal
          as="section"
          className="border-b-2 border-ink p-8 md:p-10 bg-paper text-ink px-6 md:px-10"
        >
          <div className="max-w-5xl mx-auto w-full font-mono">
            <p className="text-sm md:text-base leading-relaxed italic text-graphite">
              "{testimonialQuote}"
            </p>
            {testimonialAuthor && (
              <p className="mt-5 text-xs uppercase tracking-widest text-ink font-bold">
                {testimonialAuthor}
              </p>
            )}
          </div>
        </Reveal>
      ) : isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState />
      ) : (
        testimonials.map((testimonial) => (
          <Reveal
            key={testimonial.id}
            as="section"
            className="border-b-2 border-ink p-8 md:p-10 bg-paper text-ink px-6 md:px-10"
          >
            <div className="max-w-5xl mx-auto w-full font-mono">
              <p className="text-sm md:text-base leading-relaxed italic text-graphite">
                "{testimonial.quote}"
              </p>
              <p className="mt-5 text-xs uppercase tracking-widest text-ink font-bold">
                {testimonial.authorName}
              </p>
            </div>
          </Reveal>
        ))
      )}

      {/* Contact Form Section */}
      <Reveal as="section" className="bg-paper text-ink py-6 md:py-8 px-6 md:px-10">
        <div className="max-w-3xl mx-auto w-full">
          <ContactForm
            title="Request your architecture workshop"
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
      </Reveal>
    </Layout>
  );
}
