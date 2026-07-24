import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";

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
      <PageTitle
        eyebrow="· Tailor Made"
        title="Custom architecture tours designed with you"
        intro="Explain us the idea or objective you want to obtain with your guided tour, and depending on the city and the available time, our architect-guides will design a tailor made tour. We can also arrange interior visits in public or private buildings that would not otherwise be accessible."
      />
      <div className="border-b-2 border-ink px-6 md:px-12 py-8 md:py-10">
        <p className="max-w-3xl text-sm md:text-base leading-relaxed text-graphite">
          Our tours with architects are private and customised for each client — we do not offer
          programmed tours. The proposed itineraries are ideas for routes in each city; we
          personalise everything according to your preferences and interests. We kindly ask for
          advance notice, as we're unable to accommodate last-minute requests.
        </p>
        <p className="mt-4 max-w-3xl text-sm md:text-base leading-relaxed text-graphite">
          Planning an architecture competition? A good idea is to explore and study the field and
          the relevant topics involved during the preparatory works — contact us and we will support
          you.
        </p>
      </div>
      <div className="p-6 md:p-12">
        <ContactForm
          title="Design my tailor made tour"
          formType="tailor-made"
          fields={[
            { name: "name", label: "Name", required: true },
            { name: "email", label: "Email", type: "email", required: true },
            { name: "city", label: "City / destination", required: true },
            { name: "group", label: "Group size", apiField: "groupSize" },
            { name: "date", label: "Date", type: "date" },
            { name: "duration", label: "Duration (hours / days)" },
            {
              name: "interests",
              label: "Interests (contemporary, modernism, urbanism, landscape, interiors…)",
              full: true,
            },
            { name: "message", label: "Message", textarea: true, full: true },
          ]}
          submitLabel="Request proposal"
        />
      </div>
    </Layout>
  );
}
