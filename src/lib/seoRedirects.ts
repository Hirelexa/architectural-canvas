/**
 * SEO Management Phase 2 — Admin → SEO → URL Redirects of the Tours site
 * (`GET /public/seo/redirects?site=tours`, backend table seo_redirects).
 *
 * Paths are stored without the language prefix and a rule has a language
 * (`locale`, null = every language). The request middleware (src/start.ts)
 * strips the prefix (/es/…) or reads the language domain, applies the rules
 * of that language first, then the all-language ones, and keeps the visitor
 * in their language (/es/old → /es/new). Chains are collapsed and loops
 * refused by the backend. Fetched server-side, cached 5 minutes; a failing
 * API means "no admin redirects" (the static migration matrix still applies).
 */
import { WE_TRAVEL_API_BASE_URL } from "./api/endpoints";
import { registerSeoCache } from "./seoCache";

export type SeoRedirectRule = {
  source: string;
  target: string;
  code: number;
  locale: string | null;
};
type Rule = { target: string; code: 301 | 302 };
/** locale ("" = every language) → path → rule. */
export type SeoRedirectTable = ReadonlyMap<string, ReadonlyMap<string, Rule>>;

const TTL_MS = 5 * 60_000;
const FAILURE_TTL_MS = 60_000;
const FETCH_TIMEOUT_MS = 2_500;

/** Lookup key: decoded, lower case, single slashes, no trailing slash, no query. */
export function normaliseRedirectPath(path: string | null | undefined): string {
  let p = (path || "").trim();
  const abs = p.match(/^https?:\/\/[^/]+(\/[^?#]*)?/i);
  if (abs) p = abs[1] || "/";
  p = p.split(/[?#]/)[0];
  try {
    p = decodeURIComponent(p);
  } catch {
    /* keep raw */
  }
  p = p.toLowerCase().replace(/\/{2,}/g, "/");
  if (!p.startsWith("/")) p = `/${p}`;
  return p.length > 1 ? p.replace(/\/+$/, "") || "/" : p;
}

export function buildRedirectTable(
  rules: ReadonlyArray<Partial<SeoRedirectRule>> | null | undefined,
): SeoRedirectTable {
  const table = new Map<string, Map<string, Rule>>();
  for (const rule of rules ?? []) {
    const source = (rule?.source ?? "").trim();
    const target = (rule?.target ?? "").trim();
    if (!source.startsWith("/") || !(target.startsWith("/") || /^https?:\/\//i.test(target)))
      continue;
    const key = normaliseRedirectPath(source);
    if (key === "/" || key === normaliseRedirectPath(target)) continue;
    const loc = (rule.locale ?? "").toLowerCase();
    if (!table.has(loc)) table.set(loc, new Map());
    table.get(loc)!.set(key, { target, code: rule.code === 302 ? 302 : 301 });
  }
  return table;
}

/**
 * Redirect for `path` (WITHOUT the language prefix) in `locale`:
 * {target (site path without prefix, or absolute URL), status} or null.
 */
export function matchSeoRedirect(
  table: SeoRedirectTable | null,
  locale: string,
  path: string,
): { target: string; status: 301 | 302 } | null {
  if (!table || table.size === 0) return null;
  const key = normaliseRedirectPath(path);
  const hit = table.get(locale)?.get(key) ?? table.get("")?.get(key);
  return hit ? { target: hit.target, status: hit.code } : null;
}

let cache: { table: SeoRedirectTable | null; expires: number } | null = null;
let inflight: Promise<SeoRedirectTable | null> | null = null;

async function fetchTable(): Promise<SeoRedirectTable | null> {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : undefined;
  const timer = controller ? setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS) : undefined;
  try {
    const res = await fetch(`${WE_TRAVEL_API_BASE_URL}/seo/redirects?site=tours`, {
      headers: { Accept: "application/json" },
      signal: controller?.signal,
    });
    if (!res.ok) throw new Error(`seo/redirects: HTTP ${res.status}`);
    const body = (await res.json()) as { items?: SeoRedirectRule[] };
    const table = buildRedirectTable(body.items);
    cache = { table, expires: Date.now() + TTL_MS };
    return table;
  } catch {
    const table = cache?.table ?? null;
    cache = { table, expires: Date.now() + FAILURE_TTL_MS };
    return table;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** The redirect table (memory cache, never throws); null when unavailable. */
export async function getSeoRedirects(): Promise<SeoRedirectTable | null> {
  if (cache && cache.expires > Date.now()) return cache.table;
  if (!inflight) {
    inflight = fetchTable().finally(() => {
      inflight = null;
    });
  }
  return cache ? cache.table : inflight;
}

/** Test hook. */
export function resetSeoRedirectCache(): void {
  cache = null;
  inflight = null;
}
registerSeoCache(resetSeoRedirectCache);
