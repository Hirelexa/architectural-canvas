import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t-2 border-ink bg-paper">
      <div className="flex items-center justify-between px-4 md:px-8 py-6 md:py-8">
        <Link to="/" aria-label="Artchitectours home">
          <Logo className="h-20 md:h-28 w-auto text-ink" />
        </Link>
        <p className="text-[11px] md:text-xs text-graphite uppercase tracking-wider">
          © {new Date().getFullYear()} Artchitectours. All rights reserved
        </p>
      </div>
    </footer>
  );
}
