import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, StatCounter, LoadingState, ErrorState } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { useStats } from "@/hooks/use-api";
import { useLanguage } from "../lib/i18n";

import about1 from "@/assets/about1.jpeg";
import about2 from "@/assets/about2.jpeg";
import about3 from "@/assets/about3.jpeg";
import about4 from "@/assets/about4.jpeg";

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
  const { data, isLoading, isError } = useStats();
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

  return (
    <Layout>
      {/* Page Title (Left Aligned with px-10) */}
      <div className="relative border-b-2 border-ink bg-paper px-6 md:px-10 pt-10 pb-6 md:pb-8">
        <div className="w-full">
          {t("about.eyebrow") && (
            <p className="uppercase tracking-[0.2em] text-xs text-graphite mb-4">
              {t("about.eyebrow")}
            </p>
          )}
          <h1 className="uppercase font-bold tracking-tight text-3xl md:text-5xl lg:text-6xl leading-[1.05] text-ink">
            {t("about.title")}
          </h1>
          {t("about.intro") && (
            <p className="mt-6 text-sm md:text-base text-graphite leading-relaxed text-justify w-full">
              {t("about.intro")}
            </p>
          )}
        </div>
      </div>

      {/* Company Statistics Counters (Stats Grid at the top) */}
      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState />
      ) : (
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
      )}

      {/* Explain Us Section */}
      <Reveal as="section" className="border-b-2 border-ink px-6 md:px-10 py-10 md:py-14 bg-paper">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl md:text-3xl text-center font-normal leading-normal text-ink mb-10">
            {t("about.heading")}
          </h2>

          <div className="space-y-6 text-sm md:text-base leading-relaxed text-graphite">
            <p>{t("about.p1")}</p>
            <p>{t("about.p2")}</p>
            <p>{t("about.p3")}</p>
            <p>{t("about.p4")}</p>
            <p>
              {t("about.p5_part1")}
              <strong>event, journey or guided visit</strong>
              {t("about.p5_part2")}
            </p>
            <p>
              {t("about.p6_part1")}
              <a href="mailto:info@artchitectours.com" className="text-coral hover:underline">
                info@artchitectours.com
              </a>
              {t("about.p6_part2")}
            </p>
          </div>
        </div>
      </Reveal>

      {/* Our Mission Section (Grey Background, Middle Alignment) */}
      <Reveal as="section" className="border-b-2 border-ink bg-graphite text-paper p-8 md:p-12 text-center flex flex-col items-center justify-center">
        <h2 className="uppercase font-bold text-lg md:text-xl tracking-wider mb-6">
          · OUR MISSION
        </h2>
        <div className="space-y-3 font-mono text-sm md:text-base text-paper/90">
          <p>· Continuous itinerary improvement</p>
          <p>· Specialized guides</p>
          <p>· Tailor-Made experiences</p>
          <p>· Expert local knowledge</p>
        </div>
      </Reveal>

      {/* Four Images Section (Placed at the bottom) */}
      <Reveal as="section" className="border-b-2 border-ink bg-ink">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-[2px]">
          <div className="aspect-[4/3] w-full overflow-hidden bg-paper">
            <img src={about1} alt="About Us 1" className="w-full h-full object-cover" />
          </div>
          <div className="aspect-[4/3] w-full overflow-hidden bg-paper">
            <img src={about2} alt="About Us 2" className="w-full h-full object-cover" />
          </div>
          <div className="aspect-[4/3] w-full overflow-hidden bg-paper">
            <img src={about3} alt="About Us 3" className="w-full h-full object-cover" />
          </div>
          <div className="aspect-[4/3] w-full overflow-hidden bg-paper">
            <img src={about4} alt="About Us 4" className="w-full h-full object-cover" />
          </div>
        </div>
      </Reveal>
    </Layout>
  );
}
