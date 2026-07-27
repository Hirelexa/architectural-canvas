import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import {
  PageTitle,
  CoralBadge,
  SectionHeader,
  LoadingState,
  ErrorState,
} from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { TourCard } from "@/components/site/TourCard";
import { useTourPackages, useTours } from "@/hooks/use-api";
import { ReferenceGallery } from "@/components/site/ReferenceGallery";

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
  const packagesQuery = useTourPackages();
  const toursQuery = useTours();
  const packages = packagesQuery.data?.data ?? [];
  const tours = toursQuery.data?.data ?? [];

  return (
    <Layout>
      <PageTitle
        eyebrow="· Tour Packages"
        title="4-hour, 8-hour, 2-day and 3-day architecture tours"
        intro="Our standard architecture tour packages have a fixed duration and route — usually 4 or 8 hours, but by connecting different tours they can extend to two or three days. Let our architects advise you on how to take the most advantage of your guided visit in every city."
      />

      {packagesQuery.isLoading ? (
        <LoadingState />
      ) : packagesQuery.isError ? (
        <ErrorState />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2">
          {packages.map((p, i) => (
            <Reveal
              key={p.duration}
              delay={(i % 2) * 80}
              className="border-2 border-ink -m-[1px] bg-paper p-8 md:p-10 min-h-[280px] flex flex-col transition-colors hover:bg-neutral-500/10"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="text-5xl md:text-6xl font-bold tracking-tight">
                  {p.duration}
                </span>
                <CoralBadge>Package</CoralBadge>
              </div>
              <h3 className="uppercase font-bold text-lg md:text-xl">{p.title}</h3>
              <p className="mt-3 text-sm text-graphite leading-relaxed">{p.body}</p>
            </Reveal>
          ))}
        </div>
      )}

      <ReferenceGallery pageSlug="tour-packages" />

      <SectionHeader title="Example tour: view a full itinerary" />
      {toursQuery.isLoading ? (
        <LoadingState />
      ) : toursQuery.isError ? (
        <ErrorState />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {tours.map((t, i) => (
            <Reveal key={t.slug} delay={(i % 3) * 80} className="-m-[1px]">
              <TourCard tour={t} />
            </Reveal>
          ))}
        </div>
      )}

      <div className="p-6 md:p-12 bg-ink">
        <ContactForm
          title="Book a tour package"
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
    </Layout>
  );
}
