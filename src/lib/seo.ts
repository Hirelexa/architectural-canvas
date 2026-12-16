/**
 * Central builder for <head> metadata used by every route's `head()` option.
 *
 * Covers the audit items that were previously scattered or missing:
 *  - SEO-05  robots noindex for non-indexable deployments
 *  - SEO-08  reciprocal hreflang alternates (only for genuine equivalents)
 *  - SEO-22  JSON-LD graph (Organization/TravelAgency, WebSite, BreadcrumbList, Article…)
 *  - SEO-24  page-specific Open Graph / Twitter cards with absolute image URLs
 *  - canonical URLs on the configured production origin (not the preview host)
 */
import {
  absoluteAssetUrl,
  absoluteUrl,
  DEFAULT_OG_IMAGE_PATH,
  IS_INDEXABLE,
  ORGANIZATION,
  SITE_NAME,
  SITE_URL,
} from "./site";
import {
  DEFAULT_LOCALE,
  ENABLED_LOCALES,
  getCurrentLocale,
  IS_MULTILINGUAL,
  LOCALE_DOMAINS,
  localeOrigin,
  localizePath,
  stripLocalePrefix,
  type Locale,
} from "./locale";
import { getSeoOverride } from "./seoOverrides";

/** Absolute URL of `path` in a given locale (prefix or domain strategy). */
export function localizedAbsoluteUrl(path: string, locale: Locale): string {
  const origin = localeOrigin(locale) ?? SITE_URL;
  const localized = localizePath(path, locale);
  return `${origin}${localized === "/" && origin !== SITE_URL ? "/" : localized}`;
}

/**
 * Target of the language selector for the current page (client 25/11 #2.17).
 * Prefix strategy: a site-relative path ("/es/tours?x=1"). Domain strategy
 * (VITE_LOCALE_DOMAINS set): an absolute URL on the locale's own origin — a
 * relative link would stay on the current host and therefore in the same language.
 */
export function languageSwitchHref(pathname: string, search: string, locale: Locale): string {
  const base = stripLocalePrefix(pathname || "/");
  const query = search ?? "";
  if (Object.keys(LOCALE_DOMAINS).length === 0) return `${localizePath(base, locale)}${query}`;
  return `${localizedAbsoluteUrl(base, locale)}${query}`;
}

/** Reciprocal hreflang set for a page (only when more than one locale is published). */
export function hreflangAlternates(path: string): HreflangAlternate[] {
  if (!IS_MULTILINGUAL) return [];
  const clean = stripLocalePrefix(path.split("?")[0]);
  const alternates: HreflangAlternate[] = ENABLED_LOCALES.map((locale) => ({
    hrefLang: locale,
    href: localizedAbsoluteUrl(clean, locale),
  }));
  alternates.push({ hrefLang: "x-default", href: localizedAbsoluteUrl(clean, DEFAULT_LOCALE) });
  return alternates;
}

export type JsonLd = Record<string, unknown>;

export interface HreflangAlternate {
  /** BCP-47 code, e.g. "en", "es", "x-default" */
  hrefLang: string;
  href: string;
}

export interface SeoInput {
  /** Visible <title>. The site name suffix is appended unless `rawTitle` is true. */
  title: string;
  rawTitle?: boolean;
  description?: string;
  /** Site-relative canonical path, e.g. "/destinations/barcelona-4". */
  path: string;
  /** Absolute or site-relative image for social cards. */
  image?: string | null;
  imageAlt?: string;
  type?: "website" | "article";
  /** Force noindex for this page regardless of environment (404s, thin pages). */
  noindex?: boolean;
  locale?: string;
  alternates?: HreflangAlternate[];
  jsonLd?: JsonLd | JsonLd[];
  /** ISO dates for articles. */
  publishedTime?: string;
  modifiedTime?: string;
  authorName?: string;
  /** Editorial only — never printed (SEO Phase 1). */
  keywords?: string;
  /** false = no Admin → SEO override / WebPage node (the root's site-wide defaults). */
  overridePath?: false;
}

type MetaTag = Record<string, string>;

