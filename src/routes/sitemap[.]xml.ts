import { createFileRoute } from "@tanstack/react-router";
import { absoluteUrl } from "@/lib/site";
import { DEFAULT_LOCALE, ENABLED_LOCALES, IS_MULTILINGUAL } from "@/lib/locale";
import { hreflangAlternates, localizedAbsoluteUrl } from "@/lib/seo";
import { fetchSitemapEntriesFn } from "@/lib/api/catalogue-functions";
import { fetchSeoFn } from "@/lib/api/seo-functions";
import { fetchLandingListFn } from "@/lib/api/landing-functions";
import { getSeoRedirects, matchSeoRedirect } from "@/lib/seoRedirects";
import type { LandingPage } from "@/lib/landing";
import { normaliseSeoPath, type SeoOverrideMap } from "@/lib/seoOverrides";
import type { Locale } from "@/lib/locale";

/**
 * SEO-09: XML sitemap of the publishable canonical inventory, built from the
 * same data the pages render (destinations of type "tours"/"both", public
 * tours, published blog posts) plus the static sections. Login, register,
 * payment and filtered catalogue URLs are deliberately excluded.
 *
 * SEO Phase 1: a language version set to noindex or "not in sitemap" in
 * Admin → SEO is left out; pages without their own date take the date of
 * their last SEO edit as <lastmod>.
 */
let hiddenByLocale: Partial<Record<Locale, SeoOverrideMap>> = {};
const STATIC_PATHS: Array<{ path: string; changefreq: string; priority: string }> = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/destinations", changefreq: "weekly", priority: "0.9" },
  { path: "/tours", changefreq: "weekly", priority: "0.9" },
  { path: "/tours-display", changefreq: "weekly", priority: "0.8" },
  { path: "/tailor-made-tours", changefreq: "monthly", priority: "0.7" },
  { path: "/tour-packages", changefreq: "monthly", priority: "0.7" },
  { path: "/architecture-trips", changefreq: "monthly", priority: "0.6" },
  { path: "/architecture-workshops", changefreq: "monthly", priority: "0.6" },
  { path: "/architecture-talks", changefreq: "monthly", priority: "0.6" },
  { path: "/events", changefreq: "monthly", priority: "0.6" },
  { path: "/blog", changefreq: "weekly", priority: "0.7" },
  { path: "/about", changefreq: "yearly", priority: "0.5" },
  { path: "/reviews", changefreq: "monthly", priority: "0.5" },
  { path: "/csr", changefreq: "yearly", priority: "0.3" },
  { path: "/contact", changefreq: "yearly", priority: "0.6" },
  { path: "/newsletter", changefreq: "yearly", priority: "0.3" },
  { path: "/legal-note", changefreq: "yearly", priority: "0.1" },
];

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function isoDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
}

function urlEntry(
  path: string,
  opts: { lastmod?: string | null; changefreq?: string; priority?: string } = {},
): string {
  // SEO-08: one <url> per published locale, each listing all its alternates.
  const alternates = hreflangAlternates(path);
  const localesToEmit = IS_MULTILINGUAL ? ENABLED_LOCALES : [DEFAULT_LOCALE];
  return localesToEmit
    .filter((locale) => {
      const o = hiddenByLocale[locale]?.[normaliseSeoPath(path)];
      return !(o?.noindex || o?.sitemapInclude === false);
    })
    .map((locale) => {
      const seoDate = isoDate(hiddenByLocale[locale]?.[normaliseSeoPath(path)]?.updatedAt);
      const parts = [
        `<loc>${xmlEscape(IS_MULTILINGUAL ? localizedAbsoluteUrl(path, locale) : absoluteUrl(path))}</loc>`,
      ];
      for (const alt of alternates) {
        parts.push(
          `<xhtml:link rel="alternate" hreflang="${alt.hrefLang}" href="${xmlEscape(alt.href)}"/>`,
        );
      }
      const lastmod = opts.lastmod ?? seoDate;
      if (lastmod) parts.push(`<lastmod>${lastmod}</lastmod>`);
      if (opts.changefreq) parts.push(`<changefreq>${opts.changefreq}</changefreq>`);
      if (opts.priority) parts.push(`<priority>${opts.priority}</priority>`);
      return `<url>${parts.join("")}</url>`;
    })
    .join("\n");
}

