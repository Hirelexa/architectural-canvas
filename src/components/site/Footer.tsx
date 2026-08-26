import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { useLanguage } from "../../lib/i18n";
import { useCmsPage, getCmsSection } from "@/hooks/use-api";

export function Footer() {
  const { t } = useLanguage();
  const cmsPageQuery = useCmsPage("global-footer");
  const copyrightCms = getCmsSection(cmsPageQuery.data, "copyright")?.title;
  const currentYear = new Date().getFullYear();

  // Dynamically ensure current year is auto-updated without manual intervention
  const copyrightText = copyrightCms
    ? copyrightCms.replace(/\b20\d\d\b/g, String(currentYear))
    : `© ${currentYear} ARTCHITECTOURS. ALL RIGHTS RESERVED.`;

  return (
    <footer className="border-t-2 border-ink bg-paper sticky bottom-0 z-40 w-full">
      <div className="flex items-center justify-between px-4 md:px-8 py-2 md:py-3">
        <Link to="/" aria-label="Artchitectours home">
          <Logo className="h-8 md:h-[42px] w-auto text-ink" />
        </Link>
        <p className="text-[9px] md:text-[10px] text-graphite/80 uppercase tracking-wider">
          {copyrightText}
        </p>
      </div>
    </footer>
  );
}
