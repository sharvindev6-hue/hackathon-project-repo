import type { DateOnly } from "../types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function parseDateOnly(date: DateOnly): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new Error(`Invalid date: ${date}`);
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    throw new Error(`Invalid date: ${date}`);
  }
  return parsed;
}

/** Format a Date as "YYYY-MM-DD" in LOCAL time, zero-padded. */
export function toDateOnly(d?: Date): DateOnly {
  const date = d ?? new Date();
  if (Number.isNaN(date.getTime())) throw new Error("Invalid date");
  const year = String(date.getFullYear()).padStart(4, "0");
  return `${year}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function todayDateOnly(): DateOnly {
  return toDateOnly(new Date());
}

/** Add calendar days via setDate (DST-safe). */
export function addDays(date: DateOnly, n: number): DateOnly {
  const d = parseDateOnly(date);
  d.setDate(d.getDate() + n);
  return toDateOnly(d);
}

/** Whole days from `earlier` to `later` (later - earlier). */
export function diffDays(later: DateOnly, earlier: DateOnly): number {
  const a = parseDateOnly(later).getTime();
  const b = parseDateOnly(earlier).getTime();
  return Math.round((a - b) / 86_400_000);
}

/** e.g. "Mon 12 Jan" */
export function formatDate(date: DateOnly): string {
  const d = parseDateOnly(date);
  return `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** Monday of the week containing `date` (Monday-start weeks). */
export function mondayOf(date: DateOnly): DateOnly {
  const d = parseDateOnly(date);
  const offset = (d.getDay() + 6) % 7; // Mon=0 ... Sun=6
  return addDays(date, -offset);
}

/** The last n days ending at `ending` (inclusive), ascending. */
export function lastNDays(n: number, ending?: DateOnly): DateOnly[] {
  if (!Number.isFinite(n) || n <= 0) return [];
  const end = ending ?? todayDateOnly();
  const start = addDays(end, -(Math.floor(n) - 1));
  const out: DateOnly[] = [];
  for (let i = 0; i < Math.floor(n); i++) out.push(addDays(start, i));
  return out;
}
