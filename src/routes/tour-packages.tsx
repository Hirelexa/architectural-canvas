import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { useLanguage } from "../lib/i18n";
import { useCmsPage, getCmsSection } from "@/hooks/use-api";

import barcelonaImg from "@/assets/destinations/barcelona.jpg";
import lyonImg from "@/assets/destinations/lyon.jpg";
import brasiliaImg from "@/assets/destinations/brasilia.jpg";
import tokyoImg from "@/assets/destinations/tokyo.jpg";

export const Route = createFileRoute("/tour-packages")({
  head: () => ({
    meta: [
      { title: "Tour Packages — 4h, 8h, 2-Day & 3-Day Architecture Tours · Artchitectours" },
      {
        name: "description",
        content:
          "Choose a 4-hour, 8-hour, 2-day or 3-day guided architecture tour package led by architects.",
      },
    ],
  }),
  component: Page,
});

function Page() {
  const { t } = useLanguage();
  const cmsPageQuery = useCmsPage("tour-packages");
  const introCms = getCmsSection(cmsPageQuery.data, "intro");
  const heading = introCms?.title || "Tour Packages";
  const intro =
    introCms?.body ||
    "We offer a selection of carefully designed architecture tour itineraries with standard durations of 4 or 8 hours. Each tour can be tailored to your group's size, interests, and schedule, ensuring a personalized experience. For longer stays, our itineraries can also be combined to create multi-day architecture journeys.";

  return (
    <Layout>
      {/* Page Title & Description */}
      <Reveal as="div" className="w-full px-6 md:px-12 py-6 md:py-8 border-b-2 border-ink">
        <div className="max-w-5xl mx-auto w-full">
          <h1 className="font-bold text-2xl md:text-3xl uppercase tracking-wider mb-6">
            {heading}
          </h1>
          <p className="font-mono text-xs md:text-sm leading-relaxed text-graphite max-w-4xl text-justify">
            {intro}
          </p>
        </div>
      </Reveal>

      {/* Itineraries Header Banner */}
      <div className="bg-ink text-paper px-6 py-3 border-b-2 border-ink">
        <div className="max-w-5xl mx-auto w-full flex items-center justify-between uppercase font-bold text-sm tracking-wider">
          <span>Itineraries</span>
          <Link
            to="/tours-display"
            className="hover:text-coral transition-colors flex items-center gap-1.5"
          >
            See All <span className="text-base">→</span>
          </Link>
        </div>
      </div>

      {/* Checkerboard Grid */}
      <div className="bg-paper border-b-2 border-ink px-6 md:px-12 py-8">
        <div className="max-w-5xl mx-auto w-full grid grid-cols-2 md:grid-cols-4 bg-ink gap-[2px] border-2 border-ink">
        {/* Row 1 */}
        {/* Barcelona */}
        <Link
          to="/tour/$slug"
          params={{ slug: "barcelona---21st-century-urbanism-spaces-for-people-18209" }}
          className="relative aspect-[4/3] w-full overflow-hidden bg-paper group cursor-pointer block"
        >
          <img
            src={barcelonaImg}
            alt="Barcelona Tour"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/20 transition-colors p-4">
            <span className="bg-coral text-white font-mono text-[9px] md:text-xs font-bold px-3 py-2 uppercase tracking-wider text-center max-w-[90%] leading-snug rounded shadow-md whitespace-pre-line">
              {"Barcelona\n21st Century\nUrbanism: Spaces\nfor People"}
            </span>
          </div>
        </Link>
        {/* Empty */}
        <div className="aspect-[4/3] w-full bg-[#f4f4f4]" />
        {/* Lyon */}
        <Link
          to="/tour/$slug"
          params={{ slug: "lyon---confluence-phase-2---wwf-zero-carbon-11178" }}
          className="relative aspect-[4/3] w-full overflow-hidden bg-paper group cursor-pointer block"
        >
          <img
            src={lyonImg}
            alt="Lyon Tour"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/20 transition-colors p-4">
            <span className="bg-coral text-white font-mono text-[9px] md:text-xs font-bold px-3 py-2 uppercase tracking-wider text-center max-w-[90%] leading-snug rounded shadow-md whitespace-pre-line">
              {"Lyon\nConfluence Phase\n2 - WWF Zero\nCarbon"}
            </span>
          </div>
        </Link>
        {/* Empty */}
        <div className="aspect-[4/3] w-full bg-[#f4f4f4]" />

        {/* Row 2 */}
        {/* Empty */}
        <div className="aspect-[4/3] w-full bg-[#f4f4f4]" />
        {/* Brasilia */}
        <Link
          to="/tour/$slug"
          params={{ slug: "brasilia---axis-and-monumental-modernism-10642" }}
          className="relative aspect-[4/3] w-full overflow-hidden bg-paper group cursor-pointer block"
        >
          <img
            src={brasiliaImg}
            alt="Brasilia Tour"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/20 transition-colors p-4">
            <span className="bg-coral text-white font-mono text-[9px] md:text-xs font-bold px-3 py-2 uppercase tracking-wider text-center max-w-[90%] leading-snug rounded shadow-md whitespace-pre-line">
              {"Brasilia\nAxis and\nMonumental\nModernism"}
            </span>
          </div>
        </Link>
        {/* Empty */}
        <div className="aspect-[4/3] w-full bg-[#f4f4f4]" />
        {/* Tokyo */}
        <Link
          to="/tour/$slug"
          params={{ slug: "tokyo---sejima-route-a-journey-through-transparent-tokyo-19526" }}
          className="relative aspect-[4/3] w-full overflow-hidden bg-paper group cursor-pointer block"
        >
          <img
            src={tokyoImg}
            alt="Tokyo Tour"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/20 transition-colors p-4">
            <span className="bg-coral text-white font-mono text-[9px] md:text-xs font-bold px-3 py-2 uppercase tracking-wider text-center max-w-[90%] leading-snug rounded shadow-md whitespace-pre-line">
              {"Tokyo\nContemporary\nArchitecture"}
            </span>
          </div>
        </Link>

        {/* Row 3 */}
        {/* Barcelona */}
        <Link
          to="/tour/$slug"
          params={{ slug: "barcelona---21st-century-urbanism-spaces-for-people-18209" }}
          className="relative aspect-[4/3] w-full overflow-hidden bg-paper group cursor-pointer block"
        >
          <img
            src={barcelonaImg}
            alt="Barcelona Tour"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/20 transition-colors p-4">
            <span className="bg-coral text-white font-mono text-[9px] md:text-xs font-bold px-3 py-2 uppercase tracking-wider text-center max-w-[90%] leading-snug rounded shadow-md whitespace-pre-line">
              {"Barcelona\n21st Century\nUrbanism: Spaces\nfor People"}
            </span>
          </div>
        </Link>
        {/* Empty */}
        <div className="aspect-[4/3] w-full bg-[#f4f4f4]" />
        {/* Lyon */}
        <Link
          to="/tour/$slug"
          params={{ slug: "lyon---confluence-phase-2---wwf-zero-carbon-11178" }}
          className="relative aspect-[4/3] w-full overflow-hidden bg-paper group cursor-pointer block"
        >
          <img
            src={lyonImg}
            alt="Lyon Tour"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/20 transition-colors p-4">
            <span className="bg-coral text-white font-mono text-[9px] md:text-xs font-bold px-3 py-2 uppercase tracking-wider text-center max-w-[90%] leading-snug rounded shadow-md whitespace-pre-line">
              {"Lyon\nConfluence Phase\n2 - WWF Zero\nCarbon"}
            </span>
          </div>
        </Link>
        {/* Empty */}
        </div>
      </div>

      {/* Contact Form Section */}
      <Reveal as="section" className="bg-paper text-ink py-6 md:py-8 px-6 md:px-12">
        <div className="max-w-3xl mx-auto w-full">
          <ContactForm
            title="Request your tour"
            formType="tour-package"
            fields={[
              { name: "firstName", label: "First name", required: true },
              { name: "lastName", label: "Last name", required: true },
              { name: "email", label: "Email", type: "email", required: true },
              { name: "phone", label: "Phone", type: "tel" },
              { name: "destination", label: "City / destination", required: true },
              { name: "groupSize", label: "Group size", type: "number", required: true },
              { name: "packageType", label: "Package (4h / 8h / 2d / 3d)", required: true },
              { name: "date", label: "Preferred date", type: "date" },
              { name: "message", label: "Anything else?", textarea: true, full: true },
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
            submitLabel="Request package"
          />
        </div>
      </Reveal>
    </Layout>
  );
}
