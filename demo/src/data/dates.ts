import type { IsoDate } from "./types";

const DAY_MS = 86_400_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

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
  const d = new Date(toUtc(iso));
  return `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2, "0")}`;
}

export function formatMonthDayYear(iso: IsoDate): string {
  return `${formatMonthDay(iso)}, ${new Date(toUtc(iso)).getUTCFullYear()}`;
}
