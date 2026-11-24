/**
 * Clean public slugs for Tours destinations (client feedback 23/11 §3.2).
 *
 * Destination slugs are unique across BOTH websites in the database, so when
 * the Trips site already had "barcelona" the Tours record became
 * "barcelona-4" (likewise london-2, madrid-2, paris-2, m-laga-2…). The Tours
 * website now publishes every Tours destination under the slug of its name
 * (`/destinations/barcelona`, `/destinations/malaga`) whenever no other Tours
 * destination has the same name, and 301-redirects the database slug to it.
 * The database is not touched, so the Trips site and the Admin Portal keep
 * working unchanged.
 */
import type { DestinationOut } from "../api/types";

export function slugifyName(value: string | null | undefined): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isToursDestination(d: Pick<DestinationOut, "destination_type">): boolean {
  return !d.destination_type || d.destination_type === "tours" || d.destination_type === "both";
}

/**
 * Returns the list with `slug` replaced by the clean public slug for Tours
 * destinations and the database slug kept in `legacy_slug`.
 */
export function withPublicSlugs<T extends DestinationOut>(list: T[]): T[] {
  const counts = new Map<string, number>();
  for (const d of list) {
    if (!isToursDestination(d)) continue;
    const base = slugifyName(d.name);
    if (base) counts.set(base, (counts.get(base) ?? 0) + 1);
  }
  // A clean slug must not collide with another Tours record's database slug either.
  const dbSlugs = new Set(list.filter(isToursDestination).map((d) => d.slug));
  return list.map((d) => {
    if (!isToursDestination(d)) return d;
    const base = slugifyName(d.name);
    const unique = base && counts.get(base) === 1 && (base === d.slug || !dbSlugs.has(base));
    if (!unique || base === d.slug) return d;
    return { ...d, slug: base, legacy_slug: d.slug };
  });
}

export function matchesDestinationSlug(
  d: Pick<DestinationOut, "slug"> & { legacy_slug?: string | null },
  slug: string,
): boolean {
  return d.slug === slug || (d.legacy_slug != null && d.legacy_slug === slug);
}
