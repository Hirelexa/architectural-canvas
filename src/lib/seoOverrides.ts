/**
 * Per-page SEO overrides — SEO Management Phase 1 (same contract as the Trips
 * site): Admin → SEO stores them in the backend table `seo_pages`, read through
 * `GET /public/seo/pages?site=tours&locale=…` (published rows only). Keyed by
 * the page path WITHOUT the locale prefix ("/destinations/barcelona"); the
 * locale is the request's. Empty fields keep the page's built-in value.
 *
 * The root route loader fetches the map server-side (cached 5 min per locale)
 * and the root head() installs it here before any child head() runs, so
 * buildHead() (lib/seo) applies it to whatever path a route passes.
 *
 * No imports from lib/api or lib/seo (lib/seo depends on this module).
 */

export type SeoOverride = {
  title?: string;
  description?: string;
  image?: string;
  canonical?: string;
  noindex?: boolean;
  nofollow?: boolean;
  ogTitle?: string;
  ogDescription?: string;
  twitterCard?: "summary" | "summary_large_image";
  sitemapInclude?: boolean;
  updatedAt?: string;
};

export type SeoOverrideMap = Record<string, SeoOverride>;

export type SeoPagePayload = {
  title?: string | null;
  description?: string | null;
  canonical?: string | null;
  robotsIndex?: boolean | null;
  robotsFollow?: boolean | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
  twitterCard?: string | null;
  sitemapInclude?: boolean | null;
  updatedAt?: string | null;
};

/** Site path → lookup key (same rule as the backend's normalise_path). */
export function normaliseSeoPath(path: string | null | undefined): string {
  let p = (path || "/").trim();
  const abs = p.match(/^https?:\/\/[^/]+(\/.*)?$/i);
  if (abs) p = abs[1] || "/";
  p = p.split(/[?#]/)[0] || "/";
  try {
    p = decodeURIComponent(p);
  } catch {
    /* keep raw */
  }
  p = p.toLowerCase().replace(/\/{2,}/g, "/");
  if (!p.startsWith("/")) p = `/${p}`;
  return p.length > 1 ? p.replace(/\/+$/, "") || "/" : p;
}

function clean(value: string | null | undefined): string | undefined {
  const v = (value ?? "").replace(/\s+/g, " ").trim();
  return v || undefined;
}

export function parseSeoPages(
  pages: Record<string, SeoPagePayload> | null | undefined,
  fixImage: (url: string) => string = (url) => url,
): SeoOverrideMap {
  const map: SeoOverrideMap = {};
  for (const [rawPath, p] of Object.entries(pages ?? {})) {
    if (!p || typeof p !== "object") continue;
    const image = clean(p.ogImage);
    const canonical = clean(p.canonical);
    const override: SeoOverride = {
      title: clean(p.title),
      description: clean(p.description),
      image: image ? fixImage(image) : undefined,
      canonical: canonical && /^https?:\/\//i.test(canonical) ? canonical : undefined,
      noindex: p.robotsIndex === false || undefined,
      nofollow: p.robotsFollow === false || undefined,
      ogTitle: clean(p.ogTitle),
      ogDescription: clean(p.ogDescription),
      twitterCard:
        p.twitterCard === "summary" || p.twitterCard === "summary_large_image"
          ? p.twitterCard
          : undefined,
      sitemapInclude: p.sitemapInclude === false ? false : undefined,
      updatedAt: clean(p.updatedAt),
    };
    const entries = Object.entries(override).filter(([, v]) => v !== undefined);
    if (entries.length) map[normaliseSeoPath(rawPath)] = Object.fromEntries(entries) as SeoOverride;
  }
  return map;
}

let current: SeoOverrideMap = {};

/** Installed by the root route's head() from its loader data. */
export function setSeoOverrides(map: SeoOverrideMap | null | undefined): void {
  current = map && typeof map === "object" ? map : {};
}

export function getSeoOverride(path: string | null | undefined): SeoOverride | undefined {
  return current[normaliseSeoPath(path)];
}
