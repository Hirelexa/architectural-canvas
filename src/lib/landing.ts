/**
 * SEO Management Phase 2 — city and country landing pages of the Tours site
 * (Admin → SEO → City / Country Landing Pages; backend app/seo_landing.py).
 *
 *   /destinations/<country>/<city>   city page (a Tours destination)
 *   /destinations/<country>          country page (never a city's slug)
 *
 * Paths are stored without the language prefix; each language has its own
 * slugs, H1, introduction and breadcrumb label (/es/destinations/espana/…).
 * The <head> metadata is the page's Admin → SEO row (lib/seoOverrides.ts) and
 * the hero alt text comes from Admin → SEO → Media. Only published pages ×
 * published languages are served by the API.
 */
import { DEFAULT_LOCALE, ENABLED_LOCALES, type Locale } from "./locale";
import type { HreflangAlternate, JsonLd } from "./seo";

export type LandingPage = {
  id: string;
  pageType: "city" | "country";
  path: string;
  locale: string;
  country: string;
  countrySlug: string;
  citySlug: string | null;
  /** The Tours destination of a city page (database slug; the site accepts it). */
  city: { slug: string | null; name: string } | null;
  h1: string;
  intro: string;
  breadcrumbLabel: string;
  heroImage: string | null;
  heroAlt: string | null;
  schemaTypes: string[];
  /** Published language → path of the same page in that language. */
  alternates: Partial<Record<string, string>>;
  /** Tours of the city / country (destination link), in the API's order. */
  tourSlugs: string[];
  updatedAt: string | null;
};

export type LandingLookup = { page: LandingPage | null; redirect: string | null };

type Raw = Record<string, unknown>;
const str = (v: unknown): string => (typeof v === "string" ? v : "");

/** API payload (snake_case) → LandingPage; null when unusable. */
export function parseLandingPage(raw: unknown): LandingPage | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Raw;
  const path = str(r.path);
  const h1 = str(r.h1).trim();
  if (!path.startsWith("/destinations/") || !h1) return null;
  const city = r.city && typeof r.city === "object" ? (r.city as Raw) : null;
  const alternates: Record<string, string> = {};
  if (r.alternates && typeof r.alternates === "object") {
    for (const [lang, p] of Object.entries(r.alternates as Raw)) {
      if (typeof p === "string" && p.startsWith("/")) alternates[lang.toLowerCase()] = p;
    }
  }
  return {
    id: str(r.id),
    pageType: r.page_type === "country" ? "country" : "city",
    path,
    locale: str(r.locale) || "en",
    country: str(r.country),
    countrySlug: str(r.country_slug),
    citySlug: str(r.city_slug) || null,
    city: city ? { slug: str(city.slug) || null, name: str(city.name) } : null,
    h1,
    intro: str(r.intro),
    breadcrumbLabel: str(r.breadcrumb_label) || h1,
    heroImage: str(r.hero_image).trim() || null,
    heroAlt: str(r.hero_alt).trim() || null,
    schemaTypes: Array.isArray(r.schema_types) ? r.schema_types.map(String) : [],
    alternates,
    tourSlugs: Array.isArray(r.trip_slugs) ? r.trip_slugs.map(String) : [],
    updatedAt: str(r.updated_at) || null,
  };
}

/** API answer → lookup: the page, or where it lives in this language (301). */
export function parseLandingLookup(raw: unknown): LandingLookup {
  const redirect = (raw as { redirect?: unknown } | null)?.redirect;
  if (typeof redirect === "string" && redirect.startsWith("/")) return { page: null, redirect };
  return { page: parseLandingPage(raw), redirect: null };
}

/** Plain text of the introduction (meta description fallback). */
export function landingPlainIntro(page: Pick<LandingPage, "intro">): string {
  return page.intro
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Reciprocal hreflang of a landing page: only its published languages that
 * this site publishes, each at its own path; x-default = the default language.
 * `absolute(path, locale)` is lib/seo localizedAbsoluteUrl.
 */
export function landingAlternates(
  page: Pick<LandingPage, "alternates">,
  absolute: (path: string, locale: Locale) => string,
): HreflangAlternate[] {
  if (ENABLED_LOCALES.length < 2) return [];
  const out: HreflangAlternate[] = ENABLED_LOCALES.filter((l) => page.alternates[l]).map((l) => ({
    hrefLang: l,
    href: absolute(page.alternates[l]!, l),
  }));
  const fallback = page.alternates[DEFAULT_LOCALE];
  if (fallback) out.push({ hrefLang: "x-default", href: absolute(fallback, DEFAULT_LOCALE) });
  return out;
}

/** TouristDestination for city pages that selected it in Admin (schema types). */
export function landingJsonLd(page: LandingPage, url: string, image?: string): JsonLd[] {
  if (page.pageType !== "city" || !page.schemaTypes.includes("TouristDestination")) return [];
  return [
    {
      "@type": "TouristDestination",
      "@id": `${url}#destination`,
      name: page.city?.name || page.breadcrumbLabel,
      url,
      ...(image ? { image } : {}),
      containedInPlace: { "@type": "Country", name: page.country },
    },
  ];
}
