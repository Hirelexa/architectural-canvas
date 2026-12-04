import { useEffect, useMemo, useState } from "react";

interface HeroPanelProps {
  /** Video (mp4/webm/mov) or image URL from the CMS. */
  src: string;
  /**
   * Bundled web-ready video for this slot (/public/hero). Played instead when
   * the CMS file cannot be played by this browser (client feedback 04/12: an
   * iPhone HEVC .mov in slot 3 left a still image in Chrome and Firefox).
   */
  fallbackSrc?: string;
  /** Real photograph shown until/unless a video can play (SSR + mobile + reduced motion). */
  poster: string;
  alt: string;
  index: number;
  className?: string;
}

const VIDEO_RE = /\.(mp4|m4v|webm|mov)(\?.*)?$/i;

function mimeFor(src: string): string {
  const lower = src.toLowerCase().split("?")[0];
  if (lower.endsWith(".webm")) return "video/webm";
  return "video/mp4";
}

/** Same-scheme URL: an http:// upload on the https site is mixed content. */
function secureUrl(src: string): string {
  if (typeof window !== "undefined" && window.location.protocol === "https:") {
    return src.replace(/^http:\/\//i, "https://");
  }
  return src;
}

/**
 * Homepage hero panel (SEO-11).
 *  - Server-rendered output is always the poster image (no 14 MB of video in
 *    the critical path, no black panels when a format is unsupported).
 *  - The video is attached only on the client, only on ≥768px viewports, when
 *    the user has not requested reduced motion and when Data Saver is off.
 *  - Candidates are tried in order — the CMS video, then the bundled video of
 *    the slot — and a candidate that fails (unsupported codec such as HEVC,
 *    404, audio-only decode) moves on to the next one; with none left the
 *    poster stays. The URL is set on <video> itself so its error event fires
 *    (errors of a <source> child never reach the <video> element).
 */
export function HeroPanel({
  src,
  fallbackSrc,
  poster,
  alt,
  index,
  className = "",
}: HeroPanelProps) {
  const [enabled, setEnabled] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const candidates = useMemo(() => {
    const list: string[] = [];
    for (const url of [src, fallbackSrc]) {
      if (url && VIDEO_RE.test(url) && !list.includes(url)) list.push(url);
    }
    return list;
  }, [src, fallbackSrc]);

  useEffect(() => {
    setAttempt(0);
  }, [candidates]);

  useEffect(() => {
    if (candidates.length === 0) return;
    const media = window.matchMedia(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
    );
    const saveData = Boolean(
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData,
    );
    const update = () => setEnabled(media.matches && !saveData);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [candidates.length]);

  // Skip candidates the browser says it can never play (e.g. WebM on old Safari).
  const playable = useMemo(() => {
    if (typeof document === "undefined") return candidates;
    const probe = document.createElement("video");
    return candidates.filter((url) => probe.canPlayType(mimeFor(url)) !== "");
  }, [candidates]);

  const current = enabled ? playable[attempt] : undefined;
  const next = () => setAttempt((n) => n + 1);

  return (
    <div className={`relative h-full overflow-hidden bg-neutral-900 group ${className}`}>
      <picture>
        {poster.endsWith(".jpg") && (
          <source type="image/webp" srcSet={poster.replace(/\.jpg$/, ".webp")} />
        )}
        <img
          src={poster}
          alt={alt}
          width={1280}
          height={720}
          loading={index === 0 ? "eager" : "lazy"}
          fetchPriority={index === 0 ? "high" : "auto"}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover brightness-110 saturate-[1.05] transition-transform duration-700 group-hover:scale-105"
        />
      </picture>
      {current && (
        <video
          key={current}
          src={secureUrl(current)}
          className="absolute inset-0 h-full w-full object-cover brightness-110 saturate-[1.05] transition-transform duration-700 group-hover:scale-105"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster={poster}
          aria-hidden="true"
          tabIndex={-1}
          data-hero-video={attempt}
          onError={next}
          onLoadedMetadata={(e) => {
            // Some browsers "play" an undecodable video track as audio only.
            if (e.currentTarget.videoWidth === 0) next();
          }}
        />
      )}
    </div>
  );
}
