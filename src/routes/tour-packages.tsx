import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Layout } from "@/components/site/Layout";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { ExclusiveToursInfo } from "@/components/site/ExclusiveToursInfo";
import { useLanguage } from "../lib/i18n";
import { useCmsPage, getCmsSection, useTours } from "@/hooks/use-api";
import { pickDiverseTours } from "@/lib/tour-selection";

const TOUR_PACKAGES_URL = "https://architectural-canvas-three.vercel.app/tour-packages";

export const Route = createFileRoute("/tour-packages")({
  head: () => ({
    meta: [
      { title: "Architecture Tour Packages: 4h–3 Days · Artchitectours" },
      {
        name: "description",
        content:
          "Choose a 4-hour, 8-hour, 2-day or 3-day guided architecture tour package led by local architects, tailored to your interests and schedule.",
      },
      { property: "og:url", content: TOUR_PACKAGES_URL },
    ],
    links: [{ rel: "canonical", href: TOUR_PACKAGES_URL }],
  }),
  component: Page,
});

const ITINERARY_SLOT_COUNT = 5;

function Page() {
  const { t } = useLanguage();
  const cmsPageQuery = useCmsPage("tour-packages");
  // Fetch the full catalogue, then pick a handful spread across different
  // cities — the raw API order tends to cluster many tours from the same
  // city (e.g. Madrid) together, which previously made every card show
  // the same destination.
  const toursQuery = useTours();
  const tours = useMemo(
    () => pickDiverseTours(toursQuery.data?.data ?? [], ITINERARY_SLOT_COUNT),
    [toursQuery.data],
  );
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
      <div className="bg-ink text-paper px-6 md:px-10 py-3.5 border-b-2 border-ink flex items-center justify-between uppercase font-bold text-sm tracking-wider w-full">
        <h2>Itineraries</h2>
        <Link
          to="/tours-display"
          className="hover:text-coral transition-colors flex items-center gap-1.5"
        >
          See All <span className="text-base">→</span>
        </Link>
      </div>

      {/* Checkerboard Grid */}
      <div className="border-b-2 border-ink bg-paper w-full overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 w-full">
          {[
            { type: "tour", index: 0 },
            { type: "empty" },
            { type: "tour", index: 1 },
            { type: "empty" },
            { type: "tour", index: 2 },
            { type: "empty" },
            { type: "tour", index: 3 },
            { type: "empty" },
            { type: "tour", index: 4 },
          ].map((cell, idx) => {
            if (cell.type === "tour" && cell.index !== undefined) {
              const tour = tours[cell.index];
              if (!tour) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="relative aspect-[4/3] w-full border-2 border-ink -m-[1px] bg-paper"
                  />
                );
              }
              return (
                <div
                  key={tour.slug}
                  className="relative aspect-[4/3] w-full border-2 border-ink -m-[1px] bg-paper"
                >
                  <Link
                    to="/tour/$slug"
                    params={{ slug: tour.slug }}
                    className="group relative block h-full w-full cursor-pointer overflow-hidden text-left"
                  >
                    <img
                      src={tour.heroImage}
                      alt={tour.title}
                      className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop";
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center p-4">
                      <span className="bg-coral text-white font-mono text-[9px] md:text-xs font-bold px-3 py-2 uppercase tracking-wider text-center max-w-[90%] leading-snug rounded shadow-md whitespace-pre-line">
                        {tour.title}
                      </span>
                    </div>
                  </Link>
                </div>
              );
            } else {
              return (
                <div
                  key={`empty-${idx}`}
                  className="relative aspect-[4/3] w-full border-2 border-ink -m-[1px] bg-paper"
                />
              );
            }
          })}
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

      {/* Exclusive & Private Tours info — same content as the Contact page */}
      <div className="border-t-2 border-ink bg-graphite text-paper px-6 md:px-12 py-8 md:py-10">
        <div className="max-w-3xl mx-auto w-full">
          <ExclusiveToursInfo />
        </div>
      </div>
    </Layout>
  );
}
