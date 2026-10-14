import { ReactNode, useState } from "react";
import { MarqueeHeader } from "./MarqueeHeader";
import { VerticalNav, MobileNav } from "./VerticalNav";
import { Footer } from "./Footer";
import { LightboxProvider } from "./Lightbox";
import { ScrollProgress } from "./BackToTop";
import { LanguageSelector } from "./LanguageSelector";
import { Breadcrumbs, type BreadcrumbItem } from "./Breadcrumbs";
import { useLanguage } from "../../lib/i18n";

interface LayoutProps {
  children: ReactNode;
  marquee?: string;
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
  const displayMarquee = marquee ?? t("default_marquee");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <LightboxProvider>
      <div className="min-h-screen w-full flex flex-col bg-paper text-ink relative">
        <ScrollProgress />
        <LanguageSelector />
        <MarqueeHeader text={displayMarquee} />
        <MobileNav />
        <div className="flex flex-1 w-full">
          <VerticalNav isOpen={isSidebarOpen} onToggle={() => setIsSidebarOpen(!isSidebarOpen)} />
          <main className="flex-1 min-w-0 pb-16 md:pb-20">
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
      </div>
    </LightboxProvider>
  );
}
