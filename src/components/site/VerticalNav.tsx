import { useRef, useState } from "react";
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

type TabLabel = (typeof TABS)[number]["label"];

/** Secondary links revealed next to a tab on hover/focus (desktop sidebar). */
const SUBMENUS: Partial<Record<TabLabel, Array<{ to: string; key: string; fallback: string }>>> = {
  CONTACT: [{ to: "/newsletter", key: "nav.newsletter", fallback: "Newsletter" }],
  "ABOUT US": [
    { to: "/reviews", key: "nav.reviews", fallback: "Reviews" },
    { to: "/csr", key: "nav.csr", fallback: "CSR" },
  ],
  EVENTS: [
    { to: "/architecture-workshops", key: "tours.workshops_badge", fallback: "Workshops" },
    { to: "/architecture-talks", key: "tours.talks_badge", fallback: "Architecture talks" },
  ],
  TOURS: [
    { to: "/tours-display", key: "tours.packages_badge", fallback: "Tour catalogue" },
    { to: "/tailor-made-tours", key: "tours.tailor_made_badge", fallback: "Tailor-made tours" },
  ],
};

function getTabStyle(label: string) {
  let padTop = 7;
  let padBottom = 7;
  let padLeft = 3.5;
  let padRight = 3.5;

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

/**
 * Desktop sidebar (SEO-14 / SEO-13):
 *  - the collapse control is a real <button> with aria-expanded/aria-controls
 *  - sub-menus open on hover AND keyboard focus, and close on blur/Escape
 *  - tab colours use the design tokens (slate #6b6b6b on paper = 4.7:1; coral with ink text = 7.5:1)
 */
export function VerticalNav({ isOpen, onToggle }: VerticalNavProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { t } = useLanguage();
  const [openMenu, setOpenMenu] = useState<TabLabel | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const open = (label: TabLabel) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(SUBMENUS[label] ? label : null);
  };
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenMenu(null), 400);
  };

  return (
    <aside
      id="site-vertical-nav"
      className="hidden md:flex shrink-0 self-stretch border-r-2 border-ink bg-ink text-paper min-h-[520px]"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpenMenu(null);
      }}
    >
      <nav aria-label="Primary" className="flex flex-row h-full relative">
        {isOpen &&
          TABS.map((tab) => {
            const active = pathname === tab.to || pathname.startsWith(`${tab.to}/`);
            return (
              <Link
                key={tab.to}
                to={tab.to}
                onMouseEnter={() => open(tab.label)}
                onMouseLeave={scheduleClose}
                onFocus={() => open(tab.label)}
                onBlur={scheduleClose}
                aria-current={active ? "page" : undefined}
                className="group relative w-[34px] h-full border-r border-paper/10 flex items-start justify-center focus-visible:outline-none"
              >
                <span
                  className={`sticky top-[20px] inline-flex items-center justify-center whitespace-nowrap uppercase font-mono font-extrabold text-[13px] tracking-[0.05em] border-2 border-ink rounded-[8px] transition-colors ${
                    active ? "bg-coral text-coral-foreground" : "bg-slate text-paper"
                  } group-hover:bg-coral group-hover:text-coral-foreground group-focus-visible:bg-coral group-focus-visible:text-coral-foreground group-focus-visible:ring-4 group-focus-visible:ring-paper/70`}
                  style={{
                    writingMode: "vertical-rl",
                    transform: "rotate(180deg)",
                    ...getTabStyle(tab.label),
                  }}
                >
                  <span>
                    {t(tab.key)}
                    <span
                      className="inline-block translate-y-[3px] text-[13px] font-bold"
                      aria-hidden="true"
                    >
                      ·
                    </span>
                  </span>
                </span>
              </Link>
            );
          })}

        {isOpen && openMenu && SUBMENUS[openMenu] && (
          <div className="absolute inset-y-0 left-0 right-[27px] z-20 pointer-events-none">
            <div
              onMouseEnter={() => open(openMenu)}
              onMouseLeave={scheduleClose}
              className="sticky top-[195px] w-full pointer-events-auto select-none"
            >
              <div
                className="absolute -top-12 inset-x-0 h-12 pointer-events-auto"
                aria-hidden="true"
              />
              <ul
                className="absolute top-0 left-[14px] flex flex-col gap-2 list-none m-0 p-0"
                aria-label={`${t(TABS.find((x) => x.label === openMenu)!.key)} submenu`}
              >
                {SUBMENUS[openMenu]!.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onFocus={() => open(openMenu)}
                      onBlur={scheduleClose}
                      className="bg-coral text-coral-foreground font-mono font-bold text-[11px] uppercase tracking-wider py-2 px-3.5 rounded-[8px] whitespace-nowrap hover:scale-105 hover:brightness-95 active:scale-95 transition-all duration-200 border-2 border-ink shadow-md text-center flex items-center justify-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-paper/70"
                    >
                      {t(item.key, item.fallback)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls="site-vertical-nav"
          aria-label={
            isOpen
              ? t("nav.collapse_sidebar", "Collapse navigation")
              : t("nav.expand_sidebar", "Expand navigation")
          }
          className="w-[27px] h-full flex items-start justify-center relative cursor-pointer group hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:bg-white/10"
        >
          <span className="sticky top-[280px] flex items-center justify-center w-[27px] h-12 text-white group-hover:text-coral transition-colors">
            {isOpen ? (
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
        </button>
      </nav>
    </aside>
  );
}

/**
 * Mobile navigation (SEO-15): all six sections are visible without horizontal
 * scrolling at 320–767px (two rows of three), with the current page marked.
 */
export function MobileNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { t } = useLanguage();

  return (
    <nav aria-label="Primary" className="md:hidden border-b-2 border-ink bg-ink text-paper">
      <ul className="grid grid-cols-3 list-none m-0 p-0">
        {TABS.map((tab, i) => {
          const active = pathname === tab.to || pathname.startsWith(`${tab.to}/`);
          return (
            <li
              key={tab.to}
              className={`border-paper/20 ${i % 3 !== 2 ? "border-r" : ""} ${i < 3 ? "border-b" : ""}`}
            >
              <Link
                to={tab.to}
                aria-current={active ? "page" : undefined}
                className={`block px-2 py-3 text-center text-[11px] font-bold uppercase tracking-wider leading-tight min-h-[44px] ${
                  active ? "bg-coral text-coral-foreground" : "text-paper"
                } focus-visible:outline-none focus-visible:bg-paper/15`}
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
