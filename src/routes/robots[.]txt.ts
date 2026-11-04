import { createFileRoute } from "@tanstack/react-router";
import { IS_INDEXABLE, SITE_URL } from "@/lib/site";

/**
 * SEO-09 / SEO-05. The file is generated per environment:
 *  - production (VITE_SEO_INDEXABLE=true): allow crawling, point to the sitemap
 *  - any other deployment: disallow everything AND the pages carry noindex
 *    (a Disallow alone would not keep already-discovered URLs out of the index)
 */
function robotsBody(): string {
  if (!IS_INDEXABLE) {
    return ["# Review environment — not for indexing", "User-agent: *", "Disallow: /", ""].join(
      "\n",
    );
  }
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /login",
    "Disallow: /register",
    "Disallow: /pay/",
    "Disallow: /_serverFn/",
    "Disallow: /*?city=",
    "",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
  ].join("\n");
}

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(robotsBody(), {
          status: 200,
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        }),
    },
  },
});
