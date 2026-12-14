import { createStart, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { resolveLegacyRedirect } from "./lib/redirects";
import { legacyPostRedirect } from "./lib/legacy-posts";
import { isIndexableHost } from "./lib/site";
import { localizePath, resolveLocale, stripLocalePrefix } from "./lib/locale";
import { getSeoRedirects, matchSeoRedirect } from "./lib/seoRedirects";
import { ensureFreshSeo } from "./lib/seoCache";

/** Admin → SEO → URL Redirects (SEO Phase 2), in the visitor's language. */
async function adminRedirect(request: Request): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/_") || /\.[a-z0-9]{2,5}$/i.test(url.pathname)) return null;
  const table = await getSeoRedirects();
  if (!table) return null;
  const host = request.headers.get("x-forwarded-host") || url.host;
  const resolved = resolveLocale(url.pathname, host);
  const path = resolved.strategy === "prefix" ? stripLocalePrefix(url.pathname) : url.pathname;
  const hit = matchSeoRedirect(table, resolved.locale, path);
  if (!hit) return null;
  const target = /^https?:\/\//i.test(hit.target)
    ? hit.target
    : localizePath(hit.target, resolved.locale);
  const location = url.search && !target.includes("?") ? `${target}${url.search}` : target;
  return new Response(null, {
    status: hit.status,
    headers: {
      Location: location,
      "Cache-Control": hit.status === 301 ? "public, max-age=300" : "no-store",
      "X-Redirect-Reason": "seo-redirect",
    },
  });
}

/**
 * SEO-06: permanent server-side redirects from the legacy WordPress URL
 * inventory (and trailing-slash normalisation) — executed before routing, so
 * crawlers receive a real 301 instead of a JavaScript redirect.
 */
const legacyRedirectMiddleware = createMiddleware({ type: "request" }).server(
  async ({ next, request }) => {
    if (request.method === "GET" || request.method === "HEAD") {
      const url = new URL(request.url);
      // SEO Phase 5: drop cached SEO data when the admin published something.
      await ensureFreshSeo();
      // SEO Phase 2: the team's redirects win over the static migration matrix.
      const admin = await adminRedirect(request).catch(() => null);
      if (admin) return admin;
      const target = resolveLegacyRedirect(url.pathname, url.search);
      if (target) {
        return new Response(null, {
          status: 301,
          headers: {
            Location: target,
            "Cache-Control": "public, max-age=86400",
            "X-Redirect-Reason": "legacy-url-migration",
          },
        });
      }
    }
    const result = await next();
    // §5.2: an old post URL (/{slug}/) not in the static matrix → /blog/{slug}.
    if (request.method === "GET" || request.method === "HEAD") {
      const status = (result as { response?: { status?: number } }).response?.status;
      if (status === 404) {
        const url = new URL(request.url);
        const target = await legacyPostRedirect(url.pathname).catch(() => null);
        if (target) {
          return new Response(null, {
            status: 301,
            headers: {
              Location: `${target}${url.search}`,
              "Cache-Control": "public, max-age=86400",
              "X-Redirect-Reason": "legacy-post-url",
            },
          });
        }
      }
    }
    return result;
  },
);

/**
 * SEO-05: review/preview builds must not be indexed. The meta robots tag is set
 * in the document head; this adds the HTTP-level equivalent for every response
 * — also on the production build reached through another host (the
 * *.vercel.app alias), SEO Phase 1.
 *
 * SEO Phase 1 caching: public HTML pages are cached by the CDN for
 * VITE_CDN_CACHE_SECONDS (default 60; 0 = off) and served stale while
 * refreshing for 10 minutes. Private pages (login, payment) are never cached.
 */
const CDN_CACHE_SECONDS = (() => {
  const raw = Number(import.meta.env.VITE_CDN_CACHE_SECONDS ?? 60);
  return Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 60;
})();
const PRIVATE_PATH = /^\/(?:[a-z]{2}\/)?(login|register|pay\/|_serverFn\/)/;

export function cacheControlFor(pathname: string, search: string): string | null {
  if (PRIVATE_PATH.test(pathname) || /[?&]preview=/.test(search)) return "private, no-store";
  if (!CDN_CACHE_SECONDS) return null;
  return `public, max-age=0, s-maxage=${CDN_CACHE_SECONDS}, stale-while-revalidate=600`;
}

const robotsHeaderMiddleware = createMiddleware({ type: "request" }).server(
  async ({ next, request }) => {
    const result = await next();
    const response = (result as { response?: { headers?: Headers; status?: number } }).response;
    if (response?.headers && typeof response.headers.set === "function") {
      const url = new URL(request.url);
      const host = request.headers.get("x-forwarded-host") || url.host;
      if (!isIndexableHost(host)) response.headers.set("X-Robots-Tag", "noindex, nofollow");
      const isHtml = (response.headers.get("content-type") || "").includes("text/html");
      if (request.method === "GET" && isHtml && (response.status ?? 200) === 200) {
        const cache = cacheControlFor(url.pathname, url.search);
        if (cache) response.headers.set("Cache-Control", cache);
      }
    }
    return result;
  },
);

const errorMiddleware = createMiddleware({ type: "request" }).server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

export const startInstance = createStart(() => ({
  requestMiddleware: [legacyRedirectMiddleware, robotsHeaderMiddleware, errorMiddleware],
}));
