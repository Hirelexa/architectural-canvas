import { createStart, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { resolveLegacyRedirect } from "./lib/redirects";
import { legacyPostRedirect } from "./lib/legacy-posts";
import { isIndexableHost } from "./lib/site";

/**
 * SEO-06: permanent server-side redirects from the legacy WordPress URL
 * inventory (and trailing-slash normalisation) — executed before routing, so
 * crawlers receive a real 301 instead of a JavaScript redirect.
 */
const legacyRedirectMiddleware = createMiddleware({ type: "request" }).server(
  async ({ next, request }) => {
    if (request.method === "GET" || request.method === "HEAD") {
      const url = new URL(request.url);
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
