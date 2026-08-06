import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, LoadingState, ErrorState } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { useLanguage } from "../lib/i18n";
import { usePageGallery, useTestimonials } from "@/hooks/use-api";

import workshopsImg from "@/assets/workshops.jpg";
import reviewGroupImg from "@/assets/review-group.jpg";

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
  const { t } = useLanguage();
  const { data: galleryData } = usePageGallery("architecture-workshops");
  const images = galleryData?.images ?? [];

  const { data: testimonialData, isLoading, isError } = useTestimonials({ tag: "workshops" });
  const testimonials = testimonialData?.data ?? [];

  const img1 = images[0] || workshopsImg;
  const img2 = images[1] || reviewGroupImg;

  return (
    <Layout>
      <PageTitle title={t("workshops.title")} />

      {/* Section 1: Explain Us (Light Background) */}
      <Reveal as="section" className="border-b-2 border-ink bg-paper text-ink">
        <div className="w-full px-6 md:px-12 py-6 md:py-8 grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-12 items-center">
          <div className="md:col-span-1 border-2 border-ink bg-paper aspect-[4/3] w-full max-w-[240px] overflow-hidden shadow-sm mx-auto">
            <img
              src={img1}
              alt="Architecture Workshop Activity"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-4 font-mono text-xs md:text-sm leading-relaxed text-graphite space-y-6">
            <p>{t("workshops.p1")}</p>
            <p>{t("workshops.p2")}</p>
          </div>
        </div>
      </Reveal>

      {/* Section 2: motivating teamwork & daily life (Dark Background) */}
      <Reveal as="section" className="border-b-2 border-ink bg-[#383838] text-white">
        <div className="w-full px-6 md:px-12 py-6 md:py-8 grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-12 items-center">
          <div className="md:col-span-4 font-mono text-xs md:text-sm leading-relaxed text-paper/85 space-y-6 order-2 md:order-1">
            <p>{t("workshops.p3")}</p>
            <p>{t("workshops.p4")}</p>
          </div>
          <div className="md:col-span-1 border-2 border-ink bg-paper aspect-[4/3] w-full max-w-[240px] overflow-hidden shadow-sm order-1 md:order-2 mx-auto">
            <img
              src={img2}
              alt="Architecture Workshop Prototype Model"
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
        testimonials.map((testimonial) => (
          <Reveal
            key={testimonial.id}
            as="section"
            className="border-b-2 border-ink p-8 md:p-10 bg-graphite text-paper"
          >
            <p className="text-sm md:text-base leading-relaxed italic">"{testimonial.quote}"</p>
            <p className="mt-5 text-xs uppercase tracking-widest opacity-80">
              {testimonial.authorName}
            </p>
          </Reveal>
        ))
      )}

      {/* Contact Form Section */}
      <Reveal as="section" className="bg-paper text-ink py-6 md:py-8">
        <div className="w-full px-6 md:px-12">
          <ContactForm
            title={t("workshops.form_title")}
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
            submitLabel={t("workshops.submit")}
          />
        </div>
      </Reveal>
    </Layout>
  );
}
