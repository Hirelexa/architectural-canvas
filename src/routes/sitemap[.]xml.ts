import { createFileRoute } from "@tanstack/react-router";
import { getDestinations, getTours } from "@/lib/api/client";
import { SITE_URL } from "@/lib/site";

// Every page that should be discoverable without executing client-side JS.
// Tour and destination detail URLs are appended dynamically below.
const STATIC_PATHS = [
  "/",
  "/about",
  "/contact",
  "/tours",
  "/tours-display",
  "/destinations",
  "/events",
  "/blog",
  "/architecture-trips",
  "/reviews",
  "/tailor-made-tours",
  "/tour-packages",
  "/architecture-workshops",
  "/architecture-talks",
];

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function urlEntry(loc: string): string {
  return `  <url>\n    <loc>${xmlEscape(loc)}</loc>\n  </url>`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls = STATIC_PATHS.map((path) => `${SITE_URL}${path}`);

        // Tour and destination catalogues are database-backed and change
        // independently of deploys, so they're listed dynamically rather than
        // hardcoded. Either fetch failing shouldn't take down the whole sitemap.
        const [toursResult, destinationsResult] = await Promise.allSettled([
          getTours({ limit: 500 }),
          getDestinations({ limit: 500, destination_type: "tours" }),
        ]);

        if (toursResult.status === "fulfilled") {
          for (const tour of toursResult.value.data) {
            if (tour.slug) urls.push(`${SITE_URL}/tour/${encodeURIComponent(tour.slug)}`);
          }
        } else {
          console.error("sitemap.xml: failed to load tours", toursResult.reason);
        }

        if (destinationsResult.status === "fulfilled") {
          for (const destination of destinationsResult.value.data) {
            if (destination.slug) {
              urls.push(`${SITE_URL}/destinations/${encodeURIComponent(destination.slug)}`);
            }
          }
        } else {
          console.error("sitemap.xml: failed to load destinations", destinationsResult.reason);
        }

        const body =
          `<?xml version="1.0" encoding="UTF-8"?>\n` +
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
          `${urls.map(urlEntry).join("\n")}\n` +
          `</urlset>\n`;

        return new Response(body, {
          headers: { "content-type": "application/xml; charset=utf-8" },
        });
      },
    },
  },
});
