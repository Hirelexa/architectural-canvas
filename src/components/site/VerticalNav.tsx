import { useEffect, useRef, useState } from "react";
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
  const lastPointer = useRef<string>("mouse");
  // Touch: whether the tapped tab's submenu was already open when the finger went
  // down. Read at pointerdown because the emulated mouseenter that follows a tap
  // opens the menu before the click handler runs.
  const openAtPointerDown = useRef(false);
  // Client feedback 01/12: an open submenu must not cover any tab. The tabs are
  // vertical labels of different lengths (and longer in some languages), so the
  // tallest one is measured and every submenu opens just below it, still lined
  // up under its own tab.
  const tabLinkRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [labelsHeight, setLabelsHeight] = useState<number | null>(null);
  useEffect(() => {
    if (!isOpen) return;
    const links = tabLinkRefs.current.filter((el): el is HTMLAnchorElement => !!el);
    if (links.length === 0) return;
    const measure = () => setLabelsHeight(Math.max(...links.map((el) => el.offsetHeight)));
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    links.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isOpen]);

  const open = (label: TabLabel) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(SUBMENUS[label] ? label : null);
  };
  // Client feedback 23/11 §6.2: short close delay so the pointer can travel
  // from the tab into its submenu without the menu disappearing.
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenMenu(null), 250);
  };
  // Client feedback 6.1/6.2: a submenu spans the neighbouring tabs, so on the way
  // from a tab to one of its items the pointer may cross another tab. While a
  // submenu is open, hovering a different tab only switches after the same short
  // delay; reaching the open submenu (or its tab) first cancels the switch.
  const hoverOpen = (label: TabLabel) => {
    if (!openMenu || openMenu === label) return open(label);
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenMenu(SUBMENUS[label] ? label : null), 250);
  };

  return (
    <aside
      id="site-vertical-nav"
      className="hidden md:flex shrink-0 self-stretch border-r-2 border-ink bg-ink text-paper min-h-[520px] relative z-30"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpenMenu(null);
      }}
    >
      <nav aria-label="Primary" className="flex flex-row h-full relative">
        {isOpen &&
          TABS.map((tab, index) => {
            const active = pathname === tab.to || pathname.startsWith(`${tab.to}/`);
            const submenu = SUBMENUS[tab.label];
            const expanded = openMenu === tab.label;
            const submenuId = `submenu-${tab.to.slice(1)}`;
            return (
              // Client feedback 23/11 §6.1: every submenu is anchored to its own
              // tab column instead of one fixed position shared by all tabs;
              // 01/12: it opens below the tallest tab, so it never covers a tab.
              // The column with the open submenu is raised above its siblings:
              // the submenu spans the columns to its right, which are later in
              // the DOM and would otherwise catch the pointer. The column is
              // full height, so the way down from a short tab to its submenu
              // stays inside the hover area.
              <div
                key={tab.to}
                className={`relative w-[34px] h-full border-r border-paper/10 ${expanded ? "z-10" : ""}`}
                onMouseEnter={() => hoverOpen(tab.label)}
                onMouseLeave={scheduleClose}
                onFocus={() => open(tab.label)}
                onBlur={scheduleClose}
              >
                <div className="sticky top-[20px] flex flex-col items-center">
                  <Link
                    ref={(el) => {
                      tabLinkRefs.current[index] = el;
                    }}
                    to={tab.to}
                    aria-current={active ? "page" : undefined}
                    aria-haspopup={submenu ? "true" : undefined}
                    aria-expanded={submenu ? expanded : undefined}
                    aria-controls={submenu ? submenuId : undefined}
                    onPointerDown={(e) => {
                      lastPointer.current = e.pointerType;
                      openAtPointerDown.current = expanded;
                    }}
                    onClick={(e) => {
                      // Touch: the first tap opens the submenu, the second navigates.
                      if (
                        submenu &&
                        lastPointer.current === "touch" &&
                        !openAtPointerDown.current
                      ) {
                        e.preventDefault();
                        open(tab.label);
                      }
                    }}
                    className="group flex justify-center focus-visible:outline-none"
                  >
                    <span
                      className={`inline-flex items-center justify-center whitespace-nowrap uppercase font-mono font-extrabold text-[13px] tracking-[0.05em] border-2 border-ink rounded-[8px] transition-colors ${
                        active || expanded
                          ? "bg-coral text-coral-foreground"
                          : "bg-slate text-paper"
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

                  {submenu && expanded && (
                    <ul
                      id={submenuId}
                      aria-label={`${t(tab.key)} submenu`}
                      className="absolute top-full left-[2px] z-40 pt-1 flex flex-col items-start gap-1.5 list-none m-0 pl-0 pr-2 pb-2"
                      style={labelsHeight != null ? { top: labelsHeight + 8 } : undefined}
                    >
                      {submenu.map((item) => {
                        const itemActive = pathname === item.to;
                        return (
                          <li key={item.to}>
                            <Link
                              to={item.to}
                              aria-current={itemActive ? "page" : undefined}
                              onClick={() => setOpenMenu(null)}
                              className={`${
                                itemActive ? "bg-ink text-paper" : "bg-coral text-coral-foreground"
                              } font-mono font-bold text-[11px] uppercase tracking-wider py-2 px-3.5 rounded-[8px] whitespace-nowrap hover:brightness-95 active:scale-95 transition-all duration-150 border-2 border-ink shadow-md flex items-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-paper/70`}
                            >
                              {t(item.key, item.fallback)}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}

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
