import { Link, useRouterState } from "@tanstack/react-router";
import { useLanguage } from "../../lib/i18n";

const TABS = [
  { label: "CONTACT", key: "nav.contact", to: "/contact" },
  { label: "ABOUT US", key: "nav.about", to: "/about" },
  { label: "EVENTS", key: "nav.events", to: "/events" },
  { label: "TOURS", key: "nav.tours", to: "/tours" },
  { label: "DESTINATIONS", key: "nav.destinations", to: "/destinations" },
] as const;

function getTabStyle(label: string) {
  let padTop = 12;     // visual top (CSS paddingTop)
  let padBottom = 12;  // visual bottom (CSS paddingBottom)
  let padLeft = 6;     // visual left (CSS paddingLeft)
  let padRight = 6;    // visual right (CSS paddingRight)

  if (label === "CONTACT") {
    padTop = 14;
    padBottom = 14;
    padLeft = 7;
    padRight = 7;
  } else if (label === "TOURS") {
    padTop = 12;
    padBottom = 12;
    padLeft = 6;
    padRight = 6;
  } else if (label === "DESTINATIONS") {
    padTop = 14; // 12 + 2px
    padLeft = 6;
    padRight = 6;
  }

  return {
    paddingTop: `${padTop}px`,
    paddingBottom: `${padBottom}px`,
    paddingLeft: `${padLeft}px`,
    paddingRight: `${padRight}px`,
  };
}

export function VerticalNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { t } = useLanguage();

  return (
    <aside className="hidden md:flex shrink-0 self-stretch border-r-2 border-ink bg-ink text-paper min-h-[520px]">
      <div className="flex flex-row h-full">
        {TABS.map((tab) => {
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className="group relative w-[54px] h-full border-r border-paper/10 last:border-r-0 flex items-start justify-center"
            >
              <span
                className="sticky top-[26px] inline-flex items-center justify-center whitespace-nowrap uppercase font-mono font-extrabold text-[18px] tracking-[0.08em] border-2 border-ink rounded-[11px] transition-colors bg-[#737373] text-paper group-hover:bg-[#FF6B5A] group-hover:text-white"
                style={{
                  writingMode: "vertical-rl",
                  transform: "rotate(180deg)",
                  ...getTabStyle(tab.label),
                }}
              >
                <span>
                  {t(tab.key)}
                  <span className="inline-block translate-y-[5px] text-[18px] font-bold">·</span>
                </span>
              </span>
            </Link>
          );
        })}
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
