import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { StatCounter, LoadingState, ErrorState } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { useStats, useCmsPage, getCmsSection } from "@/hooks/use-api";
import { useLanguage } from "../lib/i18n";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Artchitectours — Architecture Travel Agency Since 2005" },
      {
        name: "description",
        content:
          "Artchitectours started in 2005 with guided architecture visits in Barcelona and grew into a worldwide network of architect-guides in cities.",
      },
    ],
  }),
  component: Page,
});

function Page() {
  const { data, isLoading: statsLoading, isError: statsError } = useStats();
  const cmsPageQuery = useCmsPage("about");
  const { t } = useLanguage();

  const stats = data
    ? [
        { v: String(data.collaborators), l: t("stats.collaborators") },
        { v: String(data.cities), l: t("stats.cities") },
        { v: String(data.countries), l: t("stats.countries") },
        { v: data.personsPerYear.toLocaleString("en-US"), l: t("stats.persons_per_year") },
        { v: String(data.clients), l: t("stats.clients") },
      ]
    : [];

  const heroSection = getCmsSection(cmsPageQuery.data, "hero");
  const heroEyebrow = heroSection?.subtitle || "";
  const heroTitle = heroSection?.title || "";
  const heroIntro = heroSection?.body || "";

  const explainSection = getCmsSection(cmsPageQuery.data, "explain");
  const explainHeading = explainSection?.title || "";
  const explainBody = explainSection?.body || "";
  const explainParagraphs = explainBody
    ? explainBody.split("\n\n").map(p => p.trim()).filter(Boolean)
    : [];

  const missionSection = getCmsSection(cmsPageQuery.data, "mission");
  const missionHeading = missionSection?.title || "";
  const missionBullets = missionSection?.items || [];

  const gallerySection = getCmsSection(cmsPageQuery.data, "gallery");
  const galleryItems = gallerySection?.items || [];

  const isLoading = statsLoading || cmsPageQuery.isLoading;
  const isError = statsError || cmsPageQuery.isError;

  if (isLoading) return <Layout><LoadingState /></Layout>;
  if (isError) return <Layout><ErrorState /></Layout>;

  return (
    <Layout>
      {/* Page Title (Left Aligned with px-10) */}
      <div className="relative border-b-2 border-ink bg-paper px-6 md:px-10 pt-10 pb-6 md:pb-8">
        <div className="w-full">
          {heroEyebrow && (
            <p className="uppercase tracking-[0.2em] text-xs text-graphite mb-4">
              {heroEyebrow}
            </p>
          )}
          {heroTitle && (
            <h1 className="uppercase font-bold tracking-tight text-3xl md:text-5xl lg:text-6xl leading-[1.05] text-ink">
              {heroTitle}
            </h1>
          )}
          {heroIntro && (
            <p className="mt-6 text-sm md:text-base text-graphite leading-relaxed text-justify w-full whitespace-pre-line">
              {heroIntro}
            </p>
          )}
        </div>
      </div>

      {/* Company Statistics Counters (Stats Grid at the top) */}
      <Reveal>
        <div className="grid grid-cols-2 md:grid-cols-5 border-b-2 border-ink bg-paper">
          {stats.map((s) => (
            <div
              key={s.l}
              className="border-2 border-ink -m-[1px] p-6 md:p-8 min-h-[140px] flex flex-col items-center justify-center text-center bg-paper"
            >
              <span className="text-3xl md:text-5xl font-bold text-coral">
                <StatCounter value={s.v} />
              </span>
              <span className="mt-2 uppercase text-[11px] md:text-xs tracking-widest text-graphite">
                {s.l}
              </span>
            </div>
          ))}
        </div>
      </Reveal>

      {/* Explain Us Section */}
      {(explainHeading || explainParagraphs.length > 0) ? (
        <Reveal as="section" className="border-b-2 border-ink px-6 md:px-10 py-10 md:py-14 bg-paper">
          <div className="max-w-4xl mx-auto">
            {explainHeading && (
              <h2 className="text-xl md:text-3xl text-center font-normal leading-normal text-ink mb-10">
                {explainHeading}
              </h2>
            )}

            <div className="space-y-6 text-sm md:text-base leading-relaxed text-graphite">
              {explainParagraphs.map((p, i) => (
                <p key={i} className="whitespace-pre-line">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </Reveal>
      ) : null}

      {/* Our Mission Section (Grey Background, Middle Alignment) */}
      {(missionHeading || missionBullets.length > 0) ? (
        <Reveal as="section" className="border-b-2 border-ink bg-graphite text-paper p-8 md:p-12 text-center flex flex-col items-center justify-center">
          {missionHeading && (
            <h2 className="uppercase font-bold text-lg md:text-xl tracking-wider mb-6">
              · {missionHeading}
            </h2>
          )}
          {missionBullets.length > 0 && (
            <div className="space-y-3 font-mono text-sm md:text-base text-paper/90">
              {missionBullets.map((item, i) => (
                <p key={i}>· {item.title}</p>
              ))}
            </div>
          )}
        </Reveal>
      ) : null}

      {/* Four Images Section (Placed at the bottom) */}
      {galleryItems.length > 0 ? (
        <Reveal as="section" className="border-b-2 border-ink bg-ink">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-[2px]">
            {galleryItems.map((item, idx) => (
              <div key={idx} className="aspect-[4/3] w-full overflow-hidden bg-paper">
                {item.image_url && (
                  <img src={item.image_url} alt={`About Us ${idx + 1}`} className="w-full h-full object-cover" />
                )}
              </div>
            ))}
          </div>
        </Reveal>
      ) : null}
    </Layout>
  );
}
