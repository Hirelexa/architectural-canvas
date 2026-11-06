import { createFileRoute } from "@tanstack/react-router";
import { localizedSeo } from "@/lib/seo-i18n";
import { buildHead } from "@/lib/seo";
import { Layout } from "@/components/site/Layout";
import { LoadingState, ErrorState } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { useLanguage } from "../lib/i18n";
import { useTestimonials, useCmsPage, getCmsSection } from "@/hooks/use-api";

export const Route = createFileRoute("/architecture-talks")({
  head: () =>
    buildHead({
      ...localizedSeo("architecture-talks", {
        title: "Architecture Talks by Local Professionals · Artchitectours",
        description:
          "Add a presentation or talk by a local architecture or design professional to your trip or guided tour, with simultaneous translation available.",
      }),
      rawTitle: true,
      path: "/architecture-talks",
    }),
  component: Page,
});

function Page() {
  const { t } = useLanguage();
  const cmsPageQuery = useCmsPage("talks");
  const pageData = cmsPageQuery.data;

  const heroSection = getCmsSection(pageData, "hero");
  const section1 = getCmsSection(pageData, "section1");
  const section2 = getCmsSection(pageData, "section2");
  const testimonial1 = getCmsSection(pageData, "testimonial1");
  const testimonial2 = getCmsSection(pageData, "testimonial2");

  const {
    data: testimonialData,
    isLoading: isTestimonialsLoading,
    isError: isTestimonialsError,
  } = useTestimonials({ tag: "talks" });
  const dbTestimonials = testimonialData?.data ?? [];

  const headline = heroSection?.title || t("talks.title");

  const img1 = section1?.image_url || undefined;
  const s1Paragraphs = section1?.body
    ? section1.body.split(/\n\s*\n/)
    : [t("talks.p1"), t("talks.p2")];

  const img2 = section2?.image_url || undefined;
  const s2Paragraphs = section2?.body
    ? section2.body.split(/\n\s*\n/)
    : [t("talks.p3"), t("talks.p4"), t("talks.p5")];

  const hasCmsTestimonials = !!(testimonial1?.body || testimonial2?.body);
  const testimonials = hasCmsTestimonials
    ? [
        ...(testimonial1?.body
          ? [{ id: "t1", quote: testimonial1.body, authorName: testimonial1.title || "" }]
          : []),
        ...(testimonial2?.body
          ? [{ id: "t2", quote: testimonial2.body, authorName: testimonial2.title || "" }]
          : []),
      ]
    : dbTestimonials;

  const isLoading = isTestimonialsLoading || cmsPageQuery.isLoading;
  const isError = isTestimonialsError || cmsPageQuery.isError;

  return (
    <Layout
      breadcrumbs={[
        { label: t("nav.events", "Events"), to: "/events" },
        { label: t("tours.talks_badge", "Architecture Talks") },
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
              alt="Architecture Talk Presenter"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="font-mono text-xs md:text-sm leading-relaxed text-graphite space-y-6 text-justify flex flex-col justify-center md:col-span-8">
            <h2 className="text-xs uppercase tracking-[0.2em] text-graphite/70 not-italic">
              · What an Architecture Talk Includes
            </h2>
            {s1Paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Section 2: Concrete topics & Introductory presentation (Dark Background) */}
      <Reveal
        as="section"
        className="border-b-2 border-ink bg-[#383838] text-white px-6 md:px-10 py-8 md:py-12 flex items-center min-h-[300px]"
      >
        <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          <div className="font-mono text-xs md:text-sm leading-relaxed text-paper/85 space-y-6 order-2 md:order-1 text-justify flex flex-col justify-center md:col-span-8">
            <h2 className="text-xs uppercase tracking-[0.2em] text-paper/60 not-italic">
              · Topics &amp; Presentation Formats
            </h2>
            {s2Paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
          <div className="border-2 border-ink bg-paper w-full max-w-full aspect-[4/3] mx-auto overflow-hidden shadow-sm order-1 md:order-2 md:col-span-4">
            <img
              src={img2}
              alt="Architecture Talks Audience"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </Reveal>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <Reveal className="bg-paper border-b-2 border-ink px-6 md:px-10 py-8">
          <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 bg-paper border-2 border-ink">
            {testimonials.map((testimonial) => (
              <div
                key={testimonial.id}
                className="border-2 border-ink -m-[1.5px] p-8 md:p-10 min-h-[200px] flex flex-col justify-between font-mono text-justify"
              >
                <p className="text-sm md:text-base leading-relaxed italic text-graphite">
                  "{testimonial.quote}"
                </p>
                <p className="mt-5 text-xs uppercase tracking-widest text-ink font-bold">
                  {testimonial.authorName}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      )}

      {/* Contact Form Section */}
      <Reveal as="section" className="bg-paper text-ink py-6 md:py-8 px-6 md:px-10">
        <div className="max-w-3xl mx-auto w-full">
          <ContactForm
            title="Request your architecture talk"
            formType="talk"
            fields={[
              { name: "firstName", label: "First name", required: true },
              { name: "lastName", label: "Last name", required: true },
              { name: "email", label: "Email", type: "email", required: true },
              { name: "phone", label: "Phone", type: "tel" },
              { name: "destination", label: "City / destination", required: true },
              { name: "groupSize", label: "Group size", type: "number", required: true },
              { name: "date", label: "Date", type: "date" },
              { name: "duration", label: "Duration (4h / 2-3 days)" },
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
      </Reveal>
    </Layout>
  );
}
