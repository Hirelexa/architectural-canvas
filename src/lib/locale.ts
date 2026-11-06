/**
 * URL-driven locale resolution (SEO-08).
 *
 * The previous implementation switched language from localStorage only, so a
 * Spanish visitor and Googlebot saw the same English URL with English
 * metadata. This module makes the language a property of the URL:
 *
 *   - path-prefix strategy:   /es/destinations, /fr/destinations …  (default locale at the root)
 *   - domain strategy:        www.artchitectours.es → es              (VITE_LOCALE_DOMAINS)
 *
 * Which locales are *published* is configuration (VITE_LOCALES). With the
 * default "en" nothing changes for visitors; enabling "en,es" turns on the /es
 * prefix, reciprocal hreflang, localized sitemap entries and <html lang>.
 * (The business decision between prefixes and the existing language domains is
 * still pending — both are supported by configuration; see audit docs.)
 *
 * Isomorphic: no server-only imports. On the server the current request's
 * locale is published by src/server.ts through an AsyncLocalStorage store.
 */
import type { Language } from "./i18n";

export const ALL_LOCALES = ["en", "es", "fr", "pt", "ca"] as const;
export type Locale = (typeof ALL_LOCALES)[number];

export const LOCALE_TO_LANGUAGE: Record<Locale, Language> = {
  en: "ENG",
  es: "ESP",
  fr: "FRA",
  pt: "PORT",
  ca: "CAT",
};

export const LANGUAGE_TO_LOCALE: Record<Language, Locale> = {
  ENG: "en",
  ESP: "es",
  FRA: "fr",
  PORT: "pt",
  CAT: "ca",
};

function readEnv(name: string): string | undefined {
  const value = (import.meta.env as Record<string, string | undefined>)[name];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function isLocale(value: string | undefined): value is Locale {
  return Boolean(value) && (ALL_LOCALES as readonly string[]).includes(value as string);
}

export const DEFAULT_LOCALE: Locale = (() => {
  const v = readEnv("VITE_DEFAULT_LOCALE")?.toLowerCase();
  return isLocale(v) ? v : "en";
})();

/** Locales published as separate URLs (always includes the default). */
export const ENABLED_LOCALES: Locale[] = (() => {
  const raw = readEnv("VITE_LOCALES") ?? DEFAULT_LOCALE;
  const list = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(isLocale);
  return Array.from(new Set([DEFAULT_LOCALE, ...list]));
})();

/** Host → locale map, e.g. "es:www.artchitectours.es,fr:www.artchitectours.fr". */
export const LOCALE_DOMAINS: Partial<Record<Locale, string>> = (() => {
  const raw = readEnv("VITE_LOCALE_DOMAINS");
  const map: Partial<Record<Locale, string>> = {};
  if (!raw) return map;
  for (const pair of raw.split(",")) {
    const [loc, host] = pair.split(":").map((s) => s.trim().toLowerCase());
    if (isLocale(loc) && host) map[loc] = host;
  }
  return map;
})();

export const IS_MULTILINGUAL = ENABLED_LOCALES.length > 1;

export interface ResolvedLocale {
  locale: Locale;
  /** Router basepath for this locale ("" for the default / domain strategy). */
  basepath: string;
  strategy: "default" | "prefix" | "domain";
}

export function localeFromHost(host: string | null | undefined): Locale | null {
  if (!host) return null;
  const clean = host.toLowerCase().split(":")[0];
  for (const [loc, mapped] of Object.entries(LOCALE_DOMAINS)) {
    if (mapped === clean) return loc as Locale;
  }
  return null;
}

export function resolveLocale(pathname: string, host?: string | null): ResolvedLocale {
  const fromHost = localeFromHost(host);
  if (fromHost && fromHost !== DEFAULT_LOCALE)
    return { locale: fromHost, basepath: "", strategy: "domain" };
  const first = pathname.split("/")[1]?.toLowerCase();
  if (isLocale(first) && first !== DEFAULT_LOCALE && ENABLED_LOCALES.includes(first)) {
    return { locale: first, basepath: `/${first}`, strategy: "prefix" };
  }
  return { locale: DEFAULT_LOCALE, basepath: "", strategy: "default" };
}

/** Strips a locale prefix so a path can be re-localized. */
export function stripLocalePrefix(pathname: string): string {
  const first = pathname.split("/")[1]?.toLowerCase();
  if (isLocale(first) && first !== DEFAULT_LOCALE) {
    const rest = pathname.slice(first.length + 1);
    return rest || "/";
  }
  return pathname || "/";
}

/** Site-relative path for `locale` (prefix strategy); domain strategy keeps the path. */
export function localizePath(path: string, locale: Locale): string {
  const clean = stripLocalePrefix(path.startsWith("/") ? path : `/${path}`);
  if (locale === DEFAULT_LOCALE || LOCALE_DOMAINS[locale]) return clean;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/** Absolute origin for a locale (domain strategy) or null to use the site origin. */
export function localeOrigin(locale: Locale): string | null {
  const host = LOCALE_DOMAINS[locale];
  return host ? `https://${host}` : null;
}

type LocaleStore = { getStore: () => ResolvedLocale | undefined };

/**
 * Current locale: on the server from the per-request store published by
 * src/server.ts; in the browser from the URL. Safe during SSR head() and render.
 */
export function getCurrentLocale(): ResolvedLocale {
  if (typeof window !== "undefined") {
    return resolveLocale(window.location.pathname, window.location.host);
  }
  const store = (globalThis as { __artchLocaleStore?: LocaleStore }).__artchLocaleStore;
  return store?.getStore() ?? { locale: DEFAULT_LOCALE, basepath: "", strategy: "default" };
}

export function languageForLocale(locale: Locale): Language {
  return LOCALE_TO_LANGUAGE[locale];
}
