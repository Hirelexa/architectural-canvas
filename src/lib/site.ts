/**
 * Site-wide configuration derived from build-time environment variables.
 *
 * SEO-05 / SEO-06 / SEO-09 / SEO-24: every canonical, Open Graph URL, sitemap
 * entry, robots directive and redirect target must be derived from ONE source
 * of truth (the final production origin) instead of the hard-coded Vercel
 * preview host that used to be repeated in every route file.
 *
 *   VITE_SITE_URL        Absolute origin of the deployment, e.g. https://www.artchitectours.com
 *                        (defaults to the review host so previews keep working).
 *   VITE_SEO_INDEXABLE   "true" ONLY on the final production domain. Anything else
 *                        emits <meta name="robots" content="noindex,nofollow"> plus an
 *                        X-Robots-Tag header and a disallow-all robots.txt (SEO-05).
 *   VITE_TRIPS_SITE_URL  Origin of the sibling Trips website (artchitectourstravel.com).
 *   VITE_DEFAULT_LOCALE  Locale served at the root path (default "en").
 */

const PREVIEW_ORIGIN = "https://architectural-canvas-three.vercel.app";

function readEnv(name: string): string | undefined {
  const value = (import.meta.env as Record<string, string | undefined>)[name];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export const SITE_URL: string = (readEnv("VITE_SITE_URL") ?? PREVIEW_ORIGIN).replace(/\/+$/, "");

/** True only when the build is meant to be crawled and indexed (final domain). */
export const IS_INDEXABLE: boolean = readEnv("VITE_SEO_INDEXABLE") === "true";

/**
 * SEO Phase 1 safeguard: only a production host may be indexed — the
 * VITE_SITE_URL host or, with per-language domains, one of the
 * VITE_LOCALE_DOMAINS hosts. Any other host serving this build (the
 * *.vercel.app alias, previews) answers noindex + a disallow-all robots.txt
 * even when VITE_SEO_INDEXABLE is on.
 */
export function isIndexableHost(host: string | null | undefined): boolean {
  if (!IS_INDEXABLE) return false;
  const h = (host || "").trim().toLowerCase();
  if (!h) return false;
  const allowed = new Set<string>();
  try {
    allowed.add(new URL(SITE_URL).host.toLowerCase());
  } catch {
    /* no site URL */
  }
  // Same format as lib/locale LOCALE_DOMAINS: "es:www.artchitectours.es,fr:…".
  for (const pair of (readEnv("VITE_LOCALE_DOMAINS") ?? "").split(",")) {
    const host = pair.split(":")[1]?.trim().toLowerCase();
    if (host) allowed.add(host);
  }
  return allowed.has(h);
}

export const IS_PREVIEW_HOST: boolean = SITE_URL === PREVIEW_ORIGIN;

export const SITE_NAME = "Artchitectours";

export const ORGANIZATION = {
  name: "Artchitectours",
  legalName: "Artchitectours Travel S.L.",
  email: "info@artchitectours.com",
  telephone: "+34 935 196 690",
  address: {
    streetAddress: "C/ Trafalgar 10, 2º Piso 2C",
    postalCode: "08010",
    addressLocality: "Barcelona",
    addressCountry: "ES",
  },
  foundingYear: "2005",
  sameAs: [
    "https://www.instagram.com/artchitectours/",
    "https://www.facebook.com/artchitectourstravel",
    "https://www.linkedin.com/company/artchitectours",
    "https://www.youtube.com/user/artchitectoursEsp",
    "https://www.pinterest.com/artchitectours/",
  ],
} as const;

export const TRIPS_SITE_URL: string = (
  readEnv("VITE_TRIPS_SITE_URL") ?? "https://artchitectours-grid-journey.vercel.app"
).replace(/\/+$/, "");

/** Default social-sharing image (real photo from the brand asset library, served from /public). */
export const DEFAULT_OG_IMAGE_PATH = "/og/artchitectours-default.jpg";

export const DEFAULT_LOCALE = readEnv("VITE_DEFAULT_LOCALE") ?? "en";

/** Build an absolute URL on the canonical origin from a site-relative path. */
export function absoluteUrl(path: string): string {
  if (!path) return SITE_URL + "/";
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

/**
 * Normalise a URL that should be absolute for crawlers/social cards. Relative
 * images become absolute on the site origin; protocol-relative URLs get https.
 */
export function absoluteAssetUrl(src: string | null | undefined): string | undefined {
  if (!src) return undefined;
  const value = src.trim();
  if (!value) return undefined;
  if (value.startsWith("//")) return `https:${value}`;
  // SEO Phase 1: social images always over https (uploads were stored as
  // http://<api host>/uploads/… — the API host serves https too).
  if (/^http:\/\//i.test(value) && !/^http:\/\/(localhost|127\.0\.0\.1)(:|\/)/i.test(value)) {
    return `https://${value.slice("http://".length)}`;
  }
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("data:")) return undefined;
  return absoluteUrl(value);
}
