import { Link } from "@tanstack/react-router";

interface MarqueeHeaderProps {
  text: string;
  linkTo?: string;
  /** Number of visual repetitions (one semantic copy + decorative clones). */
  copies?: number;
}

/**
 * Scrolling strip. Accessibility (SEO-25): screen readers get the text once —
 * every clone is aria-hidden — and `prefers-reduced-motion` disables the
 * animation and hides the clones (see styles.css).
 */
export function MarqueeHeader({ text, linkTo, copies = 8 }: MarqueeHeaderProps) {
  const clones = Math.max(0, copies * 2 - 1);
  const inner = (
    <div className="flex marquee-track whitespace-nowrap gap-8 py-3 px-6 text-[13px] md:text-sm font-bold uppercase tracking-wider">
      <span className="shrink-0">{text}</span>
      {Array.from({ length: clones }, (_, i) => (
        <span key={i} className="shrink-0" aria-hidden="true">
          {text}
        </span>
      ))}
    </div>
  );

  return (
    <div
      className="border-b-2 border-ink bg-paper overflow-hidden"
      role="region"
      aria-label="Site message"
    >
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
