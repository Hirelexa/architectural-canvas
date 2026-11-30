import { createFileRoute } from "@tanstack/react-router";
import { localizedSeo } from "@/lib/seo-i18n";
import { buildHead } from "@/lib/seo";
import { Layout } from "@/components/site/Layout";
import { LoadingState, ErrorState } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { useLanguage } from "../lib/i18n";
import { useCmsPage, getCmsSection } from "@/hooks/use-api";
import { MapIcon, Landmark, UserRound, Timer, type LucideIcon } from "lucide-react";

import singaporeImg from "@/assets/destinations/singapore.jpg";
import tailorMadeImg from "@/assets/about17.jpeg";
import groupImg from "@/assets/about8.jpeg";
import competitionImg from "@/assets/about12.jpeg";

function getSectionImage(cmsImageUrl: string | undefined | null, fallbackImg: string): string {
  if (!cmsImageUrl) return fallbackImg;
  if (
    cmsImageUrl.includes("tailor-made-tours.jpg") ||
    cmsImageUrl.includes("tour-packages.jpg") ||
    cmsImageUrl.includes("workshops.jpg") ||
    cmsImageUrl.includes("architecture-talks.jpg")
  ) {
    return fallbackImg;
  }
  return cmsImageUrl;
}

export const Route = createFileRoute("/tailor-made-tours")({
  head: () =>
    buildHead({
      ...localizedSeo("tailor-made-tours", {
        title: "Tailor-Made Architecture Tours Worldwide · Artchitectours",
        description:
          "Customised architecture and design guided tours, tailored to your group's interests, dates and city — planned with local architects worldwide.",
      }),
      rawTitle: true,
      path: "/tailor-made-tours",
    }),
  component: Page,
});