/**
 * SEO Phase 2: one <url> per published language of a landing page, at that
 * language's own path, listing the page's published languages as alternates.
 */
function landingEntries(pagesByLocale: Array<[Locale, LandingPage[]]>): string[] {
  const out: string[] = [];
  for (const [locale, pages] of pagesByLocale) {
    for (const page of pages) {
      const o = hiddenByLocale[locale]?.[normaliseSeoPath(page.path)];
      if (o?.noindex || o?.sitemapInclude === false) continue;
      const loc = IS_MULTILINGUAL
        ? localizedAbsoluteUrl(page.path, locale)
        : absoluteUrl(page.path);
      const parts = [`<loc>${xmlEscape(loc)}</loc>`];
      if (IS_MULTILINGUAL) {
        for (const [alt, p] of Object.entries(page.alternates)) {
          if (!p || !ENABLED_LOCALES.includes(alt as Locale)) continue;
          parts.push(
            `<xhtml:link rel="alternate" hreflang="${alt}" href="${xmlEscape(localizedAbsoluteUrl(p, alt as Locale))}"/>`,
          );
        }
      }
      const lastmod = isoDate(page.updatedAt);
      if (lastmod) parts.push(`<lastmod>${lastmod}</lastmod>`);
      parts.push(
        `<changefreq>monthly</changefreq><priority>${page.pageType === "city" ? "0.8" : "0.7"}</priority>`,
      );
      out.push(`<url>${parts.join("")}</url>`);
    }
  }
  return out;
}

async function buildSitemap(): Promise<string> {
  const localesToEmit = IS_MULTILINGUAL ? ENABLED_LOCALES : [DEFAULT_LOCALE];
  const maps = await Promise.all(
    localesToEmit.map((l) =>
      fetchSeoFn({ data: l })
        .then((d) => d.pages)
        .catch(() => ({})),
    ),
  );
  hiddenByLocale = Object.fromEntries(localesToEmit.map((l, i) => [l, maps[i]]));
  const entries: string[] = STATIC_PATHS.map((s) => urlEntry(s.path, s));
  const seen = new Set<string>();
  // A city URL that now redirects to its landing page is not listed.
  const redirects = await getSeoRedirects().catch(() => null);
  const landing = await Promise.all(
    localesToEmit.map(
      async (l) =>
        [l, await fetchLandingListFn({ data: l }).catch(() => [])] as [Locale, LandingPage[]],
    ),
  );
  entries.push(...landingEntries(landing));
  try {
    const data = await fetchSitemapEntriesFn();
    for (const d of data.destinations) {
      const p = `/destinations/${d.slug}`;
      if (seen.has(p) || matchSeoRedirect(redirects, DEFAULT_LOCALE, p)) continue;
      seen.add(p);
      entries.push(urlEntry(p, { changefreq: "monthly", priority: "0.8" }));
    }
    for (const t of data.tours) {
      const p = `/tour/${t.slug}`;
      if (seen.has(p)) continue;
      seen.add(p);
      entries.push(
        urlEntry(p, { lastmod: isoDate(t.updatedAt), changefreq: "monthly", priority: "0.7" }),
      );
    }
    for (const post of data.posts) {
      const p = `/blog/${post.slug}`;
      if (seen.has(p)) continue;
      seen.add(p);
      entries.push(
        urlEntry(p, { lastmod: isoDate(post.updatedAt), changefreq: "yearly", priority: "0.5" }),
      );
    }
  } catch (error) {
    console.error("[sitemap] catalogue unavailable, emitting static entries only", error);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.filter(Boolean).join("\n")}\n</urlset>\n`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () =>
        new Response(await buildSitemap(), {
          status: 200,
          headers: {
            "content-type": "application/xml; charset=utf-8",
            // SEO Phase 5: a publish shows in the sitemap within minutes.
            "cache-control": "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
          },
        }),
    },
  },
});
