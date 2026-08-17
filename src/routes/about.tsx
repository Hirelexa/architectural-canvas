import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { StatCounter, LoadingState, ErrorState } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { useStats, useCmsPage, getCmsSection } from "@/hooks/use-api";
import { useLanguage } from "../lib/i18n";
import { absoluteUrl } from "@/lib/site";
import aboutGallery1 from "@/assets/about1.jpeg";
import aboutGallery2 from "@/assets/about2.jpeg";
import aboutGallery3 from "@/assets/about3.jpeg";
import aboutGallery4 from "@/assets/about4.jpeg";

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
    links: [{ rel: "canonical", href: absoluteUrl("/about") }],
  }),
  component: Page,
});

function Page() {
  const { data: statsData, isLoading: isStatsLoading, isError: isStatsError } = useStats();
  const { t } = useLanguage();

  const cmsPageQuery = useCmsPage("about");
  const pageData = cmsPageQuery.data;

  const heroSection = getCmsSection(pageData, "hero");
  const explainSection = getCmsSection(pageData, "explain");
  const missionSection = getCmsSection(pageData, "mission");
  const gallerySection = getCmsSection(pageData, "gallery");

  const stats = statsData
    ? [
        { v: String(statsData.collaborators), l: t("stats.collaborators") },
        { v: String(statsData.cities), l: t("stats.cities") },
        { v: String(statsData.countries), l: t("stats.countries") },
        { v: statsData.personsPerYear.toLocaleString("en-US"), l: t("stats.persons_per_year") },
        { v: String(statsData.clients), l: t("stats.clients") },
      ]
    : [];

  const eyebrow = heroSection?.subtitle ?? t("about.eyebrow");
  const title = heroSection?.title ?? t("about.title");
  const intro = heroSection?.body ?? t("about.intro");

  const heading = explainSection?.title ?? t("about.heading");

  const explainParagraphs = explainSection?.body
    ? explainSection.body.split(/\n\s*\n/)
    : [
        t("about.p1"),
        t("about.p2"),
        t("about.p3"),
        t("about.p4"),
        t("about.p5_part1") + " **event, journey or guided visit** " + t("about.p5_part2"),
        t("about.p6_part1") + " [info@artchitectours.com](mailto:info@artchitectours.com) " + t("about.p6_part2"),
      ];

  const missionTitle = missionSection?.title || "· OUR MISSION";
  const missionItems = missionSection?.items?.length
    ? missionSection.items.map((item) => item.title)
    : [
        "Continuous itinerary improvement",
        "Specialized guides",
        "Tailor-Made experiences",
        "Expert local knowledge",
      ];

  const getGalleryImage = (index: number, fallback?: string) => {
    const img = gallerySection?.items?.[index]?.image_url;
    return img || fallback;
  };

  function renderParagraphContent(text: string) {
    let html = text.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-coral hover:underline">$1</a>');
    return <span dangerouslySetInnerHTML={{ __html: html }} />;
  }

  const isLoading = isStatsLoading || cmsPageQuery.isLoading;
  const isError = isStatsError || cmsPageQuery.isError;

  return (
    <Layout>
      {/* Page Title (Left Aligned with px-10) */}
      <div className="relative border-b-2 border-ink bg-paper px-6 md:px-10 pt-10 pb-6 md:pb-8">
        <div className="w-full">
          {eyebrow && (
            <p className="uppercase tracking-[0.2em] text-xs text-graphite mb-4">
              {eyebrow}
            </p>
          )}
          <h1 className="uppercase font-bold tracking-tight text-3xl md:text-5xl lg:text-6xl leading-[1.05] text-ink">
            {title}
          </h1>
          {intro && (
            <p className="mt-6 text-sm md:text-base text-graphite leading-relaxed text-justify w-full">
              {intro}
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
      <Reveal as="section" className="border-b-2 border-ink px-6 md:px-10 py-10 md:py-14 bg-paper">
        <div className="max-w-4xl mx-auto">
          {heading && (
            <h2 className="text-xl md:text-3xl text-center font-normal leading-normal text-ink mb-10">
              {heading}
            </h2>
          )}
          <div className="space-y-6 text-sm md:text-base leading-relaxed text-graphite">
            {explainParagraphs.map((p, idx) => (
              <p key={idx}>{renderParagraphContent(p)}</p>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Our Mission Section (Grey Background, Middle Alignment) */}
      <Reveal as="section" className="border-b-2 border-ink bg-graphite text-paper p-8 md:p-12 text-center flex flex-col items-center justify-center">
        <h2 className="uppercase font-bold text-lg md:text-xl tracking-wider mb-6">
          {missionTitle}
        </h2>
        <div className="space-y-3 font-mono text-sm md:text-base text-paper/90">
          {missionItems.map((item, idx) => (
            <p key={idx}>· {item}</p>
          ))}
        </div>
      </Reveal>

      {/* Four Images Section (Placed at the bottom) */}
      <Reveal as="section" className="border-b-2 border-ink bg-ink">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-[2px]">
          <div className="aspect-[4/3] w-full overflow-hidden bg-paper">
            <img
              src={getGalleryImage(0, aboutGallery1)}
              alt="Artchitectours guide leading a small group through a city"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="aspect-[4/3] w-full overflow-hidden bg-paper">
            <img
              src={getGalleryImage(1, aboutGallery2)}
              alt="Architecture tour group examining a building facade"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="aspect-[4/3] w-full overflow-hidden bg-paper">
            <img
              src={getGalleryImage(2, aboutGallery3)}
              alt="Architect-guide presenting a project on location"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="aspect-[4/3] w-full overflow-hidden bg-paper">
            <img
              src={getGalleryImage(3, aboutGallery4)}
              alt="Travellers touring a modern architectural landmark"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </Reveal>
    </Layout>
  );
}
