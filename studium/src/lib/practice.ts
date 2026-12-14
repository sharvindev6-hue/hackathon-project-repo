/**
 * Practice v2 helpers — question-linked figures + hint ladder.
 *
 * Pure and deterministic. `figureForQuestion` parses numbers that are
 * already IN the question prompt (never the answer) into a compact
 * figure spec the Quiz can draw beside the prompt:
 *   - linear:        y = mx + b                 (line + axes)
 *   - two-points:    line through (x1,y1),(x2,y2)
 *   - parabola:      y = a(x - h)^2 + k          (vertex form)
 *   - percent-of:    X% of Y                     (percent bar)
 *   - fraction:      a/b                         (fraction bar)
 * Anything unparseable (or ambiguous, e.g. a quadratic that merely
 * contains a linear-looking fragment) returns null and the quiz falls
 * back to the topic widget panel. A wrong figure is worse than none,
 * so every parser is conservative and unit-tested.
 *
 * `hintsForTopic` builds a 2-step hint ladder from the topic's own
 * definition/steps — method guidance only, never the question's
 * explanation or answer.
 */
import type { Question, Topic } from "../types";

export type FigureSpec =
  | { kind: "linear"; m: number; b: number; pointX?: number }
  | { kind: "two-points"; x1: number; y1: number; x2: number; y2: number }
  | { kind: "parabola"; a: number; h: number; k: number }
  | { kind: "percent-of"; pct: number; of: number }
  | { kind: "fraction"; num: number; den: number };

const NUM = String.raw`-?\d+(?:\.\d+)?`;
const POS_NUM = String.raw`\d+(?:\.\d+)?`;

function toNum(s: string | undefined, fallback: number): number {
  if (s === undefined || s === "" || s === "-" || s === "+") return fallback;
  const n = Number(s);
  return Number.isFinite(n) ? n : fallback;
}

/** Parse `y = mx + b` (also `y = x + 1`, `y = -x + 7`, `y=2x+3`). */
export function parseLinear(prompt: string): { m: number; b: number; pointX?: number } | null {
  // Reject any prompt mentioning a square — a quadratic must never be
  // misread as a line (e.g. "y = 2x^2 - 3x + 5", "zeros of y = x^2 - 5x + 6").
  if (/x\s*\^|²|\^2/.test(prompt)) return null;
  const match = prompt.match(new RegExp(String.raw`y\s*=\s*(-?(?:\d+(?:\.\d+)?)?)\s*x(?:\s*([+-])\s*(${POS_NUM}))?`));
  if (!match) return null;
  const rawCoeff = match[1] ?? "";
  const m = rawCoeff === "-" ? -1 : rawCoeff === "" ? 1 : toNum(rawCoeff, NaN);
  const bSign = match[2] === "-" ? -1 : 1;
  const b = match[3] === undefined ? 0 : bSign * toNum(match[3], 0);
  const pointMatch = prompt.match(new RegExp(String.raw`x\s*=\s*(${NUM})`));
  const pointX = pointMatch ? toNum(pointMatch[1], NaN) : undefined;
  return Number.isFinite(m) && Number.isFinite(b)
    ? { m, b, ...(pointX !== undefined && Number.isFinite(pointX) ? { pointX } : {}) }
    : null;
}

/** Parse two coordinate pairs, e.g. "(1, 3) and (4, 12)". */
export function parseTwoPoints(prompt: string): { x1: number; y1: number; x2: number; y2: number } | null {
  const pairs = [...prompt.matchAll(new RegExp(String.raw`\(\s*(${NUM})\s*,\s*(${NUM})\s*\)`, "g"))];
  if (pairs.length !== 2) return null;
  const [a, b] = pairs as [RegExpMatchArray, RegExpMatchArray];
  const vals = [a[1], a[2], b[1], b[2]].map((s) => toNum(s, NaN));
  if (vals.some((v) => !Number.isFinite(v))) return null;
  const [x1, y1, x2, y2] = vals as [number, number, number, number];
  if (x1 === x2) return null; // vertical — gradient figure would mislead
  return { x1, y1, x2, y2 };
}

/** Parse vertex form `y = a(x - h)^2 + k` (a may be implicit 1). */
export function parseParabola(prompt: string): { a: number; h: number; k: number } | null {
  const match = prompt.match(
    new RegExp(
      String.raw`y\s*=\s*(${NUM}|)\s*\(\s*x\s*([+-])\s*(${POS_NUM})\s*\)\s*(?:\^2|²)(?:\s*([+-])\s*(${POS_NUM}))?`,
    ),
  );
  if (!match) return null;
  const a = toNum(match[1], 1);
  const h = (match[2] === "-" ? 1 : -1) * toNum(match[3], NaN);
  const k = match[5] === undefined ? 0 : (match[4] === "-" ? -1 : 1) * toNum(match[5], 0);
  if (![a, h, k].every(Number.isFinite) || a === 0) return null;
  return { a, h, k };
}

