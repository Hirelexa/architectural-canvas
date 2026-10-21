import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Layout } from "@/components/site/Layout";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { EventsGallery } from "@/components/site/EventsGallery";
import { useLanguage } from "../lib/i18n";
import { useCmsPage, getCmsSection } from "@/hooks/use-api";

const FAIRS_TEXT = [
  "We support the organization of construction, design and architecture fairs with complementary services that enhance the experience for exhibitors and visitors.",
  "Our services include guided visits around the host city, connecting exhibitors with its architecture, urbanism and design through exclusive visits led by local experts.",
  "We also organize guided itineraries within the fair, helping visitors discover key exhibitors while giving companies the opportunity to reach potential buyers and stand out from competitors.",
  "Other services include architecture and design competitions, event promotion through social media and newsletters, and after-work activities such as wine tastings, dinners, talks and group experiences, creating opportunities to connect, discover the city and build new synergies.",
];

const EVENTS_URL = "https://architectural-canvas-three.vercel.app/events";

const EVENTS_INTRO_FALLBACK = [
  "We organize professional architecture events — congresses, thematic routes, guided visits and talks — tailored to your organization.",
  "Our architect-guides handle speakers, itineraries, services and catering so you can focus on your event's goals.",
];

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Architecture Events & Congress Support · Artchitectours" },
      {
        name: "description",
        content:
          "Plan a professional architecture event with Artchitectours: congress support, expert speakers, thematic routes, guide-architects, catering and full logistics.",
      },
      { property: "og:url", content: EVENTS_URL },
    ],
    links: [{ rel: "canonical", href: EVENTS_URL }],
  }),
  component: Page,
});

function Page() {
  const { t } = useLanguage();
  const [activeNode, setActiveNode] = useState<number | null>(0);
  const cmsPageQuery = useCmsPage("events");
  const timelineCms = getCmsSection(cmsPageQuery.data, "timeline");
  const introCms = getCmsSection(cmsPageQuery.data, "intro");
  
  const fallbackIntro = [
    t("events.intro_p1", EVENTS_INTRO_FALLBACK[0]),
    t("events.intro_p2", EVENTS_INTRO_FALLBACK[1]),
  ];
  const introParagraphs = introCms?.body
    ? introCms.body.split("\n\n").filter(Boolean)
    : fallbackIntro;

  const timelineNodes = useMemo(() => {
    const nodes = timelineCms?.items.length
      ? timelineCms.items.map((i) => ({ label: i.title || "", content: (i.body || "").split("\n\n").filter(Boolean) }))
      : [];
    // Fall back to FAIRS_TEXT only if the node content is empty
    return nodes.map((node) =>
      node.label.trim().toLowerCase() === "fairs" && (!node.content || node.content.length === 0)
        ? { ...node, content: FAIRS_TEXT }
        : node,
    );
  }, [timelineCms]);

  const activeTimelineNode = (activeNode !== null && activeNode < timelineNodes.length)
    ? timelineNodes[activeNode]
    : null;

  return (
    <Layout
      breadcrumbs={[
        { label: t("nav.events", "Events") },
      ]}
      backFallback="/"
    >
      {/* Top Title Section */}
      <Reveal as="div" className="w-full px-6 md:px-12 py-6 md:py-8 border-b-2 border-ink">
        <div className="max-w-5xl mx-auto w-full">
          <h1 className="font-bold text-2xl md:text-3xl uppercase tracking-wider">
            {introCms?.title || t("events.title", "Architecture Events & Congress Support")}
          </h1>
        </div>
      </Reveal>

      {/* Main Content: 3-column Grid Layout (4-4-2 ratio) */}
      <Reveal as="section" className="border-b-2 border-ink bg-paper text-ink px-6 md:px-12">
        <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-10 min-h-[440px] pt-8">
          {/* Column 1: Left Description Column (40% width) */}
          <div className="md:col-span-4 pr-6 md:pr-12 py-6 md:py-8 font-mono text-xs md:text-sm leading-relaxed text-graphite space-y-6 flex flex-col justify-center text-justify">
            {introParagraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>

          {/* Column 2: Center Active Details Card Column (40% width) — fixed
              height with internal scroll so every category (incl. the long
              "Fairs" copy) produces a box the same size instead of the card
              growing/shrinking with content length. */}
          <div className="md:col-span-4 px-6 md:px-8 py-6 md:py-8 flex items-center justify-center bg-paper">
            {activeTimelineNode ? (
              <div className="w-full h-[320px] overflow-y-auto bg-[#383838] text-white p-6 font-mono text-xs border-2 border-ink shadow-2xl z-20 leading-relaxed space-y-4 rounded-sm animate-in fade-in duration-200 text-justify">
                {activeTimelineNode.content.map((para, pIdx) => (
                  <p key={pIdx}>{para}</p>
                ))}
              </div>
            ) : (
              <div className="text-graphite font-mono text-xs italic opacity-40">
                {t("events.select_timeline", "Select a timeline node to view details")}
              </div>
            )}
          </div>

          {/* Column 3: Right Interactive Timeline Column (20% width) */}
          <div className="md:col-span-2 px-4 py-8 flex flex-col justify-center border-t-2 md:border-t-0 md:border-l-2 border-ink relative min-h-[380px] bg-paper">
            {/* Timeline nodes wrapper centered */}
            <div className="flex flex-col justify-between h-[300px] relative z-10 w-[200px] mx-auto">
              {/* Vertical timeline connector line relative to the nodes wrapper */}
              <div className="absolute left-[9px] top-[12px] bottom-[12px] w-[3px] bg-ink z-0" />

              {timelineNodes.map((node, idx) => (
                <div
                  key={node.label}
                  className="relative flex items-center py-2 cursor-pointer group select-none"
                  onClick={() => setActiveNode(activeNode === idx ? null : idx)}
                >
                  {/* Circular node */}
                  <div
                    className={`w-5 h-5 rounded-full border-2 border-ink bg-ink transition-transform duration-200 group-hover:scale-125 flex-shrink-0 z-10`}
                  />
                  {/* Category text label */}
                  <span
                    className={`ml-6 font-bold text-sm md:text-base tracking-wider transition-colors ${
                      activeNode === idx ? "text-coral" : "text-ink group-hover:text-coral"
                    }`}
                  >
                    {node.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Reveal>

      {/* Congress / event photo gallery, ahead of the contact form */}
      <EventsGallery />

      {/* Embedded Contact Form Section */}
      <Reveal as="section" className="bg-paper text-ink py-6 md:py-8 px-6 md:px-12">
        <div className="max-w-3xl mx-auto w-full">
          <ContactForm
            title="Request your architecture event"
            formType="event"
            fields={[
              { name: "firstName", label: "First name", required: true },
              { name: "lastName", label: "Last name", required: true },
              { name: "email", label: "Email", type: "email", required: true },
              { name: "phone", label: "Phone", type: "tel" },
              { name: "destination", label: "City / destination", required: true },
              { name: "groupSize", label: "Group size", type: "number", required: true },
              { name: "date", label: "Date", type: "date" },
              { name: "duration", label: "Duration (4h / 2-3 days)" },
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
