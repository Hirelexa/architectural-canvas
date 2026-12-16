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
  /** Tours of the city / country (mapping: pinned, then destination link). */
  tourSlugs: string[];
  /** Phase 3 blocks; null = older API (Phase 2 layout). */
  blocks: LandingBlock[] | null;
  updatedAt: string | null;
};

/** SEO Phase 3: a content block, resolved by the API for this language. */
export type LandingBlockItem = {
  title?: string;
  subtitle?: string;
  body?: string;
  image?: string;
  imageAlt?: string | null;
  link?: string;
};
export type LandingBlock = {
  id: string;
  type: string;
  headingLevel: 2 | 3;
  layout: string;
  section?: string;
  title?: string;
  subtitle?: string;
  body?: string;
  image?: string;
  imageAlt?: string | null;
  videoUrl?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  items: LandingBlockItem[];
  slugs: string[];
  departures: Array<{
    tripSlug: string;
    tripTitle: string;
    date: string;
    returnDate: string | null;
    availableSlots: number | null;
  }>;
  pages: Array<{ path: string; name: string; image?: string | null; imageAlt?: string | null }>;
  reviews: Array<{ body: string; author?: string | null; context?: string | null }>;
};

function parseBlocks(raw: unknown): LandingBlock[] | null {
  if (!Array.isArray(raw)) return null;
  const list = (v: unknown): Raw[] =>
    Array.isArray(v) ? v.filter((x): x is Raw => Boolean(x) && typeof x === "object") : [];
  return list(raw)
    .filter((b) => str(b.type))
    .map((b) => ({
      id: str(b.id),
      type: str(b.type),
      headingLevel: b.heading_level === 3 ? 3 : 2,
      layout: str(b.layout) || "default",
      section: str(b.section) || undefined,
      title: str(b.title) || undefined,
      subtitle: str(b.subtitle) || undefined,
      body: str(b.body) || undefined,
      image: str(b.image) || undefined,
      imageAlt: str(b.image_alt) || null,
      videoUrl: str(b.video_url) || undefined,
      ctaLabel: str(b.cta_label) || undefined,
      ctaUrl: str(b.cta_url) || undefined,
      items: list(b.items).map((it) => ({
        title: str(it.title) || undefined,
        subtitle: str(it.subtitle) || undefined,
        body: str(it.body) || undefined,
        image: str(it.image) || undefined,
        imageAlt: str(it.image_alt) || null,
        link: str(it.link) || undefined,
      })),
      slugs: Array.isArray(b.slugs) ? b.slugs.map(String) : [],
      departures: list(b.departures).map((d) => ({
        tripSlug: str(d.trip_slug),
        tripTitle: str(d.trip_title),
        date: str(d.date),
        returnDate: str(d.return_date) || null,
        availableSlots: typeof d.available_slots === "number" ? d.available_slots : null,
      })),
      pages: list(b.pages).map((p) => ({
        path: str(p.path),
        name: str(p.name),
        image: str(p.image) || null,
        imageAlt: str(p.image_alt) || null,
      })),
      reviews: list(b.reviews)
        .filter((r) => str(r.body).trim())
        .map((r) => ({
          body: str(r.body),
          author: str(r.author) || null,
          context: str(r.context) || null,
        })),
    }));
}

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
    blocks: parseBlocks(r.blocks),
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

/** FAQPage node(s): only when chosen in Admin (Schema tab), answered questions only. */
export function faqNodes(page: Pick<LandingPage, "blocks" | "schemaTypes">): JsonLd[] {
  if (!page.schemaTypes.includes("FAQPage")) return [];
  const qa = (page.blocks ?? [])
    .filter((b) => b.type === "faq")
    .flatMap((b) => b.items)
    .filter((it) => it.title && it.body);
  if (!qa.length) return [];
  return [
    {
      "@type": "FAQPage",
      mainEntity: qa.map((it) => ({
        "@type": "Question",
        name: it.title,
        acceptedAnswer: { "@type": "Answer", text: landingPlainIntro({ intro: it.body ?? "" }) },
      })),
    },
  ];
}

/** Embeddable player address of a YouTube / Vimeo link, or null. */
export function videoEmbedUrl(url: string | undefined): string | null {
  if (!url) return null;
  const yt = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/,
  );
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

/** Template parts of the Tours city page that a block shows (CityPage). */
const CITY_PART_OF: Record<string, string> = {
  hero: "hero",
  intro: "intro",
  featured_tours: "tours",
  testimonials: "reviews",
  related_articles: "articles",
};

/**
 * City landing page layout: each block becomes a part of the city template
 * (hero, intro, tours, reviews, articles, city sections) or its own block
 * (`render`). Breadcrumbs are the page's trail (always shown); nearby
 * destinations fall back to the template's "other destinations".
 */
export function cityLayout<N>(
  blocks: LandingBlock[],
  render: (block: LandingBlock) => N,
): Array<string | { key: string; node: N }> {
  const out: Array<string | { key: string; node: N }> = [];
  for (const block of blocks) {
    if (block.type === "breadcrumbs") continue;
    const part =
      CITY_PART_OF[block.type] ??
      (block.type === "city_section" ? block.section : undefined) ??
      (block.type === "related_destinations" && !block.pages.length ? "others" : undefined);
    if (part) {
      if (!out.includes(part)) out.push(part);
    } else {
      out.push({ key: block.id, node: render(block) });
    }
  }
  return out;
}
