import { useState, useRef } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useLanguage } from "../../lib/i18n";
import { ChevronLeft, ChevronRight } from "lucide-react";

const TABS = [
  { label: "CONTACT", key: "nav.contact", to: "/contact" },
  { label: "ABOUT US", key: "nav.about", to: "/about" },
  { label: "BLOG", key: "nav.blog", to: "/blog" },
  { label: "EVENTS", key: "nav.events", to: "/events" },
  { label: "TOURS", key: "nav.tours", to: "/tours" },
  { label: "DESTINATIONS", key: "nav.destinations", to: "/destinations" },
] as const;

function getTabStyle(label: string) {
  let padTop = 7; // visual top (CSS paddingTop)
  let padBottom = 7; // visual bottom (CSS paddingBottom)
  let padLeft = 3.5; // visual left (CSS paddingLeft)
  let padRight = 3.5; // visual right (CSS paddingRight)

  if (label === "CONTACT") {
    padTop = 8;
    padBottom = 8;
    padLeft = 4;
    padRight = 4;
  } else if (label === "TOURS") {
    padTop = 6;
    padBottom = 6;
    padLeft = 3;
    padRight = 3;
  } else if (label === "DESTINATIONS") {
    padTop = 8;
    padLeft = 3;
    padRight = 3;
  } else if (label === "BLOG") {
    padTop = 7;
    padBottom = 7;
    padLeft = 3.5;
    padRight = 3.5;
  }

  return {
    paddingTop: `${padTop}px`,
    paddingBottom: `${padBottom}px`,
    paddingLeft: `${padLeft}px`,
    paddingRight: `${padRight}px`,
  };
}

