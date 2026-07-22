import { Link } from "@tanstack/react-router";

interface MarqueeHeaderProps {
  text: string;
  linkTo?: string;
}

export function MarqueeHeader({ text, linkTo }: MarqueeHeaderProps) {
  const items = Array.from({ length: 8 }, () => text);
  const inner = (
    <div className="flex marquee-track whitespace-nowrap gap-8 py-3 px-6 text-[13px] md:text-sm font-bold uppercase tracking-wider">
      {items.concat(items).map((t, i) => (
        <span key={i} className="shrink-0">
          {t}
        </span>
      ))}
    </div>
  );

  return (
    <div className="border-b-2 border-ink bg-paper overflow-hidden">
      {linkTo ? (
        <Link to={linkTo} className="block">
          {inner}
        </Link>
      ) : (
        inner
      )}
    </div>
  );
}
