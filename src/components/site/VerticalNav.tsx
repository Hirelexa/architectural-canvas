import { Link, useRouterState } from "@tanstack/react-router";

const TABS = [
  { label: "CONTACT", to: "/contact" },
  { label: "ABOUT US", to: "/about" },
  { label: "EVENTS", to: "/events" },
  { label: "TOURS", to: "/tours" },
  { label: "DESTINATIONS", to: "/destinations" },
] as const;

export function VerticalNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <aside className="hidden md:flex shrink-0 self-stretch border-r-2 border-ink bg-ink text-paper min-h-[520px]">
      <div className="flex flex-row h-full">
        {TABS.map((tab) => {
          const active = pathname === tab.to;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className="group relative w-[54px] h-full border-r border-paper/10 last:border-r-0 flex items-start justify-center"
            >
              <span
                className={`sticky top-6 inline-block whitespace-nowrap uppercase font-bold text-[15px] tracking-[0.18em] px-3 py-2 border-2 border-ink rounded-2xl transition-colors ${
                  active
                    ? "bg-coral text-white"
                    : "bg-neutral-500 text-paper group-hover:bg-coral group-hover:text-white"
                }`}
                style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
              >
                {tab.label} ·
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
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