function clampDescription(text: string | undefined, max = 160): string | undefined {
  if (!text) return undefined;
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return undefined;
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length).trim()}…`;
}

function ogLocale(locale: string | undefined): string {
  const map: Record<string, string> = {
    en: "en_GB",
    es: "es_ES",
    fr: "fr_FR",
    pt: "pt_PT",
    ca: "ca_ES",
  };
  return map[(locale ?? "en").toLowerCase()] ?? "en_GB";
}

/** Serialise JSON-LD safely for inline <script> (prevents </script> breakouts). */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/-->/g, "--\\u003e");
}

export function buildHead(input: SeoInput) {
  // The canonical lives on the current locale's URL (prefix/domain), never on
  // the default-locale URL — every published language variant is self-canonical.
  const current = getCurrentLocale();
  const locale = (input.locale as Locale | undefined) ?? current.locale;
  const [pathOnly, query = ""] = input.path.split("?");
  // SEO Management Phase 1: Admin → SEO (seo_pages) for this path and
  // language; a non-empty field replaces the built-in value. Not for the
  // site-wide defaults (root, alternates: []) nor forced-noindex pages.
  const override =
    input.noindex || input.overridePath === false ? undefined : getSeoOverride(pathOnly);
  const canonical =
    override?.canonical ?? `${localizedAbsoluteUrl(pathOnly, locale)}${query ? `?${query}` : ""}`;
  const title = override?.title ?? (input.rawTitle ? input.title : `${input.title} · ${SITE_NAME}`);
  const description = override?.description
    ? clampDescription(override.description, 320)
    : clampDescription(input.description);
  const ogTitle = override?.ogTitle ?? title;
  const ogDescription = override?.ogDescription
    ? clampDescription(override.ogDescription, 320)
    : description;
  const image =
    absoluteAssetUrl(override?.image ?? input.image ?? undefined) ??
    absoluteUrl(DEFAULT_OG_IMAGE_PATH);
  const forcedNoindex = Boolean(input.noindex) || Boolean(override?.noindex);
  const noindex = forcedNoindex || !IS_INDEXABLE;
  const nofollow = !IS_INDEXABLE || Boolean(input.noindex) || Boolean(override?.nofollow);
  const alternates = input.alternates ?? (noindex || query ? [] : hreflangAlternates(pathOnly));

  // No <meta name="keywords"> (ignored by search engines; editorial only).
  const meta: MetaTag[] = [
    { title },
    ...(description ? [{ name: "description", content: description }] : []),
    { name: "robots", content: robotsContent(noindex, nofollow) },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:type", content: input.type ?? "website" },
    { property: "og:title", content: ogTitle },
    ...(ogDescription ? [{ property: "og:description", content: ogDescription }] : []),
    { property: "og:url", content: canonical },
    { property: "og:image", content: image },
    ...(input.imageAlt ? [{ property: "og:image:alt", content: input.imageAlt }] : []),
    { property: "og:locale", content: ogLocale(locale) },
    ...(input.publishedTime
      ? [{ property: "article:published_time", content: input.publishedTime }]
      : []),
    ...(input.modifiedTime
      ? [{ property: "article:modified_time", content: input.modifiedTime }]
      : []),
    ...(input.authorName ? [{ property: "article:author", content: input.authorName }] : []),
    { name: "twitter:card", content: override?.twitterCard ?? "summary_large_image" },
    { name: "twitter:title", content: ogTitle },
    ...(ogDescription ? [{ name: "twitter:description", content: ogDescription }] : []),
    { name: "twitter:image", content: image },
  ];

  // A page marked noindex in the admin advertises no canonical (mixed signals).
  // A page kept out of search engines (forced noindex: 404s, previews, login…
  // or noindex in Admin → SEO) never advertises a canonical (mixed signals).
  const links: MetaTag[] = forcedNoindex ? [] : [{ rel: "canonical", href: canonical }];
  for (const alt of alternates) {
    links.push({ rel: "alternate", hrefLang: alt.hrefLang, href: alt.href });
  }

  const scripts: Array<{ type: string; children: string }> = [];
  const jsonLd =
    forcedNoindex || input.overridePath === false
      ? input.jsonLd
      : withWebPage(input.jsonLd, { url: canonical, name: title, description, locale });
  if (jsonLd) {
    scripts.push({ type: "application/ld+json", children: serializeJsonLd(jsonLd) });
  }

  return { meta, links, scripts };
}

export function robotsContent(noindex: boolean, nofollow: boolean): string {
  if (noindex) return nofollow ? "noindex, nofollow" : "noindex, follow";
  return `index, ${nofollow ? "nofollow" : "follow"}, max-image-preview:large`;
}

/** SEO Phase 1: every indexable page describes itself as a WebPage of the WebSite. */
export function withWebPage(
  jsonLd: JsonLd | JsonLd[] | undefined,
  page: { url: string; name: string; description?: string; locale?: string },
): JsonLd | JsonLd[] | undefined {
  const node: JsonLd = {
    "@type": "WebPage",
    "@id": `${page.url}#webpage`,
    url: page.url,
    name: page.name,
    ...(page.description ? { description: page.description } : {}),
    ...(page.locale ? { inLanguage: page.locale } : {}),
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };
  if (!jsonLd) return graphJsonLd([node]);
  if (Array.isArray(jsonLd)) {
    return jsonLd.some((n) => n["@type"] === "WebPage") ? jsonLd : [...jsonLd, node];
  }
  if (Array.isArray(jsonLd["@graph"])) {
    const graph = jsonLd["@graph"] as JsonLd[];
    if (graph.some((n) => n["@type"] === "WebPage")) return jsonLd;
    return { ...jsonLd, "@graph": [...graph, node] };
  }
  if (jsonLd["@type"] === "WebPage") return jsonLd;
  const { "@context": _context, ...single } = jsonLd;
  return graphJsonLd([single, node]);
}

