/**
 * SEO Management Phase 2 — Tours landing pages from the backend
 * (`GET /public/seo/landing?site=tours&locale=&path=` and `/landing/list`),
 * published pages × published languages only. Cached 60 seconds per key on
 * the server; a failing API means "no landing page" (the routes answer 404 /
 * keep the city page).
 */
import { createServerFn } from "@tanstack/react-start";
import { WE_TRAVEL_API_BASE_URL } from "./endpoints";
import { registerSeoCache } from "@/lib/seoCache";
import {
  parseLandingLookup,
  parseLandingPage,
  type LandingLookup,
  type LandingPage,
} from "@/lib/landing";

const TTL_MS = 60_000;
const cache = new Map<string, { at: number; value: unknown }>();
registerSeoCache(() => cache.clear()); // SEO Phase 5: dropped after a publish

async function cached<T>(key: string, load: () => Promise<T>, fallback: T): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value as T;
  try {
    const value = await load();
    cache.set(key, { at: Date.now(), value });
    return value;
  } catch {
    return (hit?.value as T | undefined) ?? fallback;
  }
}

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export const fetchLandingFn = createServerFn({ method: "GET" })
  .validator((input: { path: string; locale: string }) => ({
    path: String(input?.path || "/").toLowerCase(),
    locale: String(input?.locale || "en").toLowerCase(),
  }))
  .handler(async ({ data }): Promise<LandingLookup> =>
    cached(
      `page:${data.locale}:${data.path}`,
      async () =>
        parseLandingLookup(
          await getJson(
            `${WE_TRAVEL_API_BASE_URL}/seo/landing?site=tours&locale=${encodeURIComponent(data.locale)}&path=${encodeURIComponent(data.path)}`,
          ),
        ),
      { page: null, redirect: null },
    ),
  );

export const fetchLandingListFn = createServerFn({ method: "GET" })
  .validator((locale: string) => String(locale || "en").toLowerCase())
  .handler(async ({ data }): Promise<LandingPage[]> =>
    cached(
      `list:${data}`,
      async () => {
        const body = (await getJson(
          `${WE_TRAVEL_API_BASE_URL}/seo/landing/list?site=tours&locale=${encodeURIComponent(data)}`,
        )) as { items?: unknown[] } | null;
        return (body?.items ?? [])
          .map(parseLandingPage)
          .filter((p): p is LandingPage => p !== null);
      },
      [],
    ),
  );

/** SEO Phase 5: a draft through a signed, expiring preview link (noindex, never cached). */
export const fetchLandingPreviewFn = createServerFn({ method: "GET" })
  .validator((token: string) => String(token || ""))
  .handler(async ({ data }): Promise<LandingPage | null> => {
    try {
      const raw = await getJson(
        `${WE_TRAVEL_API_BASE_URL}/seo/landing/preview?token=${encodeURIComponent(data)}`,
      );
      return parseLandingPage(raw);
    } catch {
      return null;
    }
  });
