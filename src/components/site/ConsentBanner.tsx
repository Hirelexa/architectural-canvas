import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { GA_MEASUREMENT_ID, getConsent, setConsent } from "@/lib/analytics";
import { useLanguage } from "@/lib/i18n";

/**
 * Minimal analytics consent prompt (SEO-20 / SEO-21). Rendered only when a GA4
 * measurement ID is configured and no choice has been stored yet. Declining is
 * as easy as accepting; no tags load before an explicit "accept".
 *
 * The wording must be reviewed by the legal owner before launch (documented in
 * audit/SEO-AUDIT-IMPLEMENTATION.md — pending decision).
 */
export function ConsentBanner() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!GA_MEASUREMENT_ID) return;
    setVisible(getConsent() === null);
  }, []);

  if (!visible) return null;

  const choose = (state: "granted" | "denied") => {
    setConsent(state);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={t("consent.title", "Analytics cookies")}
      className="fixed left-3 right-3 bottom-[72px] md:left-auto md:right-6 md:bottom-[84px] md:max-w-md z-[60] border-2 border-ink bg-paper shadow-[4px_4px_0_0_rgba(0,0,0,1)] p-4 md:p-5 font-mono text-xs md:text-sm"
    >
      <p className="font-bold uppercase tracking-wider text-ink">
        {t("consent.title", "Analytics cookies")}
      </p>
      <p className="mt-2 text-graphite leading-relaxed">
        {t(
          "consent.body",
          "We would like to measure how the site is used (pages visited, enquiries sent) with Google Analytics. No advertising cookies are set. You can change your choice at any time.",
        )}{" "}
        <Link to="/legal-note" className="underline font-bold text-ink">
          {t("consent.more", "Privacy information")}
        </Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => choose("granted")}
          className="border-2 border-ink bg-coral text-coral-foreground px-4 py-2 font-bold uppercase tracking-wider hover:brightness-95"
        >
          {t("consent.accept", "Accept analytics")}
        </button>
        <button
          type="button"
          onClick={() => choose("denied")}
          className="border-2 border-ink bg-paper text-ink px-4 py-2 font-bold uppercase tracking-wider hover:bg-ink hover:text-paper"
        >
          {t("consent.decline", "Decline")}
        </button>
      </div>
    </div>
  );
}
