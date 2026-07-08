import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";

export const Route = createFileRoute("/tailor-made-tours")({
  head: () => ({
    meta: [
      { title: "Tailor Made Tours — Custom Architecture Visits · Artchitectours" },
      { name: "description", content: "Customised architecture and design guided visits, adapted to your group, interests and dates." },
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
        intro="Tell us the city, the group and the interests. Our architect-guides design a bespoke route, coordinate access to buildings and adapt the depth of the content to your audience."
      />
      <div className="p-6 md:p-12">
        <ContactForm
          title="Design my tailor made tour"
          fields={[
            { name: "name", label: "Name", required: true },
            { name: "email", label: "Email", type: "email", required: true },
            { name: "city", label: "City / destination", required: true },
            { name: "group", label: "Group size" },
            { name: "date", label: "Date", type: "date" },
            { name: "duration", label: "Duration (hours / days)" },
            { name: "interests", label: "Interests (contemporary, modernism, urbanism, landscape, interiors…)", full: true },
            { name: "message", label: "Message", textarea: true, full: true },
          ]}
          submitLabel="Request proposal"
        />
      </div>
    </Layout>
  );
}