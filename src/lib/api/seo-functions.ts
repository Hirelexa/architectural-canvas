/**
 * SEO Management Phase 1 — Admin → SEO metadata of the Tours site
 * (`GET /public/seo/pages?site=tours&locale=…`, published rows only), cached
 * 5 minutes per locale on the server. A failing / missing endpoint means no
 * overrides (the pages keep their built-in metadata).
 */
import { createServerFn } from "@tanstack/react-start";
import { WE_TRAVEL_API_BASE_URL } from "./endpoints";
import { parseSeoPages, type SeoOverrideMap, type SeoPagePayload } from "@/lib/seoOverrides";
import { registerSeoCache } from "@/lib/seoCache";

const TTL_MS = 5 * 60 * 1000;
const cache = new Map<string, { at: number; value: SeoData }>();
registerSeoCache(() => cache.clear()); // SEO Phase 5: dropped after a publish

export type SeoData = { pages: SeoOverrideMap; robotsExtra: string };

async function loadSeo(locale: string): Promise<SeoData> {
  const hit = cache.get(locale);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
  try {
    const res = await fetch(
      `${WE_TRAVEL_API_BASE_URL}/seo/pages?site=tours&locale=${encodeURIComponent(locale)}`,
      { headers: { Accept: "application/json" } },
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = (await res.json()) as {
      pages?: Record<string, SeoPagePayload>;
      robots?: { extra?: string | null } | null;
    };
    const value: SeoData = {
      pages: parseSeoPages(body.pages),
      robotsExtra: (body.robots?.extra ?? "").toString(),
    };
    cache.set(locale, { at: Date.now(), value });
    return value;
  } catch {
    return hit?.value ?? { pages: {}, robotsExtra: "" };
  }
}

export const fetchSeoFn = createServerFn({ method: "GET" })
  .validator((locale: string) => (locale || "en").toLowerCase())
  .handler(async ({ data }) => loadSeo(data));
