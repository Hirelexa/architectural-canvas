import { createFileRoute } from "@tanstack/react-router";
import { localizedSeo } from "@/lib/seo-i18n";
import { buildHead } from "@/lib/seo";
import { TRIPS_SITE_URL } from "@/lib/site";
import { Layout } from "@/components/site/Layout";
import { PageTitle, LinkButton, CoralBadge } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { LightboxTrigger } from "@/components/site/Lightbox";
import { useLanguage } from "../lib/i18n";

export const Route = createFileRoute("/architecture-trips")({
  head: () =>
    buildHead({
      ...localizedSeo("architecture-trips", {
        title: "Multi-Day Architecture Study Trips · Artchitectours",
        description:
          "Multi-day architecture study trips, curated and led by local architects. Explore programmed departures and tailor-made expeditions worldwide.",
      }),
      rawTitle: true,
      path: "/architecture-trips",
    }),
  component: Page,
});

function Page() {
  const { t } = useLanguage();

  return (
    <Layout
      breadcrumbs={[{ label: t("nav.architecture_trips", "Architecture Trips") }]}
      backFallback="/"
    >
      <PageTitle eyebrow={t("trips.eyebrow")} title={t("trips.title")} intro={t("trips.intro")} />

      <div className="grid grid-cols-1 lg:grid-cols-2 border-b-2 border-ink">
        <div className="relative min-h-[380px] border-b-2 lg:border-b-0 lg:border-r-2 border-ink overflow-hidden">
          <LightboxTrigger src="" alt="Architecture trip group">
            <img
              src=""
              alt="Architecture trip group"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </LightboxTrigger>
        </div>
        <div className="bg-graphite text-paper p-8 md:p-12">
          <p className="text-xs uppercase tracking-[0.2em] opacity-80">· {t("trips.tag")}</p>
          <h2 className="mt-4 uppercase font-bold text-2xl md:text-4xl leading-tight">
            {t("trips.section_title")}
          </h2>
          <p className="mt-6 text-sm md:text-base leading-relaxed max-w-xl">
            {t("trips.section_desc")}
          </p>
          <div className="mt-8 flex gap-3 flex-wrap">
            <LinkButton to="/contact" variant="coral">
              {t("trips.plan_button")}
            </LinkButton>
            <LinkButton to="/tailor-made-tours" variant="outline-light">
              {t("trips.tailor_button")}
            </LinkButton>
          </div>
        </div>
      </div>

      <Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Academic", key: "trips.academic" },
            { label: "Professional", key: "trips.professional" },
            { label: "Ludic", key: "trips.ludic" },
            { label: "University", key: "trips.university" },
          ].map((c) => (
            <div
              key={c.label}
              className="border-2 border-ink -m-[1px] p-8 md:p-10 min-h-[220px] flex flex-col justify-between transition-colors hover:bg-neutral-500/10"
            >
              <h3 className="uppercase font-bold text-lg">{t(c.key)}</h3>
              <div className="mt-6">
                <CoralBadge>{t("nav.tours", "Tours")}</CoralBadge>
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal as="section" className="border-t-2 border-ink px-6 md:px-12 py-10 md:py-14">
        <p className="uppercase text-xs tracking-[0.2em] text-graphite mb-4">
          · {t("trips.charge_of")}
        </p>
        <ul className="max-w-3xl space-y-2 text-sm md:text-base leading-relaxed text-graphite list-disc pl-5">
          <li>{t("trips.li1")}</li>
          <li>{t("trips.li2")}</li>
          <li>{t("trips.li3")}</li>
          <li>{t("trips.li4")}</li>
          <li>{t("trips.li5")}</li>
          <li>{t("trips.li6")}</li>
        </ul>
        <p className="mt-6 max-w-3xl text-sm md:text-base leading-relaxed text-graphite">
          {t("trips.catalogue_p")}{" "}
          {/* Sibling trips website — same origin setting as the home-page link
              (VITE_TRIPS_SITE_URL), so preview and production stay consistent. */}
          <a href={`${TRIPS_SITE_URL}/trips`} className="underline">
            {new URL(TRIPS_SITE_URL).host.replace(/^www\./, "")}
          </a>
          .
        </p>
      </Reveal>
    </Layout>
  );
}
