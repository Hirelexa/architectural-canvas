import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Layout } from "@/components/site/Layout";
import { LoadingState, ErrorState } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { useLanguage } from "../lib/i18n";

import about1 from "@/assets/about1.jpeg";
import about2 from "@/assets/about2.jpeg";
import about3 from "@/assets/about3.jpeg";
import about4 from "@/assets/about4.jpeg";
import about5 from "@/assets/about5.jpeg";
import about6 from "@/assets/about6.jpeg";
import about7 from "@/assets/about7.jpeg";
import about8 from "@/assets/about8.jpeg";
import about9 from "@/assets/about9.jpeg";
import unicefImg from "@/assets/unicef.jpg";

export const Route = createFileRoute("/csr")({
  head: () => ({
    meta: [
      { title: "Corporate Social Responsibility (CSR) · Artchitectours" },
      {
        name: "description",
        content:
          "At Artchitectours, we recognize the profound impact of travel and architecture on local communities and the environment. Read about our UNICEF Pymes Amigas and CO2 Footprint initiatives.",
      },
    ],
  }),
  component: CSRPage,
});

function CSRPage() {
  const { t } = useLanguage();
  const [activeCsrTab, setActiveCsrTab] = useState<"unicef" | "co2">("unicef");

  return (
    <Layout>
      {/* Page Title (Left Aligned with px-10 matching destinations/tours) */}
      <div className="relative border-b-2 border-ink bg-paper px-6 md:px-10 pt-10 pb-6 md:pb-8">
        <div className="w-full">
          <p className="uppercase tracking-[0.2em] text-xs text-graphite mb-4">
            · CSR
          </p>
          <h1 className="uppercase font-bold tracking-tight text-3xl md:text-5xl lg:text-6xl leading-[1.05] text-ink">
            Corporate Social Responsibility
          </h1>
          <p className="mt-6 text-sm md:text-base text-graphite leading-relaxed text-justify w-full uppercase">
            At Artchitectours, we recognize the profound impact of travel and architecture on local communities and the environment. Our commitment to CSR reflects our dedication to ethical and sustainable practices.
          </p>
        </div>
      </div>

      {/* Tab Switcher & Content */}
      <Reveal as="section" className="px-6 md:px-10 py-10 md:py-16 font-mono bg-paper border-b-2 border-ink">
        <div className="max-w-5xl mx-auto w-full">
          {/* CSR Tab Switches */}
          <div className="grid grid-cols-1 md:grid-cols-2 border-2 border-ink -m-[1px] bg-paper">
            {/* UNICEF TAB */}
            <button
              onClick={() => setActiveCsrTab("unicef")}
              className={`p-4 md:p-6 text-left border-b-2 md:border-b-0 md:border-r-2 border-ink transition-colors cursor-pointer flex justify-between items-center ${
                activeCsrTab === "unicef" ? "bg-[#cde4f5] text-ink" : "bg-paper text-ink hover:bg-neutral-500/5"
              }`}
            >
              <div>
                <h3 className="text-sm md:text-base font-extrabold uppercase tracking-wider">
                  UNICEF · Pymes Amigas
                </h3>
                <span className="text-[10px] md:text-xs text-graphite/70 uppercase tracking-widest mt-1 block">
                  Partner since 2021
                </span>
              </div>
              <span className="text-lg md:text-xl font-bold">
                {activeCsrTab === "unicef" ? "×" : "+"}
              </span>
            </button>

            {/* CO2 FOOTPRINT TAB */}
            <button
              onClick={() => setActiveCsrTab("co2")}
              className={`p-4 md:p-6 text-left transition-colors cursor-pointer flex justify-between items-center ${
                activeCsrTab === "co2" ? "bg-[#cde4f5] text-ink" : "bg-paper text-ink hover:bg-neutral-500/5"
              }`}
            >
              <div>
                <h3 className="text-sm md:text-base font-extrabold uppercase tracking-wider">
                  CO₂ Footprint
                </h3>
                <span className="text-[10px] md:text-xs text-graphite/70 uppercase tracking-widest mt-1 block">
                  Carbon offsetting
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
                    src={about8}
                    alt="UNICEF Partner Program"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Right Column: Text content & stats & horiz images */}
                <div className="lg:col-span-8 flex flex-col gap-6">
                  {/* Paragraphs - Side by Side */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 text-xs md:text-sm text-graphite leading-relaxed text-justify">
                    <p>
                      Since 2021, Artchitectours has been part of UNICEF's <strong className="text-ink font-bold">Pymes Amigas</strong> program — an initiative designed for small and medium-sized enterprises, professional associations and other private-sector groups committed to childhood and sustainable development. We contribute an annual donation to UNICEF Spain's <strong className="text-ink font-bold">"Multiplica por la Infancia"</strong> scheme, which pools many small collaborations to multiply their impact.
                    </p>
                    <p>
                      <strong className="text-ink font-bold">Multiplica</strong> entities donate to <strong className="text-ink font-bold">Escuelas para África</strong> (Schools for Africa), an initiative founded in 2004 with the Nelson Mandela Foundation and the Peter Krämer Foundation to build child-friendly schools — safe spaces that pair education with access to water, healthcare, food and sanitation.
                    </p>
                  </div>

                  {/* Stats Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 border-2 border-ink -m-[1px] bg-paper">
                    <div className="p-4 md:p-6 border-b-2 sm:border-b-0 sm:border-r-2 border-ink flex flex-col">
                      <span className="text-2xl md:text-4xl font-extrabold text-ink tracking-tight">
                        28.5M
                      </span>
                      <span className="text-[9px] md:text-[10px] text-graphite/80 uppercase tracking-wider mt-2 font-mono leading-snug">
                        Children reached since 2005
                      </span>
                    </div>
                    <div className="p-4 md:p-6 flex flex-col">
                      <span className="text-2xl md:text-4xl font-extrabold text-ink tracking-tight">
                        13
                      </span>
                      <span className="text-[9px] md:text-[10px] text-graphite/80 uppercase tracking-wider mt-2 font-mono leading-snug">
                        African countries, with a focus on children with disabilities
                      </span>
                    </div>
                  </div>

                  {/* Two Images Side-by-Side */}
                  <div className="flex flex-col gap-2">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="aspect-[4/3] border-2 border-ink bg-paper overflow-hidden">
                        <img
                          src={about5}
                          alt="UNICEF partnership signing handshake"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="aspect-[4/3] border-2 border-ink bg-paper overflow-hidden">
                        <img
                          src={about6}
                          alt="UNICEF partnership signing review"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    <span className="text-[9px] md:text-[10px] text-graphite/70 italic mt-1 block">
                      The CEO of Artchitectours, Mr. Jordi Puig, with the Member of the Board of Trustees of UNICEF Spanish Committee, Mrs. Anna Folch.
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
                    src={about9}
                    alt="Green forestry carbon offsetting"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Right Column: Paragraph, Table, Thumbnails */}
                <div className="lg:col-span-7 flex flex-col gap-6">
                  {/* Paragraph */}
                  <div className="text-xs md:text-sm text-graphite leading-relaxed text-justify">
                    <p>
                      Our commitment to the environment is a priority that guides all our actions. Through our partnership with <strong className="text-ink font-bold">Sustainable Travel International (STI)</strong> — an organization that has connected travelers and businesses with verified carbon-offset projects since 2002 — we offset 100% of the CO₂ emissions generated by our trips, investing in audited international projects that protect vulnerable ecosystems and promote renewable energy.
                    </p>
                  </div>

                  {/* Offset table */}
                  <div className="border-2 border-ink -m-[1px] bg-paper overflow-x-auto">
                    <table className="w-full border-collapse font-mono text-xs md:text-sm text-left">
                      <thead>
                        <tr className="bg-ink text-paper border-b-2 border-ink">
                          <th className="p-2 md:p-3 uppercase tracking-wider">Trip</th>
                          <th className="p-2 md:p-3 uppercase tracking-wider text-center">Days</th>
                          <th className="p-2 md:p-3 uppercase tracking-wider text-right">CO₂ Offset</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-ink/20">
                          <td className="p-2 md:p-3 font-semibold text-ink">Finland · Alvar Aalto</td>
                          <td className="p-2 md:p-3 text-center text-graphite">8</td>
                          <td className="p-2 md:p-3 text-right text-coral font-bold">15.625 t</td>
                        </tr>
                        <tr className="border-b border-ink/20">
                          <td className="p-2 md:p-3 font-semibold text-ink">Barcelona · Legacy Architecture</td>
                          <td className="p-2 md:p-3 text-center text-graphite">7</td>
                          <td className="p-2 md:p-3 text-right text-coral font-bold">26.25 t</td>
                        </tr>
                        <tr className="border-b border-ink/20">
                          <td className="p-2 md:p-3 font-semibold text-ink">Japan</td>
                          <td className="p-2 md:p-3 text-center text-graphite">15</td>
                          <td className="p-2 md:p-3 text-right text-coral font-bold">588 t</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Thumbnail Row */}
                  <div className="flex flex-col gap-2 border-t border-ink/20 pt-4">
                    <span className="text-[10px] md:text-xs text-graphite font-bold uppercase tracking-wider">
                      Projects we help support
                    </span>
                    <div className="grid grid-cols-7 gap-1 md:gap-2">
                      {[about1, about2, about3, about4, about7, about8, about5].map((img, idx) => (
                        <div key={idx} className="aspect-square border border-ink bg-paper overflow-hidden">
                          <img
                            src={img}
                            alt={`Support project thumbnail ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* CSR Principles (Footer Grid of 5 columns) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-2 border-ink -m-[1px] bg-paper mt-8 text-[11px] leading-relaxed">
            {/* Col 1 */}
            <div className="p-4 md:p-5 border-b-2 sm:border-b-0 lg:border-b-0 sm:border-r-2 border-ink flex flex-col gap-2">
              <span className="font-extrabold uppercase text-ink tracking-wider">
                Sustainable Travel
              </span>
              <p className="text-graphite text-justify">
                We prioritize eco-friendly travel options and support local businesses to minimize our carbon footprint.
              </p>
            </div>
            {/* Col 2 */}
            <div className="p-4 md:p-5 border-b-2 lg:border-b-0 sm:border-b-0 lg:border-r-2 border-ink flex flex-col gap-2">
              <span className="font-extrabold uppercase text-ink tracking-wider">
                Community Connection
              </span>
              <p className="text-graphite text-justify">
                Our tours are designed to respect local cultures and foster genuine engagement with the communities we visit.
              </p>
            </div>
            {/* Col 3 */}
            <div className="p-4 md:p-5 border-b-2 lg:border-b-0 lg:border-r-2 border-ink flex flex-col gap-2">
              <span className="font-extrabold uppercase text-ink tracking-wider">
                Education & Awareness
              </span>
              <p className="text-graphite text-justify">
                We raise awareness about architectural conservation and sustainable design through our travel programs.
              </p>
            </div>
            {/* Col 4 */}
            <div className="p-4 md:p-5 border-b-2 sm:border-b-0 lg:border-r-2 border-ink flex flex-col gap-2">
              <span className="font-extrabold uppercase text-ink tracking-wider">
                Local Partnerships
              </span>
              <p className="text-graphite text-justify">
                A portion of our profits is allocated to local organizations focused on conservation, education and community development.
              </p>
            </div>
            {/* Col 5 */}
            <div className="p-4 md:p-5 flex flex-col gap-2">
              <span className="font-extrabold uppercase text-ink tracking-wider">
                Employee Development
              </span>
              <p className="text-graphite text-justify">
                We invest in training our own team, so socially responsible practice runs through every trip we design.
              </p>
            </div>
          </div>
        </div>
      </Reveal>
    </Layout>
  );
}
