/**
 * Booking calendar of a city tour (client feedback 04/12/2026: open or close
 * specific dates of each tour from the admin calendar).
 *
 * Same rules as the backend (we_travel_service/app/tour_availability.py), which
 * also enforces them when the booking is created. A day's status, first match
 * wins:
 *   notice         before today + lead days (20)
 *   closed         closed by the admin (trip_metadata.closed_dates)
 *   open           opened by the admin (trip_metadata.open_dates)
 *   not_scheduled  departure dates configured and this is not one of them
 *   not_operating  weekly operating days configured and this weekday is off
 *   available
 */
import { fetchTourAvailability, type TourAvailability } from "@/lib/api/client";

export const DEFAULT_LEAD_DAYS = 20;
const WEEKDAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"]; // Date#getDay() order

export type DayStatus =
  "notice" | "closed" | "open" | "not_scheduled" | "not_operating" | "available";

export interface TourCalendarRules {
  leadDays: number;
  operatingDays: string[];
  /** ISO days; when non-empty only these days (plus open dates) are offered. */
  departures: string[];
  openDates: string[];
  closedDates: string[];
}

/** YYYY-MM-DD from "YYYY-MM-DD…" or the legacy "MM/DD/YYYY". */
export function toIsoDay(value: unknown): string | null {
  const text = String(value ?? "").trim();
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(text);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  const us = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
  if (us) return `${us[3]}-${us[1].padStart(2, "0")}-${us[2].padStart(2, "0")}`;
  return null;
}

function isoList(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  const out = new Set<string>();
  for (const v of values) {
    const day = toIsoDay(v && typeof v === "object" ? (v as { date?: unknown }).date : v);
    if (day) out.add(day);
  }
  return [...out];
}

/** Rules from the tour as server-rendered (may be a few minutes old). */
export function rulesFromTour(tour: {
  operating_days?: string[];
  departures?: Array<{ date: string }>;
  open_dates?: string[];
  closed_dates?: string[];
}): TourCalendarRules {
  return {
    leadDays: DEFAULT_LEAD_DAYS,
    operatingDays: Array.isArray(tour.operating_days) ? tour.operating_days : [],
    departures: isoList(tour.departures),
    openDates: isoList(tour.open_dates),
    closedDates: isoList(tour.closed_dates),
  };
}

export function rulesFromApi(data: TourAvailability): TourCalendarRules {
  return {
    leadDays: typeof data.leadDays === "number" ? data.leadDays : DEFAULT_LEAD_DAYS,
    operatingDays: data.operatingDays ?? [],
    departures: isoList(data.departures),
    openDates: isoList(data.openDates),
    closedDates: isoList(data.closedDates),
  };
}

/** Status of a local calendar day; `earliest` is the first bookable day (local midnight). */
export function dayStatus(rules: TourCalendarRules, day: Date, earliest: Date): DayStatus {
  if (day < earliest) return "notice";
  const iso = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
  if (rules.closedDates.includes(iso)) return "closed";
  if (rules.openDates.includes(iso)) return "open";
  if (rules.departures.length > 0 && !rules.departures.includes(iso)) return "not_scheduled";
  const weekly = rules.operatingDays.map((d) => String(d).toLowerCase().slice(0, 3));
  if (weekly.length > 0 && !weekly.includes(WEEKDAY_KEYS[day.getDay()])) return "not_operating";
  return "available";
}

export function isBookableStatus(status: DayStatus): boolean {
  return status === "available" || status === "open";
}

/** Fresh rules for the booking modal; null when the backend can't be reached. */
export async function loadTourCalendar(ref: string): Promise<TourCalendarRules | null> {
  if (!ref) return null;
  try {
    return rulesFromApi(await fetchTourAvailability(ref));
  } catch {
    return null;
  }
}

/** Booking refused because the date closed meanwhile (409 from the booking API). */
export function isDateRefusal(err: unknown): boolean {
  const code = (err as { code?: unknown } | null)?.code;
  return code === "date_closed" || code === "date_unavailable";
}
