/**
 * Blog content pipeline (SEO-26): maps rows of we_travel.blog_posts (the full
 * WordPress export — 371 posts with raw Avada/Fusion markup) into safe cards and
 * article bodies.
 */
import { convertFusionShortcodes } from "../content/shortcodes";
import { excerpt, htmlToText, sanitizeHtml } from "../content/html-sanitize";
import { normalizePathname, resolveMappedLegacyUrl } from "../redirects";
import { originalImageUrl } from "../images";
import { passportClubTarget } from "../passport";

export interface BlogPostRaw {
  id: string;
  wp_post_id?: number | null;
  title: string;
  slug: string;
  body: string | null;
  excerpt?: string | null;
  cover_image?: string | null;
  categories?: string | null;
  tags?: string | null;
  /** Tours city tags (comma-separated destination slugs) — client feedback 23/11 §5.3. */
  cities?: string | null;
  author_name?: string | null;
  author_id?: string | null;
  is_published?: boolean | null;
  published_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface BlogPostCard {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  publishedAt: string | null;
  updatedAt: string | null;
  author: string | null;
  categories: string[];
  tags: string[];
  /** Destination slugs of the Tours cities the post is tagged with (Admin Portal). */
  cities: string[];
  /** Path on the old WordPress site, kept for the 301 matrix / canonical history. */
  legacyPath: string;
}

export interface BlogPostFull extends BlogPostCard {
  html: string;
  wordCount: number;
  conversionNotes: string[];
}

export function splitTerms(value: string | null | undefined): string[] {
  return String(value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** WordPress stored some titles in ALL CAPS; keep the words but normalise shouting. */
export function normaliseTitle(title: string): string {
  const clean = title.replace(/\s+/g, " ").trim();
  const letters = clean.replace(/[^A-Za-zÀ-ÿ]/g, "");
  if (letters.length > 8 && letters === letters.toUpperCase()) {
    return clean
      .toLowerCase()
      .replace(/(^|[\s(“"'-])([a-zà-ÿ])/g, (m, pre: string, ch: string) => pre + ch.toUpperCase());
  }
  return clean;
}

const LEGACY_HOSTS = /^(https?:)?\/\/(www\.)?artchitectours\.com(\/|$)/i;

/**
 * Rewrites links inside migrated bodies to the new site — only where the new URL
 * is known (client feedback 5.2): an old post `/{slug}/` whose slug is in the
 * posts list → `/blog/{slug}`; a city hub or an entry of the 301 matrix
 * (redirects.generated.ts, incl. the old /tour/… pages) → its target; the home
 * page → `/`. Any other old link keeps its original absolute URL instead of
 * becoming a bare path that may 404 here.
 */
export function rewriteLegacyUrl(
  url: string,
  attr: "href" | "src",
  /** Lower-cased, decoded post slugs: old `/{slug}/` links become `/blog/{slug}` (§5.2). */
  postSlugs?: Set<string>,
): string {
  if (attr !== "href") {
    // Images: https + the original upload instead of a WordPress resized copy (§2.2).
    return originalImageUrl(
      url.replace(/^http:\/\/(www\.)?artchitectours\.com\//i, "https://www.artchitectours.com/"),
    );
  }
  // Client 02/12 §1.3: the old WordPress passport page (another form, on
  // artchitectourstravel.com) is gone — the Passport comes with the Club
  // membership, so such links open the Club membership form.
  const club = passportClubTarget(url);
  if (club) return club;
  if (!LEGACY_HOSTS.test(url)) return url;
  try {
    const parsed = new URL(url.startsWith("//") ? `https:${url}` : url);
    if (parsed.pathname.startsWith("/wp-content/"))
      return parsed.toString().replace(/^http:/, "https:");
    const target = resolveMappedLegacyUrl(parsed.pathname, parsed.search);
    if (target) return target;
    // null: the old path is itself a live route of the new site.
    if (target === null) return `${parsed.pathname.replace(/\/+$/, "") || "/"}${parsed.search}`;
    const single = parsed.pathname.match(/^\/([^/]+)\/?$/);
    if (single && postSlugs) {
      let slug = single[1];
      try {
        slug = decodeURIComponent(slug);
      } catch {
        /* keep raw */
      }
      if (postSlugs.has(slug.toLowerCase())) return `/blog/${encodeURIComponent(slug)}`;
    }
    if (normalizePathname(parsed.pathname) === "/" && !parsed.search) return "/";
    return url;
  } catch {
    return url;
  }
}

export function toBlogCard(raw: BlogPostRaw): BlogPostCard {
  const converted = convertFusionShortcodes(raw.body ?? "");
  const text = raw.excerpt?.trim()
    ? htmlToText(raw.excerpt)
    : htmlToText(sanitizeHtml(converted.html));
  return {
    id: raw.id,
    slug: raw.slug,
    title: normaliseTitle(raw.title),
    excerpt: excerpt(text, 220),
    coverImage: raw.cover_image ? rewriteLegacyUrl(raw.cover_image, "src") : null,
    publishedAt: raw.published_at ?? null,
    updatedAt: raw.updated_at ?? null,
    author: raw.author_name ?? null,
    categories: splitTerms(raw.categories),
    tags: splitTerms(raw.tags),
    cities: splitTerms(raw.cities),
    legacyPath: `/${raw.slug}/`,
  };
}

export function toBlogPostFull(raw: BlogPostRaw, postSlugs?: Set<string>): BlogPostFull {
  const card = toBlogCard(raw);
  const converted = convertFusionShortcodes(raw.body ?? "");
  let html = sanitizeHtml(converted.html, {
    rewriteUrl: (url, attr) => rewriteLegacyUrl(url, attr, postSlugs),
  });
  // Drop a leading heading that merely repeats the title (the page renders its own H1).
  html = html.replace(/^\s*<h[2-6]>([\s\S]*?)<\/h[2-6]>/i, (whole, heading: string) =>
    htmlToText(heading).toLowerCase() === card.title.toLowerCase() ? "" : whole,
  );
  const text = htmlToText(html);
  return {
    ...card,
    html,
    wordCount: text ? text.split(/\s+/).length : 0,
    conversionNotes: converted.notes,
  };
}

export function sortByDateDesc<T extends { publishedAt: string | null }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const ta = a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const tb = b.publishedAt ? Date.parse(b.publishedAt) : 0;
    return tb - ta;
  });
}

/** Category/tag terms that correspond to a catalogue destination (for contextual links, SEO-16). */
export function matchDestinationTerms<T extends { name: string }>(
  post: Pick<BlogPostCard, "categories" | "tags">,
  destinations: T[],
): T[] {
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const terms = new Set([...post.categories, ...post.tags].map(norm));
  const seen = new Set<string>();
  const out: T[] = [];
  for (const d of destinations) {
    const key = norm(d.name);
    if (terms.has(key) && !seen.has(key)) {
      seen.add(key);
      out.push(d);
    }
  }
  return out;
}
