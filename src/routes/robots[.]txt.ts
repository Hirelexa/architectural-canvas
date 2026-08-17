import { createFileRoute } from "@tanstack/react-router";
import { IS_PRODUCTION_HOST_CONFIGURED, SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const requestHost = new URL(request.url).host;
        const productionHost = new URL(SITE_URL).host;
        const isProductionRequest = IS_PRODUCTION_HOST_CONFIGURED && requestHost === productionHost;

        const body = isProductionRequest
          ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
          : `User-agent: *\nDisallow: /\n`;

        return new Response(body, {
          headers: { "content-type": "text/plain; charset=utf-8" },
        });
      },
    },
  },
});
