/**
 * Client feedback 02/12 §1.3 — the Artchitectours Passport is a benefit of the
 * Architecture Trips Club (Trips website): there is no separate passport page or
 * registration form any more. Old links to the WordPress passport page
 * (artchitectourstravel.com/passport-artchitectours/, a Caldera form — still in
 * migrated blog posts) and any /passport… path open the Club membership form.
 */
import { TRIPS_SITE_URL } from "./site";

/** The Club membership application form on the Trips website. */
export const PASSPORT_CLUB_URL = `${TRIPS_SITE_URL}/club#join`;

const PASSPORT_PATH =
  /^\/(?:(?:en|es|fr|pt|ca)\/)?(?:passport|pasaporte|passeport|passaporte|passaport)(?:-[a-z0-9-]*)?\/?$/i;
const PASSPORT_HOSTS =
  /^(?:www\.)?(?:artchitectourstravel\.com|artchitectours\.(?:com|es|fr|cat|com\.br))$/i;

/** True for a site path of an old / guessable passport registration page. */
export function isPassportPath(pathname: string): boolean {
  let path = pathname || "/";
  try {
    path = decodeURI(path);
  } catch {
    /* keep raw */
  }
  return PASSPORT_PATH.test(path);
}

/**
 * The Club form URL when `url` is a link to a passport registration page on the
 * old Artchitectours domains (or a site-relative /passport… path), else null.
 */
export function passportClubTarget(url: string): string | null {
  const value = (url ?? "").trim();
  if (!value || !/pass(?:port|eport|aporte|aport)|pasaporte/i.test(value)) return null;
  if (value.startsWith("/") && !value.startsWith("//")) {
    return isPassportPath(value.split(/[?#]/)[0]) ? PASSPORT_CLUB_URL : null;
  }
  try {
    const parsed = new URL(value.startsWith("//") ? `https:${value}` : value);
    if (!/^https?:$/.test(parsed.protocol) || !PASSPORT_HOSTS.test(parsed.hostname)) return null;
    return isPassportPath(parsed.pathname) ? PASSPORT_CLUB_URL : null;
  } catch {
    return null;
  }
}
