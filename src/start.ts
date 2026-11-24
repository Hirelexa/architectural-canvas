import { createStart, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { resolveLegacyRedirect } from "./lib/redirects";
import { legacyPostRedirect } from "./lib/legacy-posts";
import { IS_INDEXABLE } from "./lib/site";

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
 * in the document head; this adds the HTTP-level equivalent for every response.
 */
const robotsHeaderMiddleware = createMiddleware({ type: "request" }).server(async ({ next }) => {
  const result = await next();
  if (!IS_INDEXABLE) {
    const response = (result as { response?: { headers?: Headers } }).response;
    if (response?.headers && typeof response.headers.set === "function") {
      response.headers.set("X-Robots-Tag", "noindex, nofollow");
    }
  }
  return result;
});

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
