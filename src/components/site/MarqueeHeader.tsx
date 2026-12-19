import { Link } from "@tanstack/react-router";
import { Fragment, useMemo, type CSSProperties } from "react";
import { Sparkle } from "lucide-react";
import { getCmsSection, useCmsPage } from "@/hooks/use-api";
import { useLanguage } from "@/lib/i18n";

export type MarqueeMode = "animated" | "paused" | "disabled";

interface MarqueeHeaderProps {
  /** Phrases shown in the strip (one or more). A single string is also accepted. */
  items: string[] | string;
  linkTo?: string;
  mode?: MarqueeMode;
  /** Accessible name of the region. */
  label?: string;
}

/** Minimum number of phrases per group so short content still fills wide screens. */
const MIN_PHRASES_PER_GROUP = 8;

/**
 * Seconds for one group to scroll by. The distance travelled is the group's
 * width, which grows with the text, so the duration follows the character
 * count (+ the gap and sparkle after each phrase): about 35 px/s at the 14px
 * bold, wide-tracked uppercase of the strip — calm enough to read.
 */
const SECONDS_PER_CHAR = 0.3;
const SECONDS_PER_PHRASE_GAP = 2.5;
function marqueeSeconds(phrases: string[]) {
  const chars = phrases.reduce((n, p) => n + p.length, 0);
  return Math.max(
    40,
    Math.round(chars * SECONDS_PER_CHAR + phrases.length * SECONDS_PER_PHRASE_GAP),
  );
}

/**
 * Scrolling strip (client feedback 23/11 §1.2).
 *
 * Seamless loop: the track holds two identical groups and scrolls by exactly
 * one group (-50%); every phrase carries its own trailing gap, so the end of
 * group A meets the start of group B with the same spacing as any other pair —
 * no seam, no jump. Accessibility (SEO-25): screen readers get the phrases
 * once, the duplicate group is aria-hidden, and `prefers-reduced-motion`
 * stops the animation (styles.css).
 */
export function MarqueeHeader({
  items,
  linkTo,
  mode = "animated",
  label = "Site message",
}: MarqueeHeaderProps) {
  const phrases = useMemo(
    () => (Array.isArray(items) ? items : [items]).map((p) => (p ?? "").trim()).filter(Boolean),
    [items],
  );
  if (mode === "disabled" || phrases.length === 0) return null;

  const repeat = Math.max(1, Math.ceil(MIN_PHRASES_PER_GROUP / phrases.length));
  const groupPhrases = Array.from({ length: repeat }, () => phrases).flat();

  const group = (hidden: boolean) => (
    <div className="marquee-group flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {groupPhrases.map((phrase, i) => {
        const isSemantic = !hidden && i < phrases.length;
        return (
          <Fragment key={i}>
            <span className="shrink-0 pl-8" aria-hidden={isSemantic ? undefined : true}>
              {phrase}
            </span>
            <span className="shrink-0 pl-8 text-coral" aria-hidden="true">
              <Sparkle className="h-3.5 w-3.5 fill-current" />
            </span>
          </Fragment>
        );
      })}
    </div>
  );

  const track =
    mode === "paused" ? (
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-1 px-6 py-3 text-center text-[13px] md:text-sm font-bold uppercase tracking-wider">
        {phrases.map((phrase, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <span className="text-coral" aria-hidden="true">
                <Sparkle className="h-3.5 w-3.5 fill-current" />
              </span>
            )}
            <span>{phrase}</span>
          </Fragment>
        ))}
      </div>
    ) : (
      <div
        className="marquee-track flex w-max whitespace-nowrap py-3 text-[13px] md:text-sm font-bold uppercase tracking-wider"
        // Constant reading speed whatever the number and length of the phrases.
        style={{ "--marquee-duration": `${marqueeSeconds(groupPhrases)}s` } as CSSProperties}
      >
        {group(false)}
        {group(true)}
      </div>
    );

  return (
    <div
      className="marquee-strip border-b-2 border-ink bg-paper overflow-hidden"
      role="region"
      aria-label={label}
    >
      {linkTo ? (
        linkTo.startsWith("/") ? (
          <Link to={linkTo} className="block">
            {track}
          </Link>
        ) : (
          <a href={linkTo} className="block" target="_blank" rel="noopener noreferrer">
            {track}
          </a>
        )
      ) : (
        track
      )}
    </div>
  );
}

/**
 * Marquee content managed in the Admin Portal (Content → Tours → Home Page):
 *  - `header_marquee` — the strip at the top of every page
 *  - `marquee`        — the strip under the homepage hero
 * Phrases are the section's items (one per row, translated per language); if
 * the list is empty the section's single "text" field is used, split on "·".
 * Mode (animated / paused / disabled) is the section subtitle, the optional
 * link the section image_url. Falls back to the built-in translated text so
 * the strip is never empty or shows a translation key.
 */
export function useCmsMarquee(sectionKey: "header_marquee" | "marquee", fallbackKey: string) {
  const { t } = useLanguage();
  const { data } = useCmsPage("home");
  const section = getCmsSection(data, sectionKey);
  const fromItems = (section?.items ?? [])
    .slice()
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((item) => item.title?.trim() ?? "")
    .filter(Boolean);
  const fromText = (section?.title ?? "")
    .split(/\s*[·•|]\s*|\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const fallback = t(fallbackKey, "")
    .split(/\s*·\s*/)
    .map((p) => p.trim())
    .filter((p) => p && p.toUpperCase() !== fallbackKey.toUpperCase());
  // Mode lives in the language-independent media_json ({"mode": …}); the
  // older text field (subtitle) is only a fallback.
  let jsonMode = "";
  try {
    jsonMode = String((JSON.parse(section?.media_json || "{}") as { mode?: string }).mode ?? "");
  } catch {
    jsonMode = "";
  }
  const rawMode = (jsonMode || section?.subtitle || "").trim().toLowerCase();
  const mode: MarqueeMode =
    rawMode === "paused" || rawMode === "disabled" ? (rawMode as MarqueeMode) : "animated";
  return {
    items: fromItems.length ? fromItems : fromText.length ? fromText : fallback,
    mode,
    linkTo: section?.image_url?.trim() || undefined,
  };
}
