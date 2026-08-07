import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, LoadingState, ErrorState } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { useLanguage } from "../lib/i18n";
import { usePageGallery, useTestimonials } from "@/hooks/use-api";

import architectureTalksImg from "@/assets/about15.jpeg";
import reviewGroupImg from "@/assets/about8.jpeg";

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
  const { t } = useLanguage();
  const { data: galleryData } = usePageGallery("architecture-talks");
  const images = galleryData?.images ?? [];

  const { data: testimonialData, isLoading, isError } = useTestimonials({ tag: "talks" });
  const testimonials = testimonialData?.data ?? [];

  const img1 = images[0] || architectureTalksImg;
  const img2 = images[1] || reviewGroupImg;

  return (
    <Layout>
      {/* Page Title (Left Aligned with px-10) */}
      <div className="relative border-b-2 border-ink bg-paper px-6 md:px-10 pt-10 pb-6 md:pb-8">
        <div className="w-full">
          <h1 className="uppercase font-bold tracking-tight text-3xl md:text-5xl lg:text-6xl leading-[1.05] text-ink">
            {t("talks.title")}
          </h1>
        </div>
      </div>

      {/* Section 1: Explain Us (Light Background) */}
      <Reveal as="section" className="border-b-2 border-ink bg-paper text-ink px-6 md:px-10 py-6 md:py-0 md:h-[calc((100vh-120px)/2)] min-h-[350px] flex items-center">
        <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center h-full py-6 md:py-10">
          <div className="border-2 border-ink bg-paper h-[220px] sm:h-[280px] md:h-[90%] aspect-[4/3] mx-auto overflow-hidden shadow-sm md:col-span-4">
            <img
              src={img1}
              alt="Architecture Talk Presenter"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="font-mono text-xs md:text-sm leading-relaxed text-graphite space-y-6 text-justify flex flex-col justify-center md:col-span-8">
            <p>{t("talks.p1")}</p>
            <p>{t("talks.p2")}</p>
          </div>
        </div>
      </Reveal>

      {/* Section 2: Concrete topics & Introductory presentation (Dark Background) */}
      <Reveal as="section" className="border-b-2 border-ink bg-[#383838] text-white px-6 md:px-10 py-6 md:py-0 md:h-[calc((100vh-120px)/2)] min-h-[350px] flex items-center">
        <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center h-full py-6 md:py-10">
          <div className="font-mono text-xs md:text-sm leading-relaxed text-paper/85 space-y-6 order-2 md:order-1 text-justify flex flex-col justify-center md:col-span-8">
            <p>{t("talks.p3")}</p>
            <p>{t("talks.p4")}</p>
            <p>{t("talks.p5")}</p>
          </div>
          <div className="border-2 border-ink bg-paper h-[220px] sm:h-[280px] md:h-[90%] aspect-[4/3] mx-auto overflow-hidden shadow-sm order-1 md:order-2 md:col-span-4">
            <img
              src={img2}
              alt="Architecture Talks Audience"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </Reveal>

      {/* Testimonials */}
      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState />
      ) : (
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