/** Parse a direct "X% of Y" (discount/interest prose is left alone). */
export function parsePercentOf(prompt: string): { pct: number; of: number } | null {
  const match = prompt.match(new RegExp(String.raw`(${POS_NUM})\s*%\s*of\s*\$?\s*(${POS_NUM})`));
  if (!match) return null;
  const pct = toNum(match[1], NaN);
  const of = toNum(match[2], NaN);
  if (!Number.isFinite(pct) || !Number.isFinite(of) || pct < 0 || pct > 100 || of <= 0) return null;
  return { pct, of };
}

/** Parse the first fraction a/b (denominator capped so the bar stays honest). */
export function parseFraction(prompt: string): { num: number; den: number } | null {
  const match = prompt.match(/(\d+)\s*\/\s*(\d+)/);
  if (!match) return null;
  const num = Number(match[1]);
  const den = Number(match[2]);
  if (!Number.isFinite(num) || !Number.isFinite(den) || den <= 0 || den > 36 || num < 0) return null;
  return { num, den };
}

/**
 * The figure for a question, in priority order: a prompt that gives
 * two points is a two-points figure even though it may also mention
 * a line; vertex form before linear (linear rejects squares anyway).
 */
export function figureForQuestion(q: Pick<Question, "prompt">): FigureSpec | null {
  // (two-points gate also accepts "passes through" / "equation" prompts)
  const prompt = q.prompt;
  const parabola = parseParabola(prompt);
  if (parabola) return { kind: "parabola", ...parabola };
  const twoPoints = parseTwoPoints(prompt);
  if (twoPoints && /gradient|slope|passes through|line through|equation/i.test(prompt)) return { kind: "two-points", ...twoPoints };
  const linear = parseLinear(prompt);
  if (linear) return { kind: "linear", ...linear };
  const percent = parsePercentOf(prompt);
  if (percent) return { kind: "percent-of", ...percent };
  const fraction = parseFraction(prompt);
  if (fraction) return { kind: "fraction", ...fraction };
  return null;
}

/** Human caption for a figure. `revealed` adds the worked annotation. */
export function figureCaption(spec: FigureSpec, revealed: boolean): string {
  switch (spec.kind) {
    case "linear":
      return revealed
        ? `Rise over run: moving right 1 multiplies the gradient — check the rise ${spec.m} against the line.`
        : "Each step right 1, the line rises by its gradient. Find where it crosses the y-axis, too.";
    case "two-points":
      return revealed
        ? "Gradient = change in y ÷ change in x between the two marked points."
        : "Two marked points define the line. Gradient is rise over run between them.";
    case "parabola":
      return revealed
        ? `The vertex sits at x = ${spec.h}, y = ${spec.k} — the turning point.`
        : "A parabola's turning point is its vertex. Where does this curve turn?";
    case "percent-of":
      return revealed
        ? `${spec.pct}% of ${spec.of} is the shaded amount: ${spec.of} × ${spec.pct} ÷ 100.`
        : `Picture ${spec.pct}% as part of a whole bar of ${spec.of}.`;
    case "fraction":
      return revealed
        ? `${spec.num} of ${spec.den} equal parts are shaded.`
        : `${spec.num} of ${spec.den} equal parts — numerator counts, denominator splits.`;
  }
}

function firstSentence(text: string): string {
  const trimmed = text.trim();
  const end = trimmed.indexOf(". ");
  const sentence = end === -1 ? trimmed : trimmed.slice(0, end + 1);
  return sentence.length > 220 ? `${sentence.slice(0, 217)}…` : sentence;
}

/**
 * Two-step hint ladder from the topic itself:
 * 1) the key idea (first sentence of the definition),
 * 2) the first worked step (or the simple explanation as fallback).
 */
export function hintsForTopic(topic: Topic | undefined): string[] {
  if (!topic) return [];
  const hints: string[] = [];
  const idea = firstSentence(topic.definition || topic.eli5 || "");
  if (idea) hints.push(`Key idea: ${idea}`);
  const step = (topic.steps ?? []).find((s) => s && s.trim().length > 0);
  if (step) hints.push(`First step: ${step.trim()}`);
  else {
    const simple = firstSentence(topic.eli5 || "");
    if (simple && simple !== idea) hints.push(`In simple terms: ${simple}`);
  }
  return hints.slice(0, 2);
}
