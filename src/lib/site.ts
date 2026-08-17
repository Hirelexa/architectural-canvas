// Single source of truth for the site's canonical production URL. Canonical tags,
// the sitemap, robots.txt, and JSON-LD all read from this so they can never drift
// out of sync with each other the way they did before (some pages hardcoded the
// preview vercel.app host, most had no canonical at all).
//
// Before launch, set VITE_SITE_URL to the real production domain in the deploy
// environment. Until it's set, robots.txt defaults to disallowing everything
// (see src/routes/robots[.]txt.ts) so this preview deployment doesn't get indexed
// under the wrong host.
const configuredSiteUrl = import.meta.env.VITE_SITE_URL as string | undefined;

export const IS_PRODUCTION_HOST_CONFIGURED = Boolean(configuredSiteUrl);

export const SITE_URL = (
  configuredSiteUrl ?? "https://architectural-canvas-three.vercel.app"
).replace(/\/+$/, "");

export const SITE_NAME = "Artchitectours";

export const SOCIAL_PROFILES = ["https://www.instagram.com/artchitectours"];

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