interface VerticalNavProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function VerticalNav({ isOpen, onToggle }: VerticalNavProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { t } = useLanguage();
  const [isToursHovered, setIsToursHovered] = useState(false);
  const [isEventsHovered, setIsEventsHovered] = useState(false);
  const [isContactHovered, setIsContactHovered] = useState(false);
  const [isAboutHovered, setIsAboutHovered] = useState(false);

  const toursTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const eventsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const contactTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const aboutTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const clearAllSubmenus = () => {
    setIsToursHovered(false);
    setIsEventsHovered(false);
    setIsContactHovered(false);
    setIsAboutHovered(false);
  };

  const clearOtherTimeouts = () => {
    if (toursTimeoutRef.current) clearTimeout(toursTimeoutRef.current);
    if (eventsTimeoutRef.current) clearTimeout(eventsTimeoutRef.current);
    if (contactTimeoutRef.current) clearTimeout(contactTimeoutRef.current);
    if (aboutTimeoutRef.current) clearTimeout(aboutTimeoutRef.current);
  };

  const handleToursMouseEnter = () => {
    clearOtherTimeouts();
    setIsEventsHovered(false);
    setIsContactHovered(false);
    setIsAboutHovered(false);
    setIsToursHovered(true);
  };

  const handleToursMouseLeave = () => {
    toursTimeoutRef.current = setTimeout(() => {
      setIsToursHovered(false);
    }, 400);
  };

  const handleEventsMouseEnter = () => {
    clearOtherTimeouts();
    setIsToursHovered(false);
    setIsContactHovered(false);
    setIsAboutHovered(false);
    setIsEventsHovered(true);
  };

  const handleEventsMouseLeave = () => {
    eventsTimeoutRef.current = setTimeout(() => {
      setIsEventsHovered(false);
    }, 400);
  };

  const handleContactMouseEnter = () => {
    clearOtherTimeouts();
    setIsToursHovered(false);
    setIsEventsHovered(false);
    setIsAboutHovered(false);
    setIsContactHovered(true);
  };

  const handleContactMouseLeave = () => {
    contactTimeoutRef.current = setTimeout(() => {
      setIsContactHovered(false);
    }, 400);
  };

  const handleAboutMouseEnter = () => {
    clearOtherTimeouts();
    setIsToursHovered(false);
    setIsEventsHovered(false);
    setIsContactHovered(false);
    setIsAboutHovered(true);
  };

  const handleAboutMouseLeave = () => {
    aboutTimeoutRef.current = setTimeout(() => {
      setIsAboutHovered(false);
    }, 400);
  };

  return (
    <aside className="hidden md:flex shrink-0 self-stretch border-r-2 border-ink bg-ink text-paper min-h-[520px]">
      <div className="flex flex-row h-full relative">
        {isOpen &&
          TABS.map((tab) => {
            const onMouseEnter =
              tab.label === "TOURS"
                ? handleToursMouseEnter
                : tab.label === "EVENTS"
                  ? handleEventsMouseEnter
                  : tab.label === "CONTACT"
                    ? handleContactMouseEnter
                    : tab.label === "ABOUT US"
                      ? handleAboutMouseEnter
                      : clearAllSubmenus;

            const onMouseLeave =
              tab.label === "TOURS"
                ? handleToursMouseLeave
                : tab.label === "EVENTS"
                  ? handleEventsMouseLeave
                  : tab.label === "CONTACT"
                    ? handleContactMouseLeave
                    : tab.label === "ABOUT US"
                      ? handleAboutMouseLeave
                      : undefined;

            return (
              <Link
                key={tab.to}
                to={tab.to}
                onMouseEnter={onMouseEnter}
                onMouseLeave={onMouseLeave}
                className="group relative w-[34px] h-full border-r border-paper/10 flex items-start justify-center"
              >
                <span
                  className="sticky top-[20px] inline-flex items-center justify-center whitespace-nowrap uppercase font-mono font-extrabold text-[13px] tracking-[0.05em] border-2 border-ink rounded-[8px] transition-colors bg-[#737373] text-paper group-hover:bg-[#FF6B5A] group-hover:text-white"
                  style={{
                    writingMode: "vertical-rl",
                    transform: "rotate(180deg)",
                    ...getTabStyle(tab.label),
                  }}
                >
                  <span>
                    {t(tab.key)}
                    <span className="inline-block translate-y-[3px] text-[13px] font-bold">·</span>
                  </span>
                </span>
              </Link>
            );
          })}

        {/* Newsletter sub-menu (Contact hover) - Sticky scroll aligned, positioned higher up */}
        {isOpen && isContactHovered && (
          <div className="absolute inset-y-0 left-0 right-[27px] z-20 pointer-events-none">
            <div
              onMouseEnter={handleContactMouseEnter}
              onMouseLeave={handleContactMouseLeave}
              className="sticky top-[195px] w-full pointer-events-auto select-none"
            >
              {/* Invisible hover bridge connecting tab to submenu */}
              <div className="absolute -top-12 inset-x-0 h-12 pointer-events-auto" />
              <Link
                to="/newsletter"
                className="absolute top-0 left-[14px] bg-[#FF6B5A] text-white font-mono font-bold text-[11px] uppercase tracking-wider py-2 px-3.5 rounded-[8px] whitespace-nowrap hover:scale-105 hover:brightness-110 active:scale-95 transition-all duration-200 border-2 border-[#FF6B5A] shadow-md text-center flex items-center justify-center"
              >
                {t("nav.newsletter", "NEWSLETTER ·")}
              </Link>
            </div>
          </div>
        )}

        {/* Reviews and CSR sub-menu (About hover) - Sticky scroll aligned, positioned higher up */}
        {isOpen && isAboutHovered && (
          <div className="absolute inset-y-0 left-0 right-[27px] z-20 pointer-events-none">
            <div
              onMouseEnter={handleAboutMouseEnter}
              onMouseLeave={handleAboutMouseLeave}
              className="sticky top-[195px] w-full pointer-events-auto select-none"
            >
              {/* Invisible hover bridge connecting tab to submenu */}
              <div className="absolute -top-12 inset-x-0 h-12 pointer-events-auto" />
              <Link
                to="/reviews"
                className="absolute top-0 left-[14px] bg-[#FF6B5A] text-white font-mono font-bold text-[11px] uppercase tracking-wider py-2 px-3.5 rounded-[8px] whitespace-nowrap hover:scale-105 hover:brightness-110 active:scale-95 transition-all duration-200 border-2 border-[#FF6B5A] shadow-md text-center flex items-center justify-center"
              >
                {t("nav.reviews", "REVIEWS ?")}
              </Link>
              <Link
                to="/csr"
                className="absolute top-[44px] left-[14px] bg-[#FF6B5A] text-white font-mono font-bold text-[11px] uppercase tracking-wider py-2 px-3.5 rounded-[8px] whitespace-nowrap hover:scale-105 hover:brightness-110 active:scale-95 transition-all duration-200 border-2 border-[#FF6B5A] shadow-md text-center flex items-center justify-center"
              >
                {t("nav.csr", "CSR ?")}
              </Link>
            </div>
          </div>
        )}

        {/* Workshops & Architecture Talks sub-menu (Events hover) - Sticky scroll aligned, positioned higher up, left-aligned */}
        {isOpen && isEventsHovered && (
          <div className="absolute inset-y-0 left-0 right-[27px] z-20 pointer-events-none">
            <div
              onMouseEnter={handleEventsMouseEnter}
              onMouseLeave={handleEventsMouseLeave}
              className="sticky top-[195px] w-full pointer-events-auto select-none"
            >
              {/* Invisible hover bridge connecting tab to submenu */}
              <div className="absolute -top-12 inset-x-0 h-12 pointer-events-auto" />
              {/* WORKSHOPS - Comes from left side */}
              <Link
                to="/architecture-workshops"
                className="absolute top-0 left-[14px] bg-[#FF6B5A] text-white font-mono font-bold text-[11px] uppercase tracking-wider py-2 px-3.5 rounded-[8px] whitespace-nowrap hover:scale-105 hover:brightness-110 active:scale-95 transition-all duration-200 border-2 border-[#FF6B5A] shadow-md text-center flex items-center justify-center"
              >
                {t("tours.workshops_badge")}
              </Link>

              {/* ARCHITECTURE TALKS - Comes from left side, prevents cutoff */}
              <Link
                to="/architecture-talks"
                className="absolute top-[44px] left-[14px] bg-[#FF6B5A] text-white font-mono font-bold text-[11px] uppercase tracking-wider py-2 px-3.5 rounded-[8px] whitespace-nowrap hover:scale-105 hover:brightness-110 active:scale-95 transition-all duration-200 border-2 border-[#FF6B5A] shadow-md text-center flex items-center justify-center"
              >
                {t("tours.talks_badge")}
              </Link>
            </div>
          </div>
        )}

        {/* Tour Catalogue & Tailor-Made Tours sub-menu (Tours hover) - Sticky scroll aligned, positioned higher up, left-aligned */}
        {isOpen && isToursHovered && (
          <div className="absolute inset-y-0 left-0 right-[27px] z-20 pointer-events-none">
            <div
              onMouseEnter={handleToursMouseEnter}
              onMouseLeave={handleToursMouseLeave}
              className="sticky top-[195px] w-full pointer-events-auto select-none"
            >
              {/* Invisible hover bridge connecting tab to submenu */}
              <div className="absolute -top-12 inset-x-0 h-12 pointer-events-auto" />
              {/* TOUR CATALOGUE - Comes from left side */}
              <Link
                to="/tours-display"
                className="absolute top-0 left-[14px] bg-[#FF6B5A] text-white font-mono font-bold text-[11px] uppercase tracking-wider py-2 px-3.5 rounded-[8px] whitespace-nowrap hover:scale-105 hover:brightness-110 active:scale-95 transition-all duration-200 border-2 border-[#FF6B5A] shadow-md text-center flex items-center justify-center"
              >
                {t("tours.packages_badge")}
              </Link>

              {/* TAILOR MADE TOURS - Comes from left side */}
              <Link
                to="/tailor-made-tours"
                className="absolute top-[44px] left-[14px] bg-[#FF6B5A] text-white font-mono font-bold text-[11px] uppercase tracking-wider py-2 px-3.5 rounded-[8px] whitespace-nowrap hover:scale-105 hover:brightness-110 active:scale-95 transition-all duration-200 border-2 border-[#FF6B5A] shadow-md text-center flex items-center justify-center"
              >
                {t("tours.tailor_made_badge")}
              </Link>
            </div>
          </div>
        )}

        {/* 6th Column for the arrow button (half width: 27px) */}
        <div
          onClick={onToggle}
          className="w-[27px] h-full flex items-start justify-center relative cursor-pointer group hover:bg-white/5 transition-colors"
          role="button"
          aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          <div className="sticky top-[280px] flex items-center justify-center w-[27px] h-12 text-white group-hover:text-coral transition-colors">
            {isOpen ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </div>
        </div>
      </div>
    </aside>
  );
}

export function MobileNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { t } = useLanguage();

  return (
    <nav className="md:hidden border-b-2 border-ink bg-ink text-paper overflow-x-auto">
      <ul className="flex gap-0 min-w-max">
        {TABS.map((tab) => {
          const active = pathname === tab.to;
          return (
            <li key={tab.to} className="border-r border-paper/20">
              <Link
                to={tab.to}
                className={`block px-4 py-3 text-xs font-bold uppercase tracking-wider ${
                  active ? "bg-coral text-white" : "text-paper"
                }`}
              >
                {t(tab.key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
