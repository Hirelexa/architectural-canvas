import { createFileRoute } from "@tanstack/react-router";
import { localizedSeo } from "@/lib/seo-i18n";
import { buildHead } from "@/lib/seo";
import { useState } from "react";
import { Layout } from "@/components/site/Layout";
import { ErrorState } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { useCmsPage, getCmsSection } from "@/hooks/use-api";
import { useLanguage } from "@/lib/i18n";

export const Route = createFileRoute("/csr")({
  head: () =>
    buildHead({
      ...localizedSeo("csr", {
        title: "Corporate Social Responsibility (CSR) · Artchitectours",
        description:
          "At Artchitectours, we recognize travel's impact on communities and the environment. Read about our UNICEF Pymes Amigas partnership and CO2 offset program.",
      }),
      rawTitle: true,
      path: "/csr",
    }),
  component: CSRPage,
});

function CSRPage() {
  const { t } = useLanguage();
  const [activeCsrTab, setActiveCsrTab] = useState<"unicef" | "co2">("unicef");
  const cmsPageQuery = useCmsPage("csr");

  const isError = cmsPageQuery.isError;

  // Note: no longer gating the whole page behind isLoading — that meant search/AI
  // crawlers only ever saw a bare "Loading…" shell in the raw server-rendered HTML,
  // since this data is fetched client-side rather than via a route loader. Falling
  // back to real copy below keeps the page readable on first paint.
  if (isError)
    return (
      <Layout>
        <ErrorState />
      </Layout>
    );

  // CMS Section Values
  const introCms = getCmsSection(cmsPageQuery.data, "intro");
  const heading = introCms?.title || t("csr.title", "Corporate Social Responsibility");
  const intro =
    introCms?.body ||
    t(
      "csr.intro",
      "We recognize the profound impact of travel and architecture on local communities and the environment.",
    );

  const principlesCms = getCmsSection(cmsPageQuery.data, "principles");
  const principles = principlesCms?.items.length
    ? principlesCms.items.map((i) => ({ t: i.title || "", body: i.body || "" }))
    : [];

  const unicefMain = getCmsSection(cmsPageQuery.data, "unicef_main");
  // unicef_photos title field doubles as the second photo URL — see JSX below.
  const unicefPhotos = getCmsSection(cmsPageQuery.data, "unicef_photos");
  const unicefStat1 = getCmsSection(cmsPageQuery.data, "unicef_stat1");
  const unicefStat2 = getCmsSection(cmsPageQuery.data, "unicef_stat2");
  const co2Main = getCmsSection(cmsPageQuery.data, "co2_main");

  const co2Table = getCmsSection(cmsPageQuery.data, "co2_table");
  const co2Rows = co2Table?.items.length
    ? co2Table.items.map((i) => ({
        trip: i.title || "",
        days: i.subtitle || "",
        offset: i.body || "",
      }))
    : [];

  const co2ProjectsCms = getCmsSection(cmsPageQuery.data, "co2_projects");
  const co2Projects = co2ProjectsCms?.items.length
    ? co2ProjectsCms.items.map((i) => i.image_url).filter(Boolean)
    : [];

  return (
    <Layout breadcrumbs={[{ label: t("nav.csr", "CSR") }]} backFallback="/">
      {/* Page Title (Left Aligned matching destinations/tours) */}
      <div className="relative border-b-2 border-ink bg-paper px-6 md:px-10 pt-10 pb-6 md:pb-8">
        <div className="w-full">
          <p className="uppercase tracking-[0.2em] text-xs text-graphite mb-4">
            · {t("csr.eyebrow", "CSR")}
          </p>
          {heading && (
            <h1 className="uppercase font-bold tracking-tight text-3xl md:text-5xl lg:text-6xl leading-[1.05] text-ink">
              {heading}
            </h1>
          )}
          {intro && (
            <p className="mt-6 text-sm md:text-base text-graphite leading-relaxed text-justify w-full whitespace-pre-line">
              {intro}
            </p>
          )}
        </div>
      </div>

      {/* Tab Switcher & Content */}
      <Reveal
        as="section"
        className="px-6 md:px-10 py-10 md:py-16 font-mono bg-paper border-b-2 border-ink"
      >
        <div className="max-w-5xl mx-auto w-full">
          <h2 className="text-lg md:text-2xl font-bold uppercase tracking-wide text-ink mb-6">
            {t("csr.initiatives_title", "Our CSR Initiatives")}
          </h2>
          {/* CSR Tab Switches */}
          <div className="grid grid-cols-1 md:grid-cols-2 border-2 border-ink -m-[1px] bg-paper">
            {/* UNICEF TAB */}
            <button
              onClick={() => setActiveCsrTab("unicef")}
              className={`p-4 md:p-6 text-left border-b-2 md:border-b-0 md:border-r-2 border-ink transition-colors cursor-pointer flex justify-between items-center ${
                activeCsrTab === "unicef"
                  ? "bg-[#cde4f5] text-ink"
                  : "bg-paper text-ink hover:bg-neutral-500/5"
              }`}
            >
              <div>
                <h3 className="text-sm md:text-base font-extrabold uppercase tracking-wider">
                  {t("csr.unicef_tab_title", "UNICEF · Pymes Amigas")}
                </h3>
                <span className="text-[10px] md:text-xs text-graphite/70 uppercase tracking-widest mt-1 block">
                  {t("csr.unicef_partner_since", "Partner since 2021")}
                </span>
              </div>
              <span className="text-lg md:text-xl font-bold">
                {activeCsrTab === "unicef" ? "×" : "+"}
              </span>
            </button>

            {/* CO2 TAB */}
            <button
              onClick={() => setActiveCsrTab("co2")}
              className={`p-4 md:p-6 text-left transition-colors cursor-pointer flex justify-between items-center ${
                activeCsrTab === "co2"
                  ? "bg-[#cde4f5] text-ink"
                  : "bg-paper text-ink hover:bg-neutral-500/5"
              }`}
            >
              <div>
                <h3 className="text-sm md:text-base font-extrabold uppercase tracking-wider">
                  {t("csr.co2_tab_title", "CO2 Offset · Sustainability")}
                </h3>
                <span className="text-[10px] md:text-xs text-graphite/70 uppercase tracking-widest mt-1 block">
                  {t("csr.co2_tab_subtitle", "Offsetting travel emissions")}
                </span>
              </div>
              <span className="text-lg md:text-xl font-bold">
                {activeCsrTab === "co2" ? "×" : "+"}
              </span>
            </button>
          </div>

          {/* Tab Content Block */}
          <div className="border-x-2 border-b-2 border-ink bg-paper p-6 md:p-8">
            {activeCsrTab === "unicef" ? (
              /* UNICEF TAB CONTENT */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Vertical Image */}
                <div className="lg:col-span-4 relative border-2 border-ink rounded bg-paper overflow-hidden aspect-[3/4] w-full max-w-sm mx-auto lg:mx-0">
                  <img
                    src={unicefMain?.image_url || undefined}
                    alt="UNICEF Partner Program"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Right Column: Text content & stats & horiz images */}
                <div className="lg:col-span-8 flex flex-col gap-6">
                  {/* Paragraphs - Side by Side */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 text-xs md:text-sm text-graphite leading-relaxed text-justify">
                    <p>
                      {unicefMain?.title ||
                        t(
                          "csr.unicef_p1",
                          "Since 2021, Artchitectours has been part of UNICEF's Pymes Amigas program — an initiative designed for small and medium-sized enterprises, professional associations and other private-sector groups committed to childhood and sustainable development. We contribute an annual donation to UNICEF Spain's \"Multiplica por la Infancia\" scheme, which pools many small collaborations to multiply their impact.",
                        )}
                    </p>
                    <p>
                      {unicefMain?.subtitle ||
                        t(
                          "csr.unicef_p2",
                          "Multiplica entities donate to Escuelas para África (Schools for Africa), an initiative founded in 2004 with the Nelson Mandela Foundation and the Peter Krämer Foundation to build child-friendly schools — safe spaces that pair education with access to water, healthcare, food and sanitation.",
                        )}
                    </p>
                  </div>

                  {/* Stats Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 border-2 border-ink -m-[1px] bg-paper">
                    <div className="p-4 md:p-6 border-b-2 sm:border-b-0 sm:border-r-2 border-ink flex flex-col">
                      <span className="text-2xl md:text-4xl font-extrabold text-ink tracking-tight">
                        {unicefStat1?.title || "28.5M"}
                      </span>
                      <span className="text-[9px] md:text-[10px] text-graphite/80 uppercase tracking-wider mt-2 font-mono leading-snug">
                        {unicefStat1?.subtitle ||
                          t("csr.unicef_stat1_label", "Children reached since 2005")}
                      </span>
                    </div>
                    <div className="p-4 md:p-6 flex flex-col">
                      <span className="text-2xl md:text-4xl font-extrabold text-ink tracking-tight">
                        {unicefStat2?.title || "13"}
                      </span>
                      <span className="text-[9px] md:text-[10px] text-graphite/80 uppercase tracking-wider mt-2 font-mono leading-snug">
                        {unicefStat2?.subtitle ||
                          t(
                            "csr.unicef_stat2_label",
                            "African countries, with a focus on children with disabilities",
                          )}
                      </span>
                    </div>
                  </div>

                  {/* Two Images Side-by-Side */}
                  <div className="flex flex-col gap-2">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="aspect-[4/3] border-2 border-ink bg-paper overflow-hidden">
                        <img
                          src={unicefPhotos?.image_url || undefined}
                          alt="UNICEF partnership signing handshake"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="aspect-[4/3] border-2 border-ink bg-paper overflow-hidden">
                        <img
                          src={unicefPhotos?.title || undefined}
                          alt="UNICEF partnership signing review"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    <span className="text-[9px] md:text-[10px] text-graphite/70 italic mt-1 block">
                      {unicefMain?.body ||
                        t(
                          "csr.unicef_caption",
                          "The CEO of Artchitectours, Mr. Jordi Puig, with the Member of the Board of Trustees of UNICEF Spanish Committee, Mrs. Anna Folch.",
                        )}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* CO2 FOOTPRINT TAB CONTENT */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Valley Landscape */}
                <div className="lg:col-span-5 border-2 border-ink rounded bg-paper overflow-hidden aspect-[4/3] w-full">
                  <img
                    src={co2Main?.image_url || undefined}
                    alt="Green forestry carbon offsetting"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Right Column: Paragraph, Table, Thumbnails */}
                <div className="lg:col-span-7 flex flex-col gap-6">
                  {/* Paragraph */}
                  <div className="text-xs md:text-sm text-graphite leading-relaxed text-justify">
                    <p>
                      {co2Main?.body ||
                        t(
                          "csr.co2_p1",
                          "Our commitment to the environment is a priority that guides all our actions. Through our partnership with Sustainable Travel International (STI) — an organization that has connected travelers and businesses with verified carbon-offset projects since 2002 — we offset 100% of the CO₂ emissions generated by our trips, investing in audited international projects that protect vulnerable ecosystems and promote renewable energy.",
                        )}
                    </p>
                  </div>

                  {/* Offset table */}
                  <div className="border-2 border-ink -m-[1px] bg-paper overflow-x-auto">
                    <table className="w-full border-collapse font-mono text-xs md:text-sm text-left">
                      <thead>
                        <tr className="bg-ink text-paper border-b-2 border-ink">
                          <th className="p-2 md:p-3 uppercase tracking-wider">
                            {t("csr.table_trip", "Trip")}
                          </th>
                          <th className="p-2 md:p-3 uppercase tracking-wider text-center">
                            {t("csr.table_days", "Days")}
                          </th>
                          <th className="p-2 md:p-3 uppercase tracking-wider text-right">
                            {t("csr.table_offset", "CO₂ Offset")}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {(() => {
                          const defaultRows = [
                            { trip: "Finland · Alvar Aalto", days: "8", offset: "15.625 t" },
                            {
                              trip: "Barcelona · Legacy Architecture",
                              days: "7",
                              offset: "26.25 t",
                            },
                            { trip: "Japan", days: "15", offset: "588 t" },
                          ];
                          const rows = co2Table?.items.length
                            ? co2Table.items.map((i) => ({
                                trip: i.title || "",
                                days: i.subtitle || "",
                                offset: i.body || "",
                              }))
                            : defaultRows;
                          return rows.map((r, idx) => (
                            <tr key={idx} className="border-b border-ink/20">
                              <td className="p-2 md:p-3 font-semibold text-ink">{r.trip}</td>
                              <td className="p-2 md:p-3 text-center text-graphite">{r.days}</td>
                              <td className="p-2 md:p-3 text-right text-coral font-bold">
                                {r.offset}
                              </td>
                            </tr>
                          ));
                        })()}
                      </tbody>
                    </table>
                  </div>

                  {/* Thumbnail Row */}
                  {co2Projects.filter(Boolean).length > 0 && (
                    <div className="flex flex-col gap-3 border-t border-ink/20 pt-4">
                      <span className="text-[10px] md:text-xs text-graphite font-bold uppercase tracking-wider">
                        {t("csr.co2_projects_title", "Projects we help support")}
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4">
                        {co2Projects
                          .filter((url): url is string => Boolean(url))
                          .map((imgUrl, idx) => (
                            <div
                              key={idx}
                              className="aspect-[4/3] border-2 border-ink bg-paper overflow-hidden group"
                            >
                              <img
                                src={imgUrl}
                                alt={`Support project thumbnail ${idx + 1}`}
                                loading="lazy"
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* CSR Principles (Footer Grid) */}
          {principles.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-2 border-ink -m-[1px] bg-paper mt-8 text-[11px] leading-relaxed">
              {principles.map((p, i) => (
                <div
                  key={i}
                  className="p-4 md:p-5 border-b-2 sm:border-b-0 lg:border-b-0 sm:border-r-2 last:border-r-0 lg:last:border-r-0 border-ink flex flex-col gap-2"
                >
                  <span className="font-extrabold uppercase text-ink tracking-wider">{p.t}</span>
                  <p className="text-graphite text-left leading-relaxed">{p.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </Reveal>
    </Layout>
  );
}
