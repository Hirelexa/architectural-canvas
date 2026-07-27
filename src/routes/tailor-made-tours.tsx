import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { ReferenceGallery } from "@/components/site/ReferenceGallery";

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
  return (
    <Layout>
      <Reveal as="section" className="border-b-2 border-ink px-6 md:px-12 py-12 md:py-16 bg-paper text-ink">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl md:text-4xl lg:text-5xl text-center font-normal uppercase tracking-wide text-ink mb-12">
            TAILOR MADE TOURS
          </h1>
          
          <div className="space-y-6 text-sm md:text-base leading-relaxed text-graphite">
            <p>
              Explain us the idea or objective you want to obtain doing the <strong>guided tour</strong> with our <strong>architect guide</strong> depending on the city where you are travelling and we will create <strong>tailor made tours</strong> depending on the available time for the <strong>architecture or design guided tour</strong>.
            </p>
            <p>
              In case of being interested, we can arrange <strong>interior visits</strong> in public or private buildings in which someone travelling on their own could not be able to visit without Artchitectours’ help.
            </p>
            <p>
              Our <strong>architecture tailor made tours and design guided visits</strong> are carefully planned in order to adapt to each group in particular: from the <strong>appropriate architecture guide</strong> assignment until the rest breaks, the type of transportation, etc.
            </p>
            <p>
              As a travel agency we offer restaurants, transportation, tickets, extras, hotels... to make of your guided visit a complete experience for the senses.
            </p>
            <h2 className="text-xl md:text-2xl font-normal uppercase text-ink pt-4">
              Support to architecture competitions
            </h2>
            <p>
              In case of planning an architecture competition, a good idea is to explore and study the field and the relevant topics involved during the preparatory works. Contact us and we will support you.
            </p>
          </div>
        </div>
      </Reveal>
      <ReferenceGallery pageSlug="tailor-made-tours" />
      <div className="p-6 md:p-12">
        <ContactForm
          title="Design my tailor made tour"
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
              label: "Interests (contemporary, modernism, urbanism, landscape, interiors…)",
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
          submitLabel="Request proposal"
        />
      </div>
    </Layout>
  );
}
