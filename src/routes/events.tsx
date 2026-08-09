import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Layout } from "@/components/site/Layout";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { useLanguage } from "../lib/i18n";
import { useCmsPage, getCmsSection } from "@/hooks/use-api";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Architecture Events & Congress Support · Artchitectours" },
      {
        name: "description",
        content:
          "Congress support, speakers, thematic routes, guide-architects, services and catering for architecture events.",
      },
    ],
  }),
  component: Page,
});

function Page() {
  const { t } = useLanguage();
  const [activeNode, setActiveNode] = useState<number | null>(1); // Conventions (Index 1) is active by default
  const cmsPageQuery = useCmsPage("events");
  const timelineCms = getCmsSection(cmsPageQuery.data, "timeline");
  const introCms = getCmsSection(cmsPageQuery.data, "intro");
  const introParagraphs = introCms?.body
    ? introCms.body.split("\n\n")
    : [
        "At Artchitectours, we organise professional events for the architecture and construction industry, including congresses, conventions, trade fairs, seminars, and presentations tailored to our clients' needs.",
        "We provide end-to-end event management, taking care of every detail—from sourcing the most suitable speakers and developing the programme to arranging venues, accommodation, transportation, gala dinners, hostesses, gifts, and all event logistics and administration—ensuring a seamless experience from start to finish.",
      ];

  const defaultTimelineNodes = [
    {
      label: "Congresses",
      content: [
        "We are an events agency formed by architects, specialized in construction, architecture, urbanism and design.",
        "Trust in us and in our architects team to design, support, promote, quote, prepare and make possible your recurring architecture congress or conference for your company's members, association, organism, work mates...",
        "Discuss the previously fixed issues to the best price, in the best location, with the best logistic team possible and in harmony with the architecture events agency focused in your profile, it is possible with an alliance with us.",
        "From medium and small studios until big international associations have trusted in Artchitectours for their annual congresses organization in Nantes, London, Barcelona, Seville, San Petersburg, Moscow, etc., with guaranteed success.",
      ],
    },
    {
      label: "Conventions",
      content: [
        "A successful convention is about more than bringing people together—it requires the right venue, seamless logistics, engaging speakers, and memorable experiences.",
        "At Artchitectours, we specialise in conventions for the architecture, design, and construction industry. From venues, accommodation, and transportation to catering, speakers, workshops, technical visits, and on-site coordination, we manage every detail so you can focus on your attendees.",
        "If your company, association, or organisation is planning a convention, get in touch with us. We'll deliver a tailored event with outstanding quality and excellent value.",
      ],
    },
    {
      label: "Seminars",
      content: [
        "Bring out the best of your Company Seminar or teaching organism, even if it is your objective, the research and learning, professional actualization or a space to reflect.",
        "By working together teachers and disciples, the last ones get trained in research or in the practice of any discipline.",
        "In Artchitectours we help you with your Seminar's organization, taking part of your company's responsibility away. Our experience in events, conventions and architecture seminars will help your company to reach the suitable interaction between specialists and participants, favoring a stronger deepening in the desired field.",
        "Our contact with specialists from the architectonic, urbanistic and design sector as well as our experience working together can be a good contribution in case of need of a specialist to develop the seminar.",
      ],
    },
    {
      label: "Fairs",
      content: [
        "We support the organization of construction, design and architecture fairs with additional and complementary services to your sale stands and buyers.",
        "We have introduced complementary services in some fairs of the sector, like Feria Construmat, Piscina and Wellness, Smart City Expo... Between them we can find:",
        "Guided visits in the event host city, mobilize the exhibitors in the city, making their knowledge in architecture, urbanism and design of the city grow. It provides a high added value with exclusive visits with presentations done by experts in infrastructures and buildings with forbidden access.",
        "Guided Itineraries inside the Fair are a win win formula in which the visitor has easy access to information, making the visitor reach all the corners of the fair. The visitor has also got distinguished access to key expositors depending on the tour's subject, they have access to special offers and discounts. On the other side the expositor assures the visit of potential groups of buyers to their stand, and also to stand out the rivals.",
        "Organization of competitions related with the Fair. Competitions for students or for professionals from the creation, design, documents and materials, promotion, follow-up, present the awards...",
        "Event's promotion supporting with the design, the social network, sending Newsletters...",
        "After work events. It is about forming group and creating synergies for after the Fair, wine tasting, musical dinners, TED talks, group Runnings, etc. Any exhibitor travelling will like to participate in the group activities to discover the city and its residents.",
      ],
    },
  ];

  const timelineNodes = timelineCms?.items.length
    ? timelineCms.items.map((i) => ({ label: i.title || "", content: (i.body || "").split("\n\n") }))
    : defaultTimelineNodes;

  return (
    <Layout>
      {/* Top Title Section */}
      <Reveal as="div" className="w-full px-6 md:px-12 py-6 md:py-8 border-b-2 border-ink">
        <div className="max-w-5xl mx-auto w-full">
          <h1 className="font-bold text-2xl md:text-3xl uppercase tracking-wider">Events</h1>
        </div>
      </Reveal>

      {/* Main Content: 3-column Grid Layout (4-4-2 ratio) */}
      <Reveal as="section" className="border-b-2 border-ink bg-paper text-ink px-6 md:px-12">
        <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-10 min-h-[440px]">
          {/* Column 1: Left Description Column (40% width) */}
          <div className="md:col-span-4 pr-6 md:pr-12 py-6 md:py-8 font-mono text-xs md:text-sm leading-relaxed text-graphite space-y-6 flex flex-col justify-center text-justify">
            {introParagraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>

          {/* Column 2: Center Active Details Card Column (40% width) */}
          <div className="md:col-span-4 px-6 md:px-8 py-6 md:py-8 flex items-center justify-center bg-paper">
            {activeNode !== null ? (
              <div className="w-full bg-[#383838] text-white p-6 font-mono text-xs border-2 border-ink shadow-2xl z-20 leading-relaxed space-y-4 rounded-sm animate-in fade-in duration-200 text-justify">
                {timelineNodes[activeNode].content.map((para, pIdx) => (
                  <p key={pIdx}>{para}</p>
                ))}
              </div>
            ) : (
              <div className="text-graphite font-mono text-xs italic opacity-40">
                Select a timeline node to view details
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
