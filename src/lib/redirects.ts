/**
 * Server-side 301 resolution (SEO-06). Used by the request middleware in
 * src/start.ts and by the blog pipeline to rewrite legacy links.
 *
 * Sources: LEGACY_REDIRECTS (generated from the old-site inventory, see
 * audit/MIGRATION-MATRIX.csv) plus generic rules:
 *   - trailing slashes are removed (old WordPress URLs all end with "/")
 *   - exact matches win; query strings are preserved unless the target has its own
 */
import { LEGACY_REDIRECTS } from "./redirects.generated";
import { cityHubRedirect } from "./city-hub-redirects";
import { DEFAULT_LOCALE, ENABLED_LOCALES, localizePath } from "./locale";
import { PASSPORT_CLUB_URL, isPassportPath } from "./passport";

function decodeKey(value: string): string {
  try {
    return decodeURI(value).toLowerCase();
  } catch {
    return value.toLowerCase();
  }
}

// Keys are stored decoded + lower-cased so percent-encoded legacy URLs
// (e.g. "%e2%80%91" non-breaking hyphens in old post slugs) match the
// normalised incoming path.
const EXACT = new Map<string, string>(
  Object.entries(LEGACY_REDIRECTS).map(([from, to]) => [decodeKey(from), to]),
);

export function normalizePathname(pathname: string): string {
  let path = pathname || "/";
  try {
    path = decodeURI(path);
  } catch {
    /* keep raw */
  }
  if (path.length > 1) path = path.replace(/\/+$/, "");
  return path || "/";
}

const ASSET_LIKE = /\.[a-z0-9]{2,5}$/i;

/**
 * The new-site target of an old URL that has a real mapping — a city hub page
 * (city-hub-redirects.ts) or an entry of the 301 matrix (redirects.generated.ts,
 * which includes the old /tour/… pages). `null` = the path is itself a live
 * route (never redirect onto itself), `undefined` = no mapping known.
 */
export function resolveMappedLegacyUrl(pathname: string, search = ""): string | null | undefined {
  const normalized = normalizePathname(pathname);
  // Old city HUB pages of every language → the new city page in that language.
  const hub = cityHubRedirect(normalized);
  if (hub) {
    // A language that is not published yet falls back to the default language page.
    const locale = ENABLED_LOCALES.includes(hub.locale) ? hub.locale : DEFAULT_LOCALE;
    return `${localizePath(hub.path, locale)}${search}`;
  }
  const target = EXACT.get(normalized.toLowerCase());
  if (target) {
    // Never redirect a path onto itself (even with a different query string) —
    // that would loop a live route such as /blog.
    const targetPath = target.split("?")[0];
    if (decodeURIComponentSafe(targetPath) === normalized) return null;
    const encoded = encodeTarget(target);
    return target.includes("?") || !search ? encoded : `${encoded}${search}`;
  }
  return undefined;
}

/** Percent-encodes a site-relative target (slugs may contain accented characters). */
function encodeTarget(target: string): string {
  const [path, query] = target.split("?");
  const encodedPath = encodeURI(decodeURIComponentSafe(path));
  return query ? `${encodedPath}?${query}` : encodedPath;
}

function decodeURIComponentSafe(value: string): string {
  try {
    return decodeURI(value);
  } catch {
    return value;
  }
}

/**
 * Returns the absolute-path target for a 301, or null when the URL should be
 * served as-is.
 */
export function resolveLegacyRedirect(pathname: string, search = ""): string | null {
  // Client 02/12 §1.3: no passport page / form — the Passport is a benefit of
  // the Architecture Trips Club; /passport… opens its membership form.
  if (isPassportPath(pathname)) return PASSPORT_CLUB_URL;
  const mapped = resolveMappedLegacyUrl(pathname, search);
  if (mapped !== undefined) return mapped;
  // Trailing-slash normalisation only (compared on the raw path so percent-encoded
  // characters never trigger a redirect to themselves).
  const withoutSlash = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (withoutSlash !== pathname && !pathname.startsWith("/_") && !ASSET_LIKE.test(withoutSlash)) {
    return `${withoutSlash || "/"}${search}`;
  }
  return null;
}
