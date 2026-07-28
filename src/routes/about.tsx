import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Layout } from "@/components/site/Layout";
import { PageTitle, StatCounter, LoadingState, ErrorState } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { LightboxTrigger } from "@/components/site/Lightbox";
import { useStats } from "@/hooks/use-api";
import hero from "@/assets/hero-architecture.jpg";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import { useLanguage } from "../lib/i18n";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Artchitectours — Architecture Travel Agency Since 2005" },
      {
        name: "description",
        content:
          "Artchitectours started in 2005 with guided architecture visits in Barcelona and grew into a worldwide network of architect-guides in 90+ cities.",
      },
    ],
  }),
  component: Page,
});

function Page() {
  const [isOpen, setIsOpen] = useState(false);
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
      <PageTitle eyebrow={t("about.eyebrow")} title={t("about.title")} intro={t("about.intro")} />

      <div className="relative h-[42vh] min-h-[320px] border-b-2 border-ink overflow-hidden">
        <LightboxTrigger src={hero} alt="Contemporary architecture">
          <img
            src={hero}
            alt="Contemporary architecture"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </LightboxTrigger>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState />
      ) : (
        <Reveal>
          <div className="grid grid-cols-2 md:grid-cols-5">
            {stats.map((s) => (
              <div
                key={s.l}
                className="border-2 border-ink -m-[1px] p-6 md:p-8 min-h-[140px] flex flex-col items-center justify-center text-center"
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

      <Reveal as="section" className="border-y-2 border-ink px-6 md:px-12 py-10 md:py-14 bg-paper">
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

      <Reveal as="section" className="border-b-2 border-ink bg-graphite text-paper p-8 md:p-12">
        <h2 className="uppercase font-bold text-2xl md:text-3xl">{t("about.mission_title")}</h2>
        <p className="mt-4 max-w-3xl text-sm md:text-base leading-relaxed">
          {t("about.mission_desc")}
        </p>
      </Reveal>

      <Reveal as="section" className="border-b-2 border-ink bg-paper text-ink">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-6 md:px-12 py-6 flex items-center justify-between text-left focus:outline-none hover:bg-neutral-100/50 transition-colors"
        >
          <div className="flex flex-col">
            <span className="uppercase font-mono text-[10px] tracking-wider text-ink/40">
              {t("about.keep_updated")}
            </span>
            <span className="uppercase font-bold text-lg md:text-xl text-ink">
              {t("about.newsletter_title")}
            </span>
          </div>
          <span
            className={`text-sm transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
          >
            ▼
          </span>
        </button>

        <div
          className={`overflow-hidden transition-all duration-300 ${isOpen ? "max-h-[1400px] border-t-2 border-ink bg-neutral-100/30 p-8 md:p-12" : "max-h-0"}`}
        >
          <div className="max-w-xl mx-auto">
            <p className="text-xs md:text-sm text-graphite text-center mb-8">
              {t("about.newsletter_desc")}
            </p>
            <NewsletterForm />
          </div>
        </div>
      </Reveal>
    </Layout>
  );
}
