/**
 * Responsive image helpers (SEO-12).
 *
 * Catalogue photos are admin uploads (and legacy WordPress uploads) served as
 * multi-megabyte originals. These helpers turn a source URL into a resized
 * `src` plus a `srcset` ladder when an optimizer is configured:
 *
 *   VITE_IMAGE_OPTIMIZER=vercel  Vercel Image Optimization (`/_vercel/image`),
 *                                declared at build time in vite.config.ts —
 *                                no backend deployment needed.
 *   VITE_IMAGE_OPTIMIZER=true    backend variant endpoint
 *                                (we_travel_service/app/routers/v1/images.py).
 *   anything else                off: the original URL is returned unchanged,
 *                                so nothing breaks before an optimizer exists.
 *
 * The host allow-list lives in ./image-hosts.ts and is shared with the Vercel
 * build config, because a host missing there makes `/_vercel/image` answer 400.
 */
import { BACKEND_URL, WE_TRAVEL_API_BASE_URL } from "./api/endpoints";
import { IMAGE_WIDTHS, imageHosts } from "./image-hosts";

export type ImageOptimizerMode = "off" | "backend" | "vercel";

function readMode(): ImageOptimizerMode {
  const value = String(import.meta.env.VITE_IMAGE_OPTIMIZER ?? "")
    .trim()
    .toLowerCase();
  if (value === "vercel") return "vercel";
  if (value === "true" || value === "backend") return "backend";
  return "off";
}

export const IMAGE_OPTIMIZER_MODE: ImageOptimizerMode = readMode();

const OPTIMIZER_URL: string =
  (import.meta.env.VITE_IMAGE_OPTIMIZER_URL as string | undefined)?.trim() ||
  `${WE_TRAVEL_API_BASE_URL}/images`;

/** Re-encode quality for Vercel (0–100); 75 is Vercel's own default. */
const VERCEL_QUALITY = 75;

const ALLOWED_HOSTS = new Set(imageHosts(BACKEND_URL));

export const DEFAULT_WIDTHS = [480, 768, 1200] as const;

export function canOptimize(src: string | null | undefined): boolean {
  if (IMAGE_OPTIMIZER_MODE === "off" || !src) return false;
  if (src.startsWith("data:") || src.startsWith("/")) return false;
  try {
    const url = new URL(src);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    if (ALLOWED_HOSTS.has(url.hostname.toLowerCase())) return true;
    // The backend endpoint validates hosts itself and knows every alias of its uploads.
    return IMAGE_OPTIMIZER_MODE === "backend" && url.pathname.includes("/uploads/");
  } catch {
    return false;
  }
}

/** Vercel only renders the widths listed in `images.sizes`; snap to the next one up. */
function snapWidth(width: number): number {
  for (const w of IMAGE_WIDTHS) if (w >= width) return w;
  return IMAGE_WIDTHS[IMAGE_WIDTHS.length - 1];
}

export function optimizedSrc(src: string, width = 800, fmt: "webp" | "jpeg" = "webp"): string {
  if (!canOptimize(src)) return src;
  if (IMAGE_OPTIMIZER_MODE === "vercel") {
    // Format is negotiated by Vercel from the Accept header (AVIF/WebP), so `fmt` is not used.
    return `/_vercel/image?url=${encodeURIComponent(src)}&w=${snapWidth(width)}&q=${VERCEL_QUALITY}`;
  }
  return `${OPTIMIZER_URL}?src=${encodeURIComponent(src)}&w=${width}&fmt=${fmt}`;
}

export function srcSetFor(
  src: string | null | undefined,
  widths: readonly number[] = DEFAULT_WIDTHS,
): string | undefined {
  if (!src || !canOptimize(src)) return undefined;
  const effective = IMAGE_OPTIMIZER_MODE === "vercel" ? widths.map(snapWidth) : [...widths];
  return [...new Set(effective)].map((w) => `${optimizedSrc(src, w)} ${w}w`).join(", ");
}

/** Common `sizes` values for the grid layouts used across the site. */
export const SIZES = {
  card: "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw",
  cardThird: "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  half: "(min-width: 1024px) 50vw, 100vw",
  hero: "(min-width: 1024px) 60vw, 100vw",
  full: "100vw",
} as const;
