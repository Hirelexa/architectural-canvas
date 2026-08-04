import { ReactNode, useState } from "react";
import { MarqueeHeader } from "./MarqueeHeader";
import { VerticalNav, MobileNav } from "./VerticalNav";
import { Footer } from "./Footer";
import { LightboxProvider } from "./Lightbox";
import { BackToTop, ScrollProgress } from "./BackToTop";
import { LanguageSelector } from "./LanguageSelector";
import { useLanguage } from "../../lib/i18n";

interface LayoutProps {
  children: ReactNode;
  marquee?: string;
}

export function Layout({ children, marquee }: LayoutProps) {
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
          <main className="flex-1 min-w-0">{children}</main>
        </div>
        <Footer />
        <BackToTop />
      </div>
    </LightboxProvider>
  );
}
