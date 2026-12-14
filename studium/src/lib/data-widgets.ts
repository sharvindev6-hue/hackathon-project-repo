/**
 * data-widgets — pure helpers for Anita's data widgets
 * (spinner, bar-chart-builder, box-plot; VISUAL-MATH §1 catalog slice).
 *
 * Framework-free and side-effect-free, like widgetkit.ts / numbers-widgets.ts.
 * Conventions (pinned by data-widgets.test.ts):
 * - Sector / spin counts are truncated toward zero to integers. A spinner
 *   with fewer than 1 sector is invalid: theoreticalPercent returns 0 and
 *   spinOutcomes returns an empty tally, so a caller bug stays visible.
 * - spinOutcomes expects rng() ∈ [0, 1). Out-of-range draws are clamped
 *   into the nearest sector (rng() === 1 lands in the LAST sector, a
 *   negative draw in the first) instead of indexing past the array.
 * - meanOf / medianOf / modeOf of an empty array return NaN (there is no
 *   centre of nothing); they never silently return 0.
 * - modeOf tie-break: when several values share the highest frequency —
 *   including the all-values-unique case, where every value is tied at
 *   frequency 1 — modeOf returns the SMALLEST of the tied values. Callers
 *   that display a mode should name this tie-break when it applies.
 * - isOutlier uses a strict comparison: a value exactly 1.5×IQR beyond
 *   Q1/Q3 is ON the fence and is NOT an outlier. Assumes q1 <= q3 (the
 *   widgets pass clamped five-number summaries, so this always holds).
 * - clampFiveNumber repairs crossed handles with a forward sweep (each
 *   value is clamped to at least its predecessor), preserving each
 *   handle's identity instead of sorting values into different roles.
 */

function cleanCount(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.trunc(value);
}

function clampFinite(value: number, min: number, max: number): number {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  if (!Number.isFinite(value)) return lo;
  return Math.min(hi, Math.max(lo, value));
}

/** Theoretical percentage for one sector of an equal-sector spinner: 100 / sectors. */
export function theoreticalPercent(sectors: number): number {
  const n = cleanCount(sectors);
  if (n < 1) return 0;
  return 100 / n;
}

/** Experimental percentage: count out of total, as a percent. Total <= 0 returns 0. */
export function experimentalPercent(count: number, total: number): number {
  const t = Number.isFinite(total) ? total : 0;
  if (t <= 0) return 0;
  const c = Number.isFinite(count) ? Math.max(0, count) : 0;
  return (c / t) * 100;
}

/**
 * Run `count` spins of an equal-sector spinner and return the tally per
 * sector (index 0 = sector 1). `rng` is injected so tests can seed it;
 * each draw is mapped with floor(rng() * sectors), clamped into range.
 */
export function spinOutcomes(
  rng: () => number,
  count: number,
  sectors: number,
): number[] {
  const n = cleanCount(sectors);
  if (n < 1) return [];
  const tally: number[] = Array.from({ length: n }, () => 0);
  const draws = cleanCount(count);
  for (let i = 0; i < draws; i += 1) {
    const r = rng();
    const raw = Number.isNaN(r) ? 0 : Math.floor(r * n);
    const index = Math.min(n - 1, Math.max(0, raw));
    tally[index] += 1;
  }
  return tally;
}

/** Arithmetic mean of `values`; NaN for an empty array. */
export function meanOf(values: readonly number[]): number {
  if (values.length === 0) return Number.NaN;
  let sum = 0;
  for (const v of values) sum += v;
  return sum / values.length;
}

/**
 * Median of `values` (middle value, or mean of the two middle values for
 * an even count). NaN for an empty array. The input is not mutated.
 */
export function medianOf(values: readonly number[]): number {
  if (values.length === 0) return Number.NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Mode of `values`: the most frequent value, ties broken toward the
 * SMALLEST tied value (so an all-unique set returns its smallest value).
 * NaN for an empty array.
 */
export function modeOf(values: readonly number[]): number {
  if (values.length === 0) return Number.NaN;
  const freq = new Map<number, number>();
  for (const v of values) {
    const key = v === 0 ? 0 : v; // collapse -0 into 0
    freq.set(key, (freq.get(key) ?? 0) + 1);
  }
  let bestValue = Number.POSITIVE_INFINITY;
  let bestFreq = -1;
  for (const [value, count] of freq) {
    if (count > bestFreq || (count === bestFreq && value < bestValue)) {
      bestValue = value;
      bestFreq = count;
    }
  }
  return bestValue;
}

/** Interquartile range: Q3 − Q1 (the width of a box plot's box). */
export function iqr(q1: number, q3: number): number {
  return q3 - q1;
}

/**
 * True when `value` sits strictly more than 1.5×IQR beyond Q1 (below) or
 * Q3 (above). Exactly on the fence (1.5×IQR) is NOT an outlier.
 */
export function isOutlier(value: number, q1: number, q3: number): boolean {
  const spread = iqr(q1, q3);
  return value < q1 - 1.5 * spread || value > q3 + 1.5 * spread;
}

export interface FiveNumber {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
}

export type FiveNumberKey = keyof FiveNumber;

const FIVE_KEYS: readonly FiveNumberKey[] = ["min", "q1", "median", "q3", "max"];

/**
 * Repair a possibly crossed five-number summary so that
 * min <= q1 <= median <= q3 <= max, all inside [domainMin, domainMax]
 * (default 0..100, the box-plot widget's number line). Forward sweep:
 * each value is clamped to at least its predecessor, so handle identity
 * is preserved. Non-finite values fall back to their lower bound. The
 * input is not mutated. An already-ordered summary is returned equal.
 */
export function clampFiveNumber(
  values: FiveNumber,
  domainMin = 0,
  domainMax = 100,
): FiveNumber {
  const lo = Math.min(domainMin, domainMax);
  const hi = Math.max(domainMin, domainMax);
  const min = clampFinite(values.min, lo, hi);
  const q1 = clampFinite(values.q1, min, hi);
  const median = clampFinite(values.median, q1, hi);
  const q3 = clampFinite(values.q3, median, hi);
  const max = clampFinite(values.max, q3, hi);
  return { min, q1, median, q3, max };
}

/**
 * Set one handle of a five-number summary, clamped between its immediate
 * neighbours (and the domain ends for min/max) — the box-plot widget's
 * drag/step rule, so a handle can meet its neighbour but never cross it.
 * The result is passed through clampFiveNumber as a safety net. The
 * input is not mutated.
 */
export function setFiveNumberValue(
  five: FiveNumber,
  key: FiveNumberKey,
  value: number,
  domainMin = 0,
  domainMax = 100,
): FiveNumber {
  const ordered = clampFiveNumber(five, domainMin, domainMax);
  const index = FIVE_KEYS.indexOf(key);
  const lower = index === 0 ? domainMin : ordered[FIVE_KEYS[index - 1]];
  const upper = index === FIVE_KEYS.length - 1 ? domainMax : ordered[FIVE_KEYS[index + 1]];
  const clamped = clampFinite(value, lower, upper);
  return clampFiveNumber({ ...ordered, [key]: clamped }, domainMin, domainMax);
}
