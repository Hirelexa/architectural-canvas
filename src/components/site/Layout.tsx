import type { ReactNode } from "react";
import { MarqueeHeader } from "./MarqueeHeader";
import { VerticalNav, MobileNav } from "./VerticalNav";
import { Footer } from "./Footer";
import { LightboxProvider } from "./Lightbox";
import { BackToTop, ScrollProgress } from "./BackToTop";

interface LayoutProps {
  children: ReactNode;
  marquee?: string;
}

const DEFAULT_MARQUEE =
  "PLAN YOUR YEAR OF ARCHITECTURE TOURS · BOOK YOUR SPOT NOW · START DISCOVERING ·";

export function Layout({ children, marquee = DEFAULT_MARQUEE }: LayoutProps) {
  return (
    <LightboxProvider>
      <div className="min-h-screen w-full flex flex-col bg-paper text-ink">
        <ScrollProgress />
        <MarqueeHeader text={marquee} />
        <MobileNav />
        <div className="flex flex-1 w-full">
          <VerticalNav />
          <main className="flex-1 min-w-0">{children}</main>
        </div>
        <Footer />
        <BackToTop />
      </div>
    </LightboxProvider>
  );
}
