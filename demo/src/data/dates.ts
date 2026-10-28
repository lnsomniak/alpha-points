import { LANG } from "../copy";
import type { IsoDate } from "./types";

const DAY_MS = 86_400_000;
const LOCALE = LANG === "es" ? "es" : "en-US";
const MONTH_DAY = new Intl.DateTimeFormat(LOCALE, { month: "short", day: "2-digit", timeZone: "UTC" });
const MONTH_DAY_YEAR = new Intl.DateTimeFormat(LOCALE, { month: "short", day: "2-digit", year: "numeric", timeZone: "UTC" });

function toUtc(iso: IsoDate): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 1);
}

function fromUtc(ms: number): IsoDate {
  return new Date(ms).toISOString().slice(0, 10);
}

export function addDays(iso: IsoDate, days: number): IsoDate {
  return fromUtc(toUtc(iso) + days * DAY_MS);
}

export function mondayOf(iso: IsoDate): IsoDate {
  const weekday = (new Date(toUtc(iso)).getUTCDay() + 6) % 7;
  return addDays(iso, -weekday);
}

export function formatMonthDay(iso: IsoDate): string {
  return MONTH_DAY.format(toUtc(iso));
}

export function formatMonthDayYear(iso: IsoDate): string {
  return MONTH_DAY_YEAR.format(toUtc(iso));
}
