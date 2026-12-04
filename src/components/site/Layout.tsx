import { ReactNode, useState } from "react";
import { Link } from "@tanstack/react-router";
import { MarqueeHeader, useCmsMarquee } from "./MarqueeHeader";
import { VerticalNav, MobileNav } from "./VerticalNav";
import { Footer } from "./Footer";
import { LightboxProvider } from "./Lightbox";
import { BackToTop, ScrollProgress } from "./BackToTop";
import { LanguageSelector } from "./LanguageSelector";
import { Logo } from "./Logo";
import { Breadcrumbs, type BreadcrumbItem } from "./Breadcrumbs";
import { useLanguage } from "../../lib/i18n";

interface LayoutProps {
  children: ReactNode;
  /** Optional page-specific override of the top strip; normally the Admin Portal value is used. */
  marquee?: string | string[];
  breadcrumbs?: BreadcrumbItem[];
  showBackButton?: boolean;
  backFallback?: string;
}

export function Layout({
  children,
  marquee,
  breadcrumbs,
  showBackButton = true,
  backFallback,
}: LayoutProps) {
  const { t } = useLanguage();
  const headerMarquee = useCmsMarquee("header_marquee", "default_marquee");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <LightboxProvider>
      <div className="min-h-screen w-full flex flex-col bg-paper text-ink relative">
        <ScrollProgress />
        {/* Desktop: floating language control. Mobile: in-flow utility bar so it never overlaps the navigation (SEO-15). */}
        <div className="hidden md:block">
          <LanguageSelector />
        </div>
        <div className="md:hidden flex items-center justify-between gap-3 border-b-2 border-ink bg-paper px-4 py-2">
          <Link to="/" className="flex items-center" aria-label="Artchitectours — home">
            <Logo className="h-6 w-auto text-ink" />
          </Link>
          <LanguageSelector variant="inline" />
        </div>
        <MarqueeHeader
          items={marquee ?? headerMarquee.items}
          mode={headerMarquee.mode}
          linkTo={headerMarquee.linkTo}
          label={t("common.site_message", "Site message")}
        />
        <MobileNav />
        <div className="flex flex-1 w-full">
          <VerticalNav isOpen={isSidebarOpen} onToggle={() => setIsSidebarOpen(!isSidebarOpen)} />
          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 min-w-0 pb-16 md:pb-20 outline-none overflow-x-clip"
          >
            {breadcrumbs && breadcrumbs.length > 0 && (
              <Breadcrumbs
                items={breadcrumbs}
                showBack={showBackButton}
                backFallback={backFallback}
              />
            )}
            {children}
          </main>
        </div>
        <Footer />
        <BackToTop />
      </div>
    </LightboxProvider>
  );
}
