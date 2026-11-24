/**
 * Old city-page ("HUB") URLs of every language domain → the new city page in
 * the same language (follow-up 24/11, brief A5). Paths are unique across the
 * legacy domains, so the language is known from the path alone; the target is
 * localised (prefix or language domain) by localizePath().
 */
import type { Locale } from "./locale";

type HubRedirect = [path: string, slug: string, locale: Locale];

const HUBS: HubRedirect[] = [
  ["/tour/barcelona-tours", "barcelona", "en"],
  ["/tour/tours-en-barcelona", "barcelona", "es"],
  ["/tour/visiter-barcelone", "barcelona", "fr"],
  ["/tour/tours-a-barcelona", "barcelona", "ca"],
  ["/tour/tour-barcelona", "barcelona", "pt"],
  ["/tour/tours-in-seville", "seville", "en"],
  ["/tour/tours-en-sevilla", "seville", "es"],
  ["/tour/visiter-seville", "seville", "fr"],
  ["/tour/tours-a-sevilla", "seville", "ca"],
  ["/tour/tours-in-madrid", "madrid", "en"],
  ["/tour/tours-en-madrid", "madrid", "es"],
  ["/tour/visiter-madrid", "madrid", "fr"],
  ["/tour/tours-a-madrid", "madrid", "ca"],
  ["/tour/madrid-arquitetura", "madrid", "pt"],
  ["/tour/london-tours", "london", "en"],
  ["/tour/tours-en-londres", "london", "es"],
  ["/tour/visiter-londres", "london", "fr"],
  ["/tour/tours-a-londres", "london", "ca"],
  ["/tour/lisbon-tours", "lisbon", "en"],
  ["/tour/tours-en-lisboa", "lisbon", "es"],
  ["/tour/visiter-lisbonne", "lisbon", "fr"],
  ["/tour/tours-a-lisboa", "lisbon", "ca"],
  ["/tour/lisboa-arquitetura", "lisbon", "pt"],
  ["/tour/tours-in-berlin", "berlin", "en"],
  ["/tour/tours-en-berlin", "berlin", "es"],
  ["/tour/visiter-berlin", "berlin", "fr"],
  ["/tour/tours-a-berlin", "berlin", "ca"],
  ["/tour/tour-berlim", "berlin", "pt"],
  ["/tour/tours-in-milan", "milan", "en"],
  ["/tour/tours-en-milan", "milan", "es"],
  ["/tour/visiter-milan", "milan", "fr"],
  ["/tour/tours-a-mila", "milan", "ca"],
  ["/tour/helsinki-tours", "helsinki", "en"],
  ["/tour/tours-en-helsinki", "helsinki", "es"],
  ["/tour/visiter-helsinki", "helsinki", "fr"],
  ["/tour/tours-a-helsinki", "helsinki", "ca"],
  ["/tour/helsinki-arquitetura", "helsinki", "pt"],
];

const MAP = new Map(HUBS.map(([path, slug, locale]) => [path, { slug, locale }]));

export function cityHubRedirect(normalizedPath: string): { path: string; locale: Locale } | null {
  const hit = MAP.get(normalizedPath.toLowerCase().replace(/\/+$/, ""));
  return hit ? { path: `/destinations/${hit.slug}`, locale: hit.locale } : null;
}

export const CITY_HUB_REDIRECTS = HUBS;
