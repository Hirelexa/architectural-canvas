import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { LoadingState, ErrorState } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { useCmsPage, getCmsSection } from "@/hooks/use-api";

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
  const cmsPageQuery = useCmsPage("tailor-made");

  const isLoading = cmsPageQuery.isLoading;
  const isError = cmsPageQuery.isError;

  if (isLoading) return <Layout><LoadingState /></Layout>;
  if (isError) return <Layout><ErrorState /></Layout>;

  const heroCms = getCmsSection(cmsPageQuery.data, "hero");
  const title = heroCms?.title || "";

  const sec1 = getCmsSection(cmsPageQuery.data, "section1");
  const img1 = sec1?.image_url || "";
  const p1 = sec1?.body ? sec1.body.split("\n\n") : [];

  const sec2 = getCmsSection(cmsPageQuery.data, "section2");
  const img2 = sec2?.image_url || "";
  const p2 = sec2?.body ? sec2.body.split("\n\n") : [];

  const sec3 = getCmsSection(cmsPageQuery.data, "section3");
  const img3 = sec3?.image_url || "";
  const sec3Title = sec3?.title || "";
  const p3 = sec3?.body ? sec3.body.split("\n\n") : [];

  const sec4 = getCmsSection(cmsPageQuery.data, "section4");
  const img4 = sec4?.image_url || "";
  const sec4Title = sec4?.title || "";
  const timelineItems = sec4?.items.length
    ? sec4.items.map((i) => i.title || "")
    : [];

  return (
    <Layout>
      {/* Page Title (Left Aligned with px-10) */}
      <div className="relative border-b-2 border-ink bg-paper px-6 md:px-10 pt-10 pb-6 md:pb-8">
        <div className="w-full">
          {title && (
            <h1 className="uppercase font-bold tracking-tight text-3xl md:text-5xl lg:text-6xl leading-[1.05] text-ink">
              {title}
            </h1>
          )}
        </div>
      </div>

      {/* Section 1: Explain Us (Light Background) */}
      {(img1 || p1.length > 0) && (
        <Reveal as="section" className="border-b-2 border-ink bg-paper text-ink px-6 md:px-10 py-6 md:py-0 md:h-[calc((100vh-120px)/2)] min-h-[350px] flex items-center">
          <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center h-full py-6 md:py-10">
            {img1 && (
              <div className="border-2 border-ink bg-paper h-[220px] sm:h-[280px] md:h-[90%] aspect-[4/3] mx-auto overflow-hidden shadow-sm md:col-span-4 bg-neutral-900">
                <img
                  src={img1}
                  alt="Tailor Made Architecture Tours"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className={`font-mono text-xs md:text-sm leading-relaxed text-graphite space-y-6 text-justify flex flex-col justify-center ${img1 ? "md:col-span-8" : "md:col-span-12"}`}>
              {p1.map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">{para}</p>
              ))}
            </div>
          </div>
        </Reveal>
      )}

      {/* Section 2: Our Tours & Agency (Dark Background) */}
      {(img2 || p2.length > 0) && (
        <Reveal as="section" className="border-b-2 border-ink bg-[#383838] text-white px-6 md:px-10 py-6 md:py-0 md:h-[calc((100vh-120px)/2)] min-h-[350px] flex items-center">
          <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center h-full py-6 md:py-10">
            <div className={`font-mono text-xs md:text-sm leading-relaxed text-paper/85 space-y-6 order-2 md:order-1 text-justify flex flex-col justify-center ${img2 ? "md:col-span-8" : "md:col-span-12"}`}>
              {p2.map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">{para}</p>
              ))}
            </div>
            {img2 && (
              <div className="border-2 border-ink bg-paper h-[220px] sm:h-[280px] md:h-[90%] aspect-[4/3] mx-auto overflow-hidden shadow-sm order-1 md:order-2 md:col-span-4 bg-neutral-900">
                <img
                  src={img2}
                  alt="Custom Planning Group Photo"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </Reveal>
      )}

      {/* Section 3: Architecture Competitions (Light Background) */}
      {(img3 || p3.length > 0 || sec3Title) && (
        <Reveal as="section" className="border-b-2 border-ink bg-paper text-ink px-6 md:px-10 py-6 md:py-0 md:h-[calc((100vh-120px)/2)] min-h-[350px] flex items-center">
          <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center h-full py-6 md:py-10">
            {img3 && (
              <div className="border-2 border-ink bg-paper h-[220px] sm:h-[280px] md:h-[90%] aspect-[4/3] mx-auto overflow-hidden shadow-sm md:col-span-4 bg-neutral-900">
                <img
                  src={img3}
                  alt="Support to Architecture Competitions"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className={`font-mono text-xs md:text-sm leading-relaxed text-graphite text-justify flex flex-col justify-center ${img3 ? "md:col-span-8" : "md:col-span-12"}`}>
              {sec3Title && (
                <h2 className="font-mono font-bold text-sm md:text-base uppercase tracking-wider text-ink mb-4 text-left">
                  {sec3Title}
                </h2>
              )}
              {p3.map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">{para}</p>
              ))}
            </div>
          </div>
        </Reveal>
      )}

      {/* Section 4: Why Choose Us (Dark Background) */}
      {(img4 || timelineItems.length > 0 || sec4Title) && (
        <Reveal as="section" className="border-b-2 border-ink bg-[#383838] text-white px-6 md:px-10 py-6 md:py-0 md:h-[calc((100vh-120px)/2)] min-h-[350px] flex items-center">
          <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center h-full py-6 md:py-10">
            <div className={`font-mono text-xs md:text-sm leading-relaxed text-paper/85 order-2 md:order-1 flex flex-col justify-center ${img4 ? "md:col-span-8" : "md:col-span-12"}`}>
              {sec4Title && (
                <h2 className="font-mono font-bold text-sm md:text-base uppercase tracking-wider text-white mb-6 text-left">
                  {sec4Title}
                </h2>
              )}
              {timelineItems.length > 0 && (
                <ul className="space-y-4">
                  {timelineItems.map((item, idx) => {
                    const icons = ["🗺️", "🏛️", "🙋‍♂️", "⏱️", "✨", "📌"];
                    const icon = icons[idx % icons.length];
                    return (
                      <li key={idx} className="flex items-center gap-3">
                        <span className="text-lg">{icon}</span>
                        <span>{item}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            {img4 && (
              <div className="border-2 border-ink bg-paper h-[220px] sm:h-[280px] md:h-[90%] aspect-[4/3] mx-auto overflow-hidden shadow-sm order-1 md:order-2 md:col-span-4 bg-neutral-900">
                <img
                  src={img4}
                  alt="Singapore Architecture Group Photo"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </Reveal>
      )}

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