function Page() {
  const { t } = useLanguage();
  const cmsPageQuery = useCmsPage("tailor-made");
  const pageData = cmsPageQuery.data;

  const heroSection = getCmsSection(pageData, "hero");
  const section1 = getCmsSection(pageData, "section1");
  const section2 = getCmsSection(pageData, "section2");
  const section3 = getCmsSection(pageData, "section3");
  const section4 = getCmsSection(pageData, "section4");

  const headline = heroSection?.title || "Architecture Tailor Made Tours";

  const img1 = getSectionImage(section1?.image_url, tailorMadeImg);
  const s1Paragraphs = section1?.body
    ? section1.body.split(/\n\s*\n/)
    : [t("tailor.p1"), t("tailor.p2")];

  const img2 = getSectionImage(section2?.image_url, groupImg);
  const s2Paragraphs = section2?.body
    ? section2.body.split(/\n\s*\n/)
    : [t("tailor.p3"), t("tailor.p4")];

  const img3 = getSectionImage(section3?.image_url, competitionImg);
  const s3Title = section3?.title || t("tailor.competition_title");
  const s3Body = section3?.body || t("tailor.competition_p");

  const img4 = getSectionImage(section4?.image_url, singaporeImg);
  const s4Title = section4?.title || "Why choose a tailor made tour?";
  const s4Items = section4?.items?.length
    ? section4.items.map((item) => item.title).filter((t): t is string => Boolean(t))
    : [
        "Around your interests",
        "Exclusive architecture access",
        "Local architect guide",
        "Flexible duration",
      ];

  const itemIcons: LucideIcon[] = [MapIcon, Landmark, UserRound, Timer];
  // CMS items may still start with a legacy emoji; the icon replaces it.
  const stripLeadingEmoji = (text: string) =>
    text.replace(/^(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|️|‍)+\s*/u, "");

  return (
    <Layout
      breadcrumbs={[
        { label: t("nav.tours", "Tours"), to: "/tours" },
        { label: t("tours.tailor_made_badge", "Tailor Made Tours") },
      ]}
      backFallback="/tours"
    >
      {/* Page Title (Left Aligned with px-10) */}
      <div className="relative border-b-2 border-ink bg-paper px-6 md:px-10 pt-10 pb-6 md:pb-8">
        <div className="w-full">
          <h1 className="uppercase font-bold tracking-tight text-3xl md:text-5xl lg:text-6xl leading-[1.05] text-ink">
            {headline}
          </h1>
        </div>
      </div>

      {/* Section 1: Explain Us (Light Background) */}
      <Reveal
        as="section"
        className="border-b-2 border-ink bg-paper text-ink px-6 md:px-10 py-8 md:py-12 flex items-center min-h-[300px]"
      >
        <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          <div className="border-2 border-ink bg-paper w-full max-w-full aspect-[4/3] mx-auto overflow-hidden shadow-sm md:col-span-4">
            <img
              src={img1}
              alt="Tailor Made Architecture Tours"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="font-mono text-xs md:text-sm leading-relaxed text-graphite space-y-6 text-justify flex flex-col justify-center md:col-span-8">
            {s1Paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Section 2: Our Tours & Agency (Dark Background) */}
      <Reveal
        as="section"
        className="border-b-2 border-ink bg-[#383838] text-white px-6 md:px-10 py-8 md:py-12 flex items-center min-h-[300px]"
      >
        <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          <div className="font-mono text-xs md:text-sm leading-relaxed text-paper/85 space-y-6 order-2 md:order-1 text-justify flex flex-col justify-center md:col-span-8">
            {s2Paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
          <div className="border-2 border-ink bg-paper w-full max-w-full aspect-[4/3] mx-auto overflow-hidden shadow-sm order-1 md:order-2 md:col-span-4">
            <img
              src={img2}
              alt="Tailor Made Architecture Tours Group"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </Reveal>

      {/* Section 3: Architecture Competitions (Light Background) */}
      <Reveal
        as="section"
        className="border-b-2 border-ink bg-paper text-ink px-6 md:px-10 py-8 md:py-12 flex items-center min-h-[300px]"
      >
        <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          <div className="border-2 border-ink bg-paper w-full max-w-full aspect-[4/3] mx-auto overflow-hidden shadow-sm md:col-span-4 bg-neutral-900">
            <img
              src={img3}
              alt="Support to Architecture Competitions"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="font-mono text-xs md:text-sm leading-relaxed text-graphite text-justify flex flex-col justify-center md:col-span-8">
            <h2 className="font-mono font-bold text-sm md:text-base uppercase tracking-wider text-ink mb-4 text-left">
              {s3Title}
            </h2>
            <p>{s3Body}</p>
          </div>
        </div>
      </Reveal>

      {/* Section 4: Why Choose Us (Dark Background) */}
      <Reveal
        as="section"
        className="border-b-2 border-ink bg-[#383838] text-white px-6 md:px-10 py-8 md:py-12 flex items-center min-h-[300px]"
      >
        <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          <div className="font-mono text-xs md:text-sm leading-relaxed text-paper/85 order-2 md:order-1 flex flex-col justify-center md:col-span-8">
            <h2 className="font-mono font-bold text-sm md:text-base uppercase tracking-wider text-white mb-6 text-left">
              {s4Title}
            </h2>
            <ul className="space-y-4">
              {s4Items.map((item, idx) => (
                <li key={idx} className="flex items-center gap-3">
                  {(() => {
                    const Icon = itemIcons[idx % itemIcons.length];
                    return <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />;
                  })()}
                  <span>{stripLeadingEmoji(item)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-2 border-ink bg-paper w-full max-w-full aspect-[4/3] mx-auto overflow-hidden shadow-sm order-1 md:order-2 md:col-span-4">
            <img src={img4} alt="Singapore Group Photo" className="w-full h-full object-cover" />
          </div>
        </div>
      </Reveal>

      {/* Section 5: The Contact Form (Light Background) */}
      <Reveal as="section" className="bg-paper text-ink py-6 md:py-8 px-6 md:px-10">
        <div className="max-w-3xl mx-auto w-full">
          <ContactForm
            title="Request your tailor-made tour"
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
            submitLabel="Request proposal"
          />
        </div>
      </Reveal>
    </Layout>
  );
}
