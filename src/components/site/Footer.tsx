import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { useLanguage } from "../../lib/i18n";
import { useCmsPage, getCmsSection } from "@/hooks/use-api";
import {
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  Star,
  Lock,
  Leaf,
  MessageSquare,
  ArrowRight,
  Heart,
  Clock,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

function LinkedInIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function InstagramIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function FacebookIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function YoutubeIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

export function Footer() {
  const { t } = useLanguage();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [isExpanded, setIsExpanded] = useState(false);

  const cmsPageQuery = useCmsPage("global-footer");
  const copyrightCms = getCmsSection(cmsPageQuery.data, "copyright")?.title;
  // Optional CMS section "rating" → title = numeric rating (e.g. "4.8"), subtitle = sourced label
  // (e.g. "Google · 120 reviews · Jan 2026"). Rendered only when the business provides it (SEO-23).
  const ratingSection = getCmsSection(cmsPageQuery.data, "rating");
  const ratingValue = ratingSection?.title?.trim() || "";
  const ratingLabel = ratingSection?.subtitle?.trim() || "";
  const currentYear = new Date().getFullYear();

  // Auto-collapse when user navigates to a new page
  useEffect(() => {
    setIsExpanded(false);
  }, [pathname]);

  const copyrightText = copyrightCms
    ? copyrightCms.replace(/\b20\d\d\b/g, String(currentYear))
    : `© ${currentYear} ARTCHITECTOURS. ALL RIGHTS RESERVED.`;

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-50 bg-ink text-paper border-t-2 border-ink max-h-[85vh] overflow-y-auto shadow-2xl transition-all duration-300">
      {/* EXPANDABLE "MORE INFO" PANEL */}
      {isExpanded && (
        <div
          id="site-footer-details"
          className="border-b-2 border-neutral-800 divide-y-2 divide-neutral-800/80"
        >
          {/* 1. ASSISTANCE & INQUIRIES HERO STRIP */}
          <div className="bg-neutral-950 px-4 sm:px-6 md:px-10 py-6 md:py-8">
            <div className="w-full flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 md:gap-8">
              <div className="space-y-2 max-w-3xl">
                <span className="text-xs md:text-sm font-bold uppercase tracking-wider text-[#FF6B5A]">
                  {t("footer.hero_eyebrow", "Bespoke Architectural Tours")}
                </span>
                <h3 className="text-lg md:text-2xl font-bold text-white tracking-tight leading-snug">
                  {t(
                    "footer.hero_title",
                    "Planning a group, corporate study, or custom itinerary?",
                  )}
                </h3>
                <p className="text-sm md:text-base text-neutral-300 font-normal leading-relaxed">
                  {t(
                    "footer.hero_desc",
                    "Our practicing architect travel advisors assist with private tailor-made visits, firm trips, and tailored route planning.",
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto flex-shrink-0">
                <a
                  href="https://wa.me/34934141572"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-lg bg-[#FF6B5A] hover:bg-[#FF6B5A]/90 text-white font-bold text-sm tracking-wide uppercase transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{t("footer.whatsapp_chat", "WhatsApp Chat")}</span>
                </a>
                <Link
                  to="/contact"
                  className="px-5 py-2.5 rounded-lg border-2 border-neutral-600 hover:border-white text-white font-bold text-sm tracking-wide uppercase transition-all flex items-center gap-2 shadow-sm"
                >
                  <Mail className="w-4 h-4" />
                  <span>{t("footer.inquire_now", "Inquire Now")}</span>
                </Link>
                <a
                  href="tel:+34935196690"
                  className="px-5 py-2.5 rounded-lg border-2 border-neutral-800 hover:border-neutral-600 text-neutral-200 hover:text-white font-bold text-sm tracking-wide transition-all flex items-center gap-2 shadow-sm"
                >
                  <Phone className="w-4 h-4 text-[#FF6B5A]" />
                  <span>+34 935 196 690</span>
                </a>
              </div>
            </div>
          </div>

          {/* 2. CREDIBILITY & TRUST DATA BAR — only claims the business can evidence (SEO-23) */}
          <div className="bg-neutral-900/50 px-4 sm:px-6 md:px-10 py-4 md:py-5">
            <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 items-center">
              {/* Reviews: rating figures come from the CMS (global-footer › rating) once sourced, never hard-coded */}
              <Link to="/reviews" className="flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center p-2 shadow-md flex-shrink-0">
                  <Star className="w-5 h-5 fill-[#FF6B5A] stroke-none" aria-hidden="true" />
                </div>
                <div>
                  {ratingValue ? (
                    <div className="flex items-center gap-1">
                      <span className="font-extrabold text-white text-sm md:text-base mr-0.5">
                        {ratingValue}
                      </span>
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-3.5 h-3.5 fill-[#FF6B5A] stroke-none"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="font-extrabold text-white text-sm md:text-base group-hover:underline">
                      {t("footer.reviews_title", "Traveller reviews")}
                    </p>
                  )}
                  <p className="text-xs md:text-sm text-neutral-300 font-semibold">
                    {ratingLabel ||
                      t("footer.reviews_read", "Read what travellers say about our tours")}
                  </p>
                </div>
              </Link>

              {/* Official License */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-neutral-800 text-[#FF6B5A] flex items-center justify-center flex-shrink-0 shadow-sm">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs md:text-sm font-bold text-white tracking-wide">
                    {t("footer.license_title", "License GC-002148")}
                  </p>
                  <p className="text-xs text-neutral-400">
                    {t("footer.license_desc", "Official Registered Agency")}
                  </p>
                </div>
              </div>

              {/* Security: factual — the site is served over HTTPS and card payments are processed by PayPal */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-neutral-800 text-[#FF6B5A] flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Lock className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs md:text-sm font-bold text-white tracking-wide">
                    {t("footer.security_title", "Secure checkout")}
                  </p>
                  <p className="text-xs text-neutral-400">
                    {t("footer.security_desc", "HTTPS site · card payments via PayPal")}
                  </p>
                </div>
              </div>

              {/* Sustainability: links to the CSR page, where the actual commitments are described */}
              <Link to="/csr" className="flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-full bg-neutral-800 text-[#FF6B5A] flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Leaf className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs md:text-sm font-bold text-white tracking-wide group-hover:underline">
                    {t("footer.sustainability_title", "Responsible travel")}
                  </p>
                  <p className="text-xs text-neutral-400">
                    {t("footer.sustainability_desc", "Our CSR and CO₂ commitments")}
                  </p>
                </div>
              </Link>
            </div>
          </div>

          {/* 3. MAIN MULTI-COLUMN ARCHITECTURAL NAVIGATION */}
          <div className="px-4 sm:px-6 md:px-10 py-8 md:py-10 w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
              {/* Column 1: Headquarters & Contact */}
              <div className="space-y-4">
                <h4 className="text-xs md:text-sm font-bold uppercase tracking-wider text-[#FF6B5A] border-b border-neutral-800 pb-2">
                  {t("footer.col1_title", "Headquarters")}
                </h4>
                <p className="text-neutral-300 text-xs md:text-sm leading-relaxed">
                  {t(
                    "footer.col1_desc",
                    "Artchitectours is a licensed international travel agency curating specialized architecture tours led by practicing architects worldwide.",
                  )}
                </p>
                <div className="space-y-3 pt-1 text-xs md:text-sm text-neutral-200">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#FF6B5A] flex-shrink-0 mt-0.5" />
                    <div className="flex flex-col">
                      <span className="font-semibold text-neutral-400 text-[11px] uppercase tracking-wider">
                        {t("footer.address_label", "Address:")}
                      </span>
                      <span>C/ Trafalgar 10, 2º Piso 2C</span>
                      <span>08010 Barcelona, {t("common.spain", "Spain")}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Phone className="w-4 h-4 text-[#FF6B5A] flex-shrink-0 mt-0.5" />
                    <div className="flex flex-col">
                      <span className="font-semibold text-neutral-400 text-[11px] uppercase tracking-wider">
                        {t("footer.phone_label", "Phone:")}
                      </span>
                      <a
                        href="tel:+34935196690"
                        className="hover:text-[#FF6B5A] transition-colors font-medium"
                      >
                        +34 935 196 690
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#FF6B5A] flex-shrink-0" />
                    <a
                      href="mailto:info@artchitectours.com"
                      className="hover:text-[#FF6B5A] transition-colors"
                    >
                      info@artchitectours.com
                    </a>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#FF6B5A] flex-shrink-0 mt-0.5" />
                    <div className="flex flex-col">
                      <span className="font-semibold text-neutral-400 text-[11px] uppercase tracking-wider">
                        {t("footer.schedule_label", "Schedule:")}
                      </span>
                      <span>{t("footer.schedule_mon_thu", "Monday–Thursday: 9.30h–18.00h")}</span>
                      <span>{t("footer.schedule_fri", "Friday: 9.30h–15.00h")}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Column 2: Curated Tours */}
              <div className="space-y-4">
                <h4 className="text-xs md:text-sm font-bold uppercase tracking-wider text-[#FF6B5A] border-b border-neutral-800 pb-2">
                  {t("footer.col2_title", "Curated Tours")}
                </h4>
                <ul className="space-y-2 text-xs md:text-sm text-neutral-300 font-medium">
                  <li>
                    <Link
                      to="/tours-display"
                      className="hover:text-[#FF6B5A] transition-colors flex items-center justify-between group py-0.5"
                    >
                      <span className="font-bold text-white group-hover:text-[#FF6B5A]">
                        {t("footer.all_tours", "All Guided Tours")}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-[#FF6B5A] transition-colors" />
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/tours-display"
                      className="hover:text-[#FF6B5A] transition-colors block py-0.5"
                    >
                      {t("tours.packages_badge", "Tour Catalogue")}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/tailor-made-tours"
                      className="hover:text-[#FF6B5A] transition-colors block py-0.5"
                    >
                      {t("tours.tailor_made_badge", "Tailor-Made Tours")}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/architecture-workshops"
                      className="hover:text-[#FF6B5A] transition-colors block py-0.5"
                    >
                      {t("tours.workshops_badge", "Architecture Workshops")}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/architecture-talks"
                      className="hover:text-[#FF6B5A] transition-colors block py-0.5"
                    >
                      {t("tours.talks_badge", "Architecture Talks")}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/destinations"
                      className="hover:text-[#FF6B5A] transition-colors block py-0.5"
                    >
                      {t("footer.destinations", "All Destinations")}
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Column 3: Services & Planning */}
              <div className="space-y-4">
                <h4 className="text-xs md:text-sm font-bold uppercase tracking-wider text-[#FF6B5A] border-b border-neutral-800 pb-2">
                  {t("footer.col3_title", "Services & Planning")}
                </h4>
                <ul className="space-y-2 text-xs md:text-sm text-neutral-300 font-medium">
                  <li>
                    <Link
                      to="/events"
                      className="hover:text-[#FF6B5A] transition-colors flex items-center justify-between group py-0.5"
                    >
                      <span className="font-bold text-white group-hover:text-[#FF6B5A]">
                        {t("footer.events", "Architecture Events & Congress")}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-[#FF6B5A] transition-colors" />
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/architecture-trips"
                      className="hover:text-[#FF6B5A] transition-colors block py-0.5"
                    >
                      {t("footer.trips", "Architecture Study Trips")}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/about"
                      className="hover:text-[#FF6B5A] transition-colors block py-0.5"
                    >
                      {t("nav.about", "About Us")}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/reviews"
                      className="hover:text-[#FF6B5A] transition-colors block py-0.5"
                    >
                      {t("nav.reviews", "Reviews & Testimonials")}
                    </Link>
                  </li>
                  <li>
                    <Link to="/csr" className="hover:text-[#FF6B5A] transition-colors block py-0.5">
                      {t("nav.csr", "CSR & Responsibility")}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/newsletter"
                      className="hover:text-[#FF6B5A] transition-colors block py-0.5"
                    >
                      {t("nav.newsletter", "Newsletter Subscription")}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/contact"
                      className="hover:text-[#FF6B5A] transition-colors block py-0.5"
                    >
                      {t("nav.contact", "Contact & Inquiries")}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/legal-note"
                      className="hover:text-[#FF6B5A] transition-colors block py-0.5 font-semibold text-neutral-200"
                    >
                      {t("footer.legal_note", "Legal Note & Notice")}
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Column 4: Global Standards & Impact */}
              <div className="space-y-4">
                <h4 className="text-xs md:text-sm font-bold uppercase tracking-wider text-[#FF6B5A] border-b border-neutral-800 pb-2">
                  {t("footer.col4_title", "Global Standards")}
                </h4>
                <div className="p-3.5 rounded-lg bg-neutral-900/80 border border-neutral-800 space-y-1.5">
                  <div className="flex items-center gap-2 text-white font-bold text-xs md:text-sm">
                    <Heart className="w-4 h-4 text-[#FF6B5A]" />
                    <span>{t("footer.unicef_title", "UNICEF Corporate Partner")}</span>
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    {t(
                      "footer.unicef_desc",
                      "Supporting child welfare and sustainable educational travel initiatives internationally.",
                    )}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-neutral-900/80 border border-neutral-800 space-y-1.5">
                  <div className="flex items-center gap-2 text-white font-bold text-xs md:text-sm">
                    <ShieldCheck className="w-4 h-4 text-[#FF6B5A]" />
                    <span>{t("footer.guides_title", "Licensed Architect Guides")}</span>
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    {t(
                      "footer.guides_desc",
                      "Every tour curated and led exclusively by practicing local architects in each city.",
                    )}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-neutral-900/80 border border-neutral-800 space-y-1.5">
                  <span className="text-xs md:text-sm font-bold text-white block">
                    {t("footer.payment_title", "Payment & Invoicing")}
                  </span>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    {t(
                      "footer.payment_desc",
                      "Credit cards, PayPal, bank transfers, and corporate invoicing available.",
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* 4. BASELINE UTILITY STRIP: PAYMENT & SOCIAL */}
            <div className="mt-8 pt-6 border-t border-neutral-800 flex flex-col md:flex-row items-center justify-between gap-5">
              {/* Payment Methods */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 mr-1">
                  {t("footer.accepted_payments", "Accepted Payments:")}
                </span>
                {["Visa", "Mastercard", "Amex", "PayPal", "Bank Wire"].map((method) => (
                  <span
                    key={method}
                    className="px-2.5 py-1 rounded bg-neutral-900 border border-neutral-700 text-xs font-bold text-neutral-200 shadow-sm"
                  >
                    {method}
                  </span>
                ))}
              </div>

              {/* Social Channels */}
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 mr-1">
                  {t("footer.follow_us", "Follow Us:")}
                </span>
                {[
                  {
                    name: "LinkedIn",
                    href: "https://linkedin.com/company/artchitectours",
                    icon: LinkedInIcon,
                    hoverClass: "hover:bg-[#0A66C2] hover:border-[#0A66C2] hover:text-white",
                  },
                  {
                    name: "Instagram",
                    href: "https://instagram.com/artchitectours",
                    icon: InstagramIcon,
                    hoverClass: "hover:bg-[#E4405F] hover:border-[#E4405F] hover:text-white",
                  },
                  {
                    name: "Facebook",
                    href: "https://facebook.com/artchitectours",
                    icon: FacebookIcon,
                    hoverClass: "hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white",
                  },
                  {
                    name: "YouTube",
                    href: "https://youtube.com/@artchitectours",
                    icon: YoutubeIcon,
                    hoverClass: "hover:bg-[#FF0000] hover:border-[#FF0000] hover:text-white",
                  },
                ].map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.name}
                      className={`w-9 h-9 md:w-10 md:h-10 rounded-full bg-neutral-900 border border-neutral-700 text-neutral-200 ${social.hoverClass} flex items-center justify-center transition-all duration-200 shadow-md hover:scale-110`}
                    >
                      <Icon className="w-4.5 h-4.5 md:w-5 md:h-5" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. PERSISTENT FOOTER BAR */}
      {/* Three grid columns (logo | toggle | legal) instead of an absolutely
          centred toggle: the toggle stays centred while both sides fit, and
          can never be painted over "Legal note" / the copyright on phones and
          tablets (it used to cover them from 320px up to 1024px). */}
      <div className="bg-ink text-paper h-[56px] md:h-[64px] px-3 sm:px-4 md:px-8 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3 border-t-2 border-ink">
        {/* Left: Sole Brand Logo */}
        <Link
          to="/"
          className="flex items-center justify-self-start"
          aria-label="Artchitectours Home"
        >
          <Logo className="h-6 sm:h-7 md:h-9 w-auto text-paper" />
        </Link>

        {/* Center: Expand/Collapse "More Info" / "Less Info" Toggle Button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          type="button"
          aria-expanded={isExpanded}
          aria-controls="site-footer-details"
          className="justify-self-center flex items-center gap-2 px-3.5 sm:px-5 py-1.5 md:py-2 rounded-full border-2 border-[#FF6B5A] bg-black text-[#FF6B5A] hover:bg-[#FF6B5A] hover:text-ink transition-all duration-200 cursor-pointer shadow-md group whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-paper/70"
        >
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider">
            {isExpanded ? t("footer.less_info", "Less Info") : t("footer.more_info", "More Info")}
          </span>
          {isExpanded ? (
            <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-y-0.5" />
          ) : (
            <ChevronUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:-translate-y-0.5" />
          )}
        </button>

        {/* Right: Legal Note & Copyright */}
        {/* Stacked (legal note above the copyright) until there is room for one line. */}
        <div className="justify-self-end flex flex-col items-end gap-0.5 lg:flex-row lg:items-center lg:gap-3 text-[10px] sm:text-xs lg:text-sm leading-tight font-medium uppercase tracking-tight text-neutral-300 text-right whitespace-nowrap">
          <Link
            to="/legal-note"
            className="hover:text-[#FF6B5A] transition-colors underline decoration-neutral-600 underline-offset-4"
          >
            {t("footer.legal_note", "Legal Note")}
          </Link>
          <span className="hidden lg:inline text-neutral-600" aria-hidden="true">
            |
          </span>
          <span className="hidden xl:inline">{copyrightText}</span>
          <span className="hidden min-[400px]:inline xl:hidden">
            © {currentYear} ARTCHITECTOURS
          </span>
          <span className="min-[400px]:hidden">© {currentYear}</span>
        </div>
      </div>
    </footer>
  );
}