/** Head for a route whose loader found nothing (keeps 404 bodies out of the index). */
export function notFoundHead(title = "Page not found") {
  return {
    meta: [{ title: `${title} · ${SITE_NAME}` }, { name: "robots", content: "noindex, nofollow" }],
  };
}

// ---------------------------------------------------------------------------
// JSON-LD helpers (SEO-22). Only facts that are visible on the page or come
// from the organisation's own published contact details are used — no ratings,
// invented offers or event dates.
// ---------------------------------------------------------------------------

export function organizationJsonLd(): JsonLd {
  return {
    "@type": ["TravelAgency", "Organization"],
    "@id": `${SITE_URL}/#organization`,
    name: ORGANIZATION.name,
    legalName: ORGANIZATION.legalName,
    url: `${SITE_URL}/`,
    logo: absoluteUrl("/icon-512.png"),
    // Client feedback 02/12 §1.5: the email is shown anti-robot formatted, so it is
    // not published in plain text in every page's JSON-LD either.
    telephone: ORGANIZATION.telephone,
    foundingDate: ORGANIZATION.foundingYear,
    address: {
      "@type": "PostalAddress",
      ...ORGANIZATION.address,
    },
    sameAs: [...ORGANIZATION.sameAs],
  };
}

export function websiteJsonLd(): JsonLd {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: "en",
  };
}

export interface BreadcrumbCrumb {
  name: string;
  path?: string;
}

export function breadcrumbJsonLd(crumbs: BreadcrumbCrumb[]): JsonLd {
  const items = [{ name: "Home", path: "/" }, ...crumbs];
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      ...(crumb.path ? { item: absoluteUrl(crumb.path) } : {}),
    })),
  };
}

export function graphJsonLd(nodes: JsonLd[]): JsonLd {
  return { "@context": "https://schema.org", "@graph": nodes };
}

export interface ArticleJsonLdInput {
  path: string;
  headline: string;
  description?: string;
  image?: string;
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
  keywords?: string[];
  articleSection?: string[];
}

export function articleJsonLd(input: ArticleJsonLdInput): JsonLd {
  return {
    "@type": "BlogPosting",
    "@id": `${absoluteUrl(input.path)}#article`,
    mainEntityOfPage: absoluteUrl(input.path),
    headline: input.headline,
    ...(input.description ? { description: input.description } : {}),
    ...(input.image ? { image: absoluteAssetUrl(input.image) } : {}),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    author: input.authorName
      ? { "@type": "Person", name: input.authorName }
      : { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    ...(input.keywords?.length ? { keywords: input.keywords.join(", ") } : {}),
    ...(input.articleSection?.length ? { articleSection: input.articleSection } : {}),
  };
}

export interface TouristTripJsonLdInput {
  path: string;
  name: string;
  description?: string;
  image?: string;
  city?: string;
  country?: string;
  languages?: string[];
}

/**
 * Describes a real tour page (SEO-22). Deliberately omits Offer/price/availability
 * — the business has not approved a public rate card and the audit forbids
 * inventing availability.
 */
export function touristTripJsonLd(input: TouristTripJsonLdInput): JsonLd {
  return {
    "@type": "TouristTrip",
    "@id": `${absoluteUrl(input.path)}#trip`,
    url: absoluteUrl(input.path),
    name: input.name,
    ...(input.description ? { description: input.description } : {}),
    ...(input.image ? { image: absoluteAssetUrl(input.image) } : {}),
    touristType: ["Architecture enthusiasts", "Architects", "Students", "Corporate groups"],
    provider: { "@id": `${SITE_URL}/#organization` },
    ...(input.city
      ? {
          itinerary: {
            "@type": "Place",
            name: input.city,
            ...(input.country
              ? {
                  address: {
                    "@type": "PostalAddress",
                    addressLocality: input.city,
                    addressCountry: input.country,
                  },
                }
              : {}),
          },
        }
      : {}),
    ...(input.languages?.length ? { availableLanguage: input.languages } : {}),
  };
}
