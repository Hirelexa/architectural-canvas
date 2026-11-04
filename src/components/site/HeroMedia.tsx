import { useEffect, useState } from "react";

interface HeroPanelProps {
  /** Video (mp4/webm/mov) or image URL from the CMS. */
  src: string;
  /** Real photograph shown until/unless the video can play (SSR + mobile + reduced motion). */
  poster: string;
  alt: string;
  index: number;
  className?: string;
}

const VIDEO_RE = /\.(mp4|m4v|webm|mov)(\?.*)?$/i;

function mimeFor(src: string): string {
  const lower = src.toLowerCase().split("?")[0];
  if (lower.endsWith(".webm")) return "video/webm";
  if (lower.endsWith(".mov")) return "video/quicktime";
  return "video/mp4";
}

/**
 * Homepage hero panel (SEO-11).
 *  - Server-rendered output is always the poster image (no 14 MB of video in
 *    the critical path, no black panels when a format is unsupported).
 *  - The video is attached only on the client, only on ≥768px viewports, only
 *    when the browser reports it can play the container, when the user has not
 *    requested reduced motion and when Data Saver is off.
 *  - Playback failures fall back to the poster.
 */
export function HeroPanel({ src, poster, alt, index, className = "" }: HeroPanelProps) {
  const isVideo = VIDEO_RE.test(src);
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    if (!isVideo) return;
    const media = window.matchMedia(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
    );
    const saveData = Boolean(
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData,
    );
    const probe = document.createElement("video");
    const canPlay = probe.canPlayType(mimeFor(src)) !== "";
    const update = () => setShowVideo(media.matches && !saveData && canPlay);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [src, isVideo]);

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
          className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
        />
      </picture>
      {isVideo && showVideo && (
        <video
          className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster={poster}
          aria-hidden="true"
          tabIndex={-1}
          onError={() => setShowVideo(false)}
        >
          <source src={src} type={mimeFor(src)} />
        </video>
      )}
      <div className="absolute inset-0 bg-ink/10" aria-hidden="true" />
    </div>
  );
}
