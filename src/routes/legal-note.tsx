import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { Reveal } from "@/components/site/Reveal";
import { useLanguage } from "@/lib/i18n";
import { useCmsPage, getCmsSection } from "@/hooks/use-api";
import {
  ShieldCheck,
  FileText,
  Lock,
  Scale,
  Building2,
  Mail,
  Phone,
  MapPin,
  Cookie,
  AlertCircle,
} from "lucide-react";

const LEGAL_URL = "https://architectural-canvas-three.vercel.app/legal-note";

export const Route = createFileRoute("/legal-note")({
  head: () => ({
    meta: [
      { title: "Legal Note & Notice — Artchitectours" },
      {
        name: "description",
        content:
          "Legal notice, terms of use, intellectual property, and data protection privacy information for Artchitectours Travel.",
      },
      { property: "og:title", content: "Legal Note & Notice — Artchitectours" },
      {
        property: "og:description",
        content: "Legal notice and terms of use for Artchitectours Travel.",
      },
      { property: "og:url", content: LEGAL_URL },
    ],
    links: [{ rel: "canonical", href: LEGAL_URL }],
  }),
  component: LegalNotePage,
});

function LegalNotePage() {
  const { t } = useLanguage();
  const cmsPageQuery = useCmsPage("legal-note");
  const heroSection = getCmsSection(cmsPageQuery.data, "hero");

  return (
    <Layout
      breadcrumbs={[{ label: t("nav.legal_note", "Legal Notice") }]}
      backFallback="/"
    >
      {/* Header Banner */}
      <Reveal
        as="section"
        className="bg-ink text-paper px-6 md:px-12 py-12 md:py-16 border-b-2 border-ink"
      >
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="flex items-center gap-2 text-xs md:text-sm font-bold uppercase tracking-widest text-[#FF6B5A]">
            <ShieldCheck className="w-4 h-4" />
            <span>{heroSection?.subtitle || t("legal.official_info", "Official Information & Legal Terms")}</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-tight">
            {heroSection?.title || t("legal.notice_title", "Legal Note & Notice")}
          </h1>
          <p className="text-sm md:text-base text-neutral-300 max-w-3xl leading-relaxed">
            {heroSection?.body || "In compliance with information society services and electronic commerce regulations, this document establishes the general terms, legal conditions, privacy frameworks, and intellectual property rights governing Artchitectours Travel services."}
          </p>
        </div>
      </Reveal>

      {/* Main Content Area */}
      <div className="px-6 md:px-12 py-12 md:py-16 bg-paper text-ink">
        <div className="max-w-5xl mx-auto space-y-12">
          {/* Section 1: Entity Identification */}
          <Reveal
            as="div"
            className="p-6 md:p-8 rounded-xl border-2 border-ink bg-white shadow-sm space-y-6"
          >
            <div className="flex items-center gap-3 border-b-2 border-ink pb-4">
              <Building2 className="w-6 h-6 text-[#FF6B5A]" />
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight">
                1. General Information &amp; Identity
              </h2>
            </div>
            <p className="text-sm md:text-base leading-relaxed text-neutral-700">
              The website and online booking platform are operated by{" "}
              <strong>Artchitectours Educational &amp; Cultural Travel S.L.</strong>, an officially
              registered travel agency specializing in architectural, urbanism, and cultural study
              tours worldwide.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-sm md:text-base">
              <div className="flex items-start gap-3 p-4 rounded-lg bg-neutral-50 border border-neutral-200">
                <ShieldCheck className="w-5 h-5 text-[#FF6B5A] flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-black">Official License</span>
                  <span className="text-neutral-600">
                    GC-002148 (Generalitat de Catalunya Travel Agency Registry)
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-neutral-50 border border-neutral-200">
                <FileText className="w-5 h-5 text-[#FF6B5A] flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-black">Corporate Tax ID</span>
                  <span className="text-neutral-600">ES-B64024888</span>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-neutral-50 border border-neutral-200">
                <MapPin className="w-5 h-5 text-[#FF6B5A] flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-black">{t("legal.registered_hq", "Registered Headquarters")}</span>
                  <span className="text-neutral-600">
                    C/ Trafalgar 10, 2º Piso 2C, 08010 Barcelona, {t("common.spain", "Spain")}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-neutral-50 border border-neutral-200">
                <Mail className="w-5 h-5 text-[#FF6B5A] flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-black">{t("legal.direct_contact", "Direct Contact")}</span>
                  <span className="text-neutral-600">
                    info@artchitectours.com · +34 935 196 690
                  </span>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Section 2: Intellectual Property */}
          <Reveal
            as="div"
            className="p-6 md:p-8 rounded-xl border-2 border-ink bg-white shadow-sm space-y-6"
          >
            <div className="flex items-center gap-3 border-b-2 border-ink pb-4">
              <Scale className="w-6 h-6 text-[#FF6B5A]" />
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight">
                2. Intellectual &amp; Industrial Property
              </h2>
            </div>
            <p className="text-sm md:text-base leading-relaxed text-neutral-700">
              All contents presented on this website — including architectural routes, curated
              itineraries, textual commentaries, photographic documentation, graphics, branding, and
              user interface designs — are the intellectual property of Artchitectours or
              third-party collaborators who have expressly authorized their publication.
            </p>
            <div className="p-4 rounded-lg bg-neutral-50 border border-neutral-200 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#FF6B5A] flex-shrink-0 mt-0.5" />
              <p className="text-xs md:text-sm text-neutral-700 leading-relaxed">
                Total or partial reproduction, distribution, public transmission, transformation, or
                commercial exploitation of any site content is strictly prohibited without explicit
                written consent from Artchitectours.
              </p>
            </div>
          </Reveal>

          {/* Section 3: Data Protection & GDPR */}
          <Reveal
            as="div"
            className="p-6 md:p-8 rounded-xl border-2 border-ink bg-white shadow-sm space-y-6"
          >
            <div className="flex items-center gap-3 border-b-2 border-ink pb-4">
              <Lock className="w-6 h-6 text-[#FF6B5A]" />
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight">
                3. Privacy &amp; Data Protection (GDPR)
              </h2>
            </div>
            <p className="text-sm md:text-base leading-relaxed text-neutral-700">
              In accordance with Regulation (EU) 2016/679 (GDPR) and organic data protection laws,
              all personal data collected through tour request forms, booking inquiries, or
              newsletter subscriptions is treated with confidentiality and processed exclusively for
              itinerary planning, booking management, and customer support.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs md:text-sm">
              <div className="p-4 rounded-lg bg-neutral-50 border border-neutral-200 space-y-1">
                <span className="font-bold text-black block">Data Controller</span>
                <span className="text-neutral-600">
                  Artchitectours Educational &amp; Cultural Travel S.L.
                </span>
              </div>
              <div className="p-4 rounded-lg bg-neutral-50 border border-neutral-200 space-y-1">
                <span className="font-bold text-black block">Purpose of Processing</span>
                <span className="text-neutral-600">
                  Tour reservation, customized itinerary quotes, support.
                </span>
              </div>
              <div className="p-4 rounded-lg bg-neutral-50 border border-neutral-200 space-y-1">
                <span className="font-bold text-black block">User Rights</span>
                <span className="text-neutral-600">
                  Access, rectify, restrict or erase via info@artchitectours.com.
                </span>
              </div>
            </div>
          </Reveal>

          {/* Section 4: Cookies Policy */}
          <Reveal
            as="div"
            className="p-6 md:p-8 rounded-xl border-2 border-ink bg-white shadow-sm space-y-6"
          >
            <div className="flex items-center gap-3 border-b-2 border-ink pb-4">
              <Cookie className="w-6 h-6 text-[#FF6B5A]" />
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight">
                4. Cookies &amp; Tracking Technologies
              </h2>
            </div>
            <p className="text-sm md:text-base leading-relaxed text-neutral-700">
              This site utilizes essential technical cookies required for proper navigation,
              language preferences, and secure transactions. Analytical cookies may be employed to
              understand aggregated visitor trends and enhance tour catalog usability.
            </p>
          </Reveal>

          {/* Contact Action Bar */}
          <div className="pt-6 border-t-2 border-ink flex flex-col sm:flex-row items-center justify-between gap-4">
            <Link
              to="/contact"
              className="px-6 py-3 rounded-lg bg-[#FF6B5A] text-white font-bold text-xs md:text-sm tracking-wider uppercase hover:brightness-110 transition-all shadow-md"
            >
              Contact Legal &amp; Compliance Team
            </Link>
            <Link
              to="/"
              className="text-xs md:text-sm font-bold uppercase tracking-wider text-ink hover:text-[#FF6B5A] transition-colors"
            >
              ← Back to Homepage
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
