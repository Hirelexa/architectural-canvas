import type { TourListItem } from "@/lib/api/types";

/**
 * Groups tours by city, then round-robins across cities so consecutive
 * items come from different destinations instead of the source order
 * (which tends to cluster many tours from the same city together, e.g.
 * Madrid). Cities and the tours within each city are shuffled first so
 * the interleaving isn't always in the same order.
 */
function interleaveByCity(tours: TourListItem[], rng: () => number): TourListItem[] {
  const byCity = new Map<string, TourListItem[]>();
  for (const tour of tours) {
    const key = (tour.city || "Unknown").trim().toLowerCase();
    const bucket = byCity.get(key);
    if (bucket) bucket.push(tour);
    else byCity.set(key, [tour]);
  }

  const groups = Array.from(byCity.values()).map((group) => shuffle(group, rng));
  shuffleInPlace(groups, rng);

  const result: TourListItem[] = [];
  let round = 0;
  let added = true;
  while (added) {
    added = false;
    for (const group of groups) {
      if (round < group.length) {
        result.push(group[round]);
        added = true;
      }
    }
    round++;
  }
  return result;
}

function shuffleInPlace<T>(arr: T[], rng: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  return shuffleInPlace([...arr], rng);
}

// Deterministic PRNG (mulberry32) so a "seed" (e.g. year+week number) always
// produces the same shuffle — used when the selection should stay stable
// for a while (e.g. change weekly) instead of on every render.
function mulberry32(seed: number): () => number {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Year + ISO-ish week number, so the seed changes once a week. */
export function getWeekSeed(date: Date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 1);
  const diffDays = Math.floor((date.getTime() - start.getTime()) / 86400000);
  const week = Math.ceil((diffDays + start.getDay() + 1) / 7);
  return date.getFullYear() * 100 + week;
}

/**
 * Picks up to `count` tours, spread across as many different cities as
 * possible (no piling up on a single city like Madrid), using a fresh
 * random order on every call.
 */
export function pickDiverseTours(tours: TourListItem[], count: number): TourListItem[] {
  return interleaveByCity(tours, Math.random).slice(0, count);
}

/**
 * Same city-diverse interleaving, but deterministic for a given seed (e.g.
 * `getWeekSeed()`) so the "random" selection is stable for repeat visits
 * within the same week/period instead of changing on every request.
 */
export function pickSeededDiverseTours(
  tours: TourListItem[],
  count: number,
  seed: number,
): TourListItem[] {
  return interleaveByCity(tours, mulberry32(seed)).slice(0, count);
}
