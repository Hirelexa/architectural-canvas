import { createFileRoute } from "@tanstack/react-router";
import { isIndexableHost, SITE_URL } from "@/lib/site";
import { DEFAULT_LOCALE, getCurrentLocale } from "@/lib/locale";
import { fetchSeoFn } from "@/lib/api/seo-functions";

/**
 * SEO-09 / SEO-05. The file is generated per environment:
 *  - production (VITE_SEO_INDEXABLE=true, requested on a production host):
 *    allow crawling, the admin's extra rules (Admin → SEO → Robots), sitemap
 *  - any other deployment or host (previews, the *.vercel.app alias):
 *    disallow everything AND the pages carry noindex (a Disallow alone would
 *    not keep already-discovered URLs out of the index)
 */
export function robotsBody(indexable: boolean, extra = "", siteUrl = SITE_URL): string {
  if (!indexable) {
    return ["# Review environment — not for indexing", "User-agent: *", "Disallow: /", ""].join(
      "\n",
    );
  }
  const rules = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /login",
    "Disallow: /register",
    "Disallow: /pay/",
    "Disallow: /_serverFn/",
    "Disallow: /*?city=",
    "",
  ];
  const custom = extra
    .split(/\r?\n/)
    .filter((line) => !/^\s*sitemap\s*:/i.test(line))
    .join("\n")
    .trim();
  if (custom) {
    // Rules without their own "User-agent:" line belong to the default group.
    const firstRule = custom.split("\n").find((l) => l.trim() && !l.trim().startsWith("#")) ?? "";
    if (/^\s*user-agent\s*:/i.test(firstRule)) rules.push("# Admin → SEO → Robots", custom, "");
    else rules.splice(rules.length - 1, 0, "# Admin → SEO → Robots", custom);
  }
  rules.push(`Sitemap: ${siteUrl}/sitemap.xml`, "");
  return rules.join("\n");
}

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const indexable = isIndexableHost(request.headers.get("x-forwarded-host") || url.host);
        const locale = getCurrentLocale().locale ?? DEFAULT_LOCALE;
        const extra = indexable
          ? await fetchSeoFn({ data: locale })
              .then((d) => d.robotsExtra)
              .catch(() => "")
          : "";
        // With per-language domains the sitemap is on the requested host.
        const siteUrl = indexable ? `${url.protocol}//${url.host}` : SITE_URL;
        return new Response(robotsBody(indexable, extra, siteUrl), {
          status: 200,
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
