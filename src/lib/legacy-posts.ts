/**
 * Dynamic 301 for old WordPress post URLs (client feedback 23/11 §5.2).
 *
 * The old site published posts at `/{slug}/`; the new site at `/blog/{slug}`.
 * The static matrix (redirects.generated.ts) covers the URLs known at audit
 * time; this lookup covers every other post — including posts added later —
 * by checking the slug against the live blog list. Server-only, cached.
 */
import { WE_TRAVEL_ADMIN_API_BASE_URL } from "./api/endpoints";

const TTL_MS = 10 * 60 * 1000;
let cache: { at: number; slugs: Map<string, string> } | null = null;
let inflight: Promise<Map<string, string>> | null = null;

function key(slug: string): string {
  try {
    return decodeURIComponent(slug).toLowerCase();
  } catch {
    return slug.toLowerCase();
  }
}

async function loadSlugs(): Promise<Map<string, string>> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.slugs;
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const res = await fetch(`${WE_TRAVEL_ADMIN_API_BASE_URL}/cms/posts?limit=1000`, {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) throw new Error(String(res.status));
      const raw = (await res.json()) as unknown;
      const arr = (
        Array.isArray(raw) ? raw : ((raw as { data?: unknown[] })?.data ?? [])
      ) as Array<{
        slug?: string;
        is_published?: boolean;
      }>;
      const slugs = new Map<string, string>();
      for (const p of arr) if (p?.slug && p.is_published !== false) slugs.set(key(p.slug), p.slug);
      cache = { at: Date.now(), slugs };
      return slugs;
    } catch {
      return cache?.slugs ?? new Map<string, string>();
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

/** `/blog/<slug>` when `pathname` is an old `/{post-slug}/` URL, else null. */
export async function legacyPostRedirect(pathname: string): Promise<string | null> {
  const m = pathname.match(/^\/([^/]+)\/?$/);
  if (!m) return null;
  const slug = (await loadSlugs()).get(key(m[1]));
  return slug ? `/blog/${encodeURIComponent(decodeURIComponent(slug))}` : null;
}
