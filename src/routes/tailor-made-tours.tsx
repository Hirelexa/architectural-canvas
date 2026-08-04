import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { useLanguage } from "../lib/i18n";
import { usePageGallery } from "@/hooks/use-api";

import tailorMadeToursImg from "@/assets/tailor-made-tours.jpg";
import reviewGroupImg from "@/assets/review-group.jpg";
import singaporeImg from "@/assets/destinations/singapore.jpg";

export const Route = createFileRoute("/tailor-made-tours")({
  head: () => ({
    meta: [
      { title: "Tailor Made Tours — Custom Architecture Visits · Artchitectours" },
      {
        name: "description",
        content:
          "Customised architecture and design guided visits, adapted to your group, interests and dates.",
      },
    ],
  }),
  component: Page,
});

function Page() {
  const { t } = useLanguage();
  const { data: galleryData } = usePageGallery("tailor-made-tours");
  const images = galleryData?.images ?? [];

  const img1 = images[0] || tailorMadeToursImg;
  const img2 = images[1] || reviewGroupImg;
  const img3 = images[2] || tailorMadeToursImg;
  const img4 = images[3] || singaporeImg;

  return (
    <Layout>
      <PageTitle title="Architecture Tailor Made Tours" />

      {/* Section 1: Explain Us (Light Background) */}
      <Reveal as="section" className="border-b-2 border-ink bg-paper text-ink">
        <div className="w-full px-6 md:px-12 py-6 md:py-8 grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-12 items-center">
          <div className="md:col-span-1 border-2 border-ink bg-paper aspect-[4/3] w-full max-w-[240px] overflow-hidden shadow-sm mx-auto">
            <img
              src={img1}
              alt="Tailor Made Architecture Tours"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-4 font-mono text-xs md:text-sm leading-relaxed text-graphite space-y-6">
            <p>{t("tailor.p1")}</p>
            <p>{t("tailor.p2")}</p>
          </div>
        </div>
      </Reveal>

      {/* Section 2: Our Tours & Agency (Dark Background) */}
      <Reveal as="section" className="border-b-2 border-ink bg-[#383838] text-white">
        <div className="w-full px-6 md:px-12 py-6 md:py-8 grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-12 items-center">
          <div className="md:col-span-4 font-mono text-xs md:text-sm leading-relaxed text-paper/85 space-y-6 order-2 md:order-1">
            <p>{t("tailor.p3")}</p>
            <p>{t("tailor.p4")}</p>
          </div>
          <div className="md:col-span-1 border-2 border-ink bg-paper aspect-[4/3] w-full max-w-[240px] overflow-hidden shadow-sm order-1 md:order-2 mx-auto">
            <img
              src={img2}
              alt="Custom Planning Group Photo"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </Reveal>

      {/* Section 3: Architecture Competitions (Light Background) */}
      <Reveal as="section" className="border-b-2 border-ink bg-paper text-ink">
        <div className="w-full px-6 md:px-12 py-6 md:py-8 grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-12 items-center">
          <div className="md:col-span-1 border-2 border-ink bg-paper aspect-[4/3] w-full max-w-[240px] overflow-hidden shadow-sm mx-auto">
            <img
              src={img3}
              alt="Support to Architecture Competitions"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-4 font-mono text-xs md:text-sm leading-relaxed text-graphite">
            <h2 className="font-mono font-bold text-sm md:text-base uppercase tracking-wider text-ink mb-4">
              {t("tailor.competition_title")}
            </h2>
            <p>{t("tailor.competition_p")}</p>
          </div>
        </div>
      </Reveal>

      {/* Section 4: Why Choose Us (Dark Background) */}
      <Reveal as="section" className="border-b-2 border-ink bg-[#383838] text-white">
        <div className="w-full px-6 md:px-12 py-6 md:py-8 grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-12 items-center">
          <div className="md:col-span-4 font-mono text-xs md:text-sm leading-relaxed text-paper/85 order-2 md:order-1">
            <h2 className="font-mono font-bold text-sm md:text-base uppercase tracking-wider text-white mb-6">
              Why choose a tailor made tour?
            </h2>
            <ul className="space-y-4">
              <li className="flex items-center gap-3">
                <span className="text-lg">🗺️</span>
                <span>Around your interests</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-lg">🏛️</span>
                <span>Exclusive architecture access</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-lg">🙋‍♂️</span>
                <span>Local architect guide</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-lg">⏱️</span>
                <span>Flexible duration</span>
              </li>
            </ul>
          </div>
          <div className="md:col-span-1 border-2 border-ink bg-paper aspect-[4/3] w-full max-w-[240px] overflow-hidden shadow-sm order-1 md:order-2 mx-auto">
            <img
              src={img4}
              alt="Singapore Architecture Group Photo"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </Reveal>

      {/* Section 5: The Contact Form (Light Background) */}
      <Reveal as="section" className="bg-paper text-ink py-6 md:py-8">
        <div className="w-full px-6 md:px-12">
          <ContactForm
            title={t("tailor.form_title")}
            formType="tailor-made"
            fields={[
              { name: "firstName", label: "First name", required: true },
              { name: "lastName", label: "Last name", required: true },
              { name: "email", label: "Email", type: "email", required: true },
              { name: "phone", label: "Phone", type: "tel" },
              { name: "destination", label: "City / destination", required: true },
              { name: "groupSize", label: "Group size", type: "number", required: true },
              { name: "date", label: "Date", type: "date" },
              { name: "duration", label: "Duration (hours / days)" },
              {
                name: "interests",
                label: "Interests (contemporary, modernism, urbanism, landscape, interiors...)",
                full: true,
              },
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
            submitLabel={t("tailor.submit")}
          />
        </div>
      </Reveal>
    </Layout>
  );
}
