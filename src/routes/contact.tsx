import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Tell Us Your Architectural Tour Idea · Artchitectours" },
      { name: "description", content: "Contact Artchitectours. Email, phone, Skype and business hours. Tell us your architectural tour idea." },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Layout>
      <PageTitle
        eyebrow="· Contact"
        title="Tell us your architectural tour idea"
        intro="We reply within 24 hours. Send us the city, the group and the dates — our architect team will come back with a proposal."
      />
      <div className="grid grid-cols-1 lg:grid-cols-3">
        <div className="lg:col-span-2 p-6 md:p-12 border-b-2 lg:border-b-0 lg:border-r-2 border-ink">
          <ContactForm
            fields={[
              { name: "name", label: "Name", required: true },
              { name: "email", label: "Email", type: "email", required: true },
              { name: "city", label: "City / destination" },
              { name: "date", label: "Date", type: "date" },
              { name: "message", label: "Your architectural tour idea", textarea: true, full: true, required: true },
            ]}
          />
        </div>
        <aside className="p-6 md:p-12 bg-graphite text-paper">
          <p className="text-xs uppercase tracking-[0.2em] opacity-80">· Reach us</p>
          <ul className="mt-6 space-y-5 text-sm">
            <li>
              <p className="uppercase text-[10px] tracking-widest opacity-70">Mail</p>
              <a href="mailto:info@artchitectours.com" className="block mt-1 underline">info@artchitectours.com</a>
            </li>
            <li>
              <p className="uppercase text-[10px] tracking-widest opacity-70">Phone</p>
              <p className="mt-1">+34 933 000 000</p>
            </li>
            <li>
              <p className="uppercase text-[10px] tracking-widest opacity-70">Skype</p>
              <p className="mt-1">artchitectours</p>
            </li>
            <li>
              <p className="uppercase text-[10px] tracking-widest opacity-70">Business hours</p>
              <p className="mt-1">Mon–Fri · 09:00–18:00 CET</p>
            </li>
          </ul>
        </aside>
      </div>
    </Layout>
  );
}