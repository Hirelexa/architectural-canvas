import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { ReferenceGallery } from "@/components/site/ReferenceGallery";
import { useLanguage } from "../lib/i18n";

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

  return (
    <Layout>
      <Reveal as="section" className="border-b-2 border-ink px-6 md:px-12 py-12 md:py-16 bg-paper text-ink">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl md:text-4xl lg:text-5xl text-center font-normal uppercase tracking-wide text-ink mb-12">
            {t("tailor.title")}
          </h1>
          
          <div className="space-y-6 text-sm md:text-base leading-relaxed text-graphite">
            <p>
              {t("tailor.p1")}
            </p>
            <p>
              {t("tailor.p2")}
            </p>
            <p>
              {t("tailor.p3")}
            </p>
            <p>
              {t("tailor.p4")}
            </p>
            <h2 className="text-xl md:text-2xl font-normal uppercase text-ink pt-4">
              {t("tailor.competition_title")}
            </h2>
            <p>
              {t("tailor.competition_p")}
            </p>
          </div>
        </div>
      </Reveal>
      <ReferenceGallery pageSlug="tailor-made-tours" />
      <div className="p-6 md:p-12">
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
              label: t("form.label.interests"),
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
    </Layout>
  );
}
