/**
 * numbers-widgets — pure helpers for Marco's numbers widgets
 * (number-line, integer-chips, fraction-bars, percent-bar, place-value).
 *
 * Framework-free and side-effect-free, like widgetkit.ts. Conventions:
 * - Fraction inputs are truncated toward zero to integers (the widgets
 *   only ever pass whole numerators/denominators).
 * - A denominator of 0 is invalid and is never silently "fixed":
 *   simplifyFraction preserves it, fractionEquals returns false, and
 *   fractionValue returns NaN, so a bug upstream stays visible.
 * - Chip counts are clamped at 0 (a negative count of chips is a caller
 *   bug; treating it as 0 keeps the cancelled-pair arithmetic sane).
 * - placeExpanded is designed for the place-value widget's domain
 *   (0..9999). Negative or non-finite input returns all-zero parts.
 */

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

/** Reduce a fraction to lowest terms; the denominator is always positive afterwards. */
export function simplifyFraction(numerator: number, denominator: number): [number, number] {
  const n = Math.trunc(numerator);
  const d = Math.trunc(denominator);
  if (d === 0) return [n, 0];
  if (n === 0) return [0, 1];
  const g = gcd(n, d);
  let rn = n / g;
  let rd = d / g;
  if (rd < 0) {
    rn = -rn;
    rd = -rd;
  }
  return [rn, rd];
}

/** True when both fractions name the same rational number. Zero denominators never equal anything. */
export function fractionEquals(n1: number, d1: number, n2: number, d2: number): boolean {
  const a = Math.trunc(n1);
  const b = Math.trunc(d1);
  const c = Math.trunc(n2);
  const d = Math.trunc(d2);
  if (b === 0 || d === 0) return false;
  return a * d === c * b;
}

/** Decimal value of a fraction; NaN when the denominator is 0. */
export function fractionValue(numerator: number, denominator: number): number {
  if (denominator === 0) return Number.NaN;
  return numerator / denominator;
}

/** `percent` percent of `whole`, e.g. percentOf(15, 60) === 9. Decimals allowed. */
export function percentOf(percent: number, whole: number): number {
  return (percent * whole) / 100;
}

/** Sum of `positive` (+1) chips and `negative` (−1) chips. */
export function chipSum(positive: number, negative: number): number {
  const pos = Math.max(0, Math.trunc(positive));
  const neg = Math.max(0, Math.trunc(negative));
  return pos - neg;
}

/** How many (+1, −1) pairs cancel each other out. */
export function cancelledPairs(positive: number, negative: number): number {
  const pos = Math.max(0, Math.trunc(positive));
  const neg = Math.max(0, Math.trunc(negative));
  return Math.min(pos, neg);
}

export interface PlaceExpandedParts {
  /** Digit in the thousands place (for values >= 10000 this stacks the higher places). */
  thousands: number;
  hundreds: number;
  tens: number;
  ones: number;
  /** The (truncated) value the parts were taken from. */
  total: number;
  /** e.g. "300 + 40 + 7"; a thousands term is included only when total >= 1000. */
  expanded: string;
}

/** Split a whole number into its place parts and expanded form, e.g. 347 -> 300 + 40 + 7. */
export function placeExpanded(value: number): PlaceExpandedParts {
  if (!Number.isFinite(value) || value < 0) {
    return { thousands: 0, hundreds: 0, tens: 0, ones: 0, total: 0, expanded: "0 + 0 + 0" };
  }
  const total = Math.trunc(value);
  const ones = total % 10;
  const tens = Math.floor(total / 10) % 10;
  const hundreds = Math.floor(total / 100) % 10;
  const thousands = Math.floor(total / 1000);
  const terms =
    total >= 1000
      ? [thousands * 1000, hundreds * 100, tens * 10, ones]
      : [hundreds * 100, tens * 10, ones];
  return {
    thousands,
    hundreds,
    tens,
    ones,
    total,
    expanded: terms.join(" + "),
  };
}
