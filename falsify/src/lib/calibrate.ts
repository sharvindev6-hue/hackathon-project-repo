import type { BeliefLab, BeliefStatus, CalRecord } from "../types";

export interface CalibrationSummary {
  answered: number;
  correct: number;
  accuracy: number; // 0–1
  avgConfidence: number; // 0–100, 0 when no records
  /** avgConfidence − accuracy×100 (confidence collected as 0–100). Positive = overconfident, negative = underconfident. */
  gap: number;
}

export function summarise(records: CalRecord[]): CalibrationSummary {
  const answered = records.length;
  const correct = records.filter((r) => r.correct).length;
  const accuracy = answered === 0 ? 0 : correct / answered;
  const avgConfidence = answered === 0 ? 0 : records.reduce((s, r) => s + r.confidence, 0) / answered;
  return { answered, correct, accuracy, avgConfidence, gap: avgConfidence - accuracy * 100 };
}

/** Latest diagnose/predict record per belief (the "what your brain currently believes" signal). */
export function latestBeliefRecords(records: CalRecord[]): Map<string, CalRecord> {
  const map = new Map<string, CalRecord>();
  for (const r of records) {
    if (r.context === "rebuild") continue;
    map.set(r.beliefId, r); // records are append-only; later wins
  }
  return map;
}

export function statusFor(
  belief: BeliefLab,
  records: CalRecord[],
  repaired: boolean,
): BeliefStatus {
  if (repaired) return "repaired";
  const rec = latestBeliefRecords(records).get(belief.id);
  if (!rec) return "untested";
  if (!rec.correct) return "false";
  return rec.confidence >= 70 ? "sound" : "shaky";
}

/** Beliefs the student got wrong while feeling sure — the most valuable teaching targets. */
export function confidentlyWrong(
  beliefs: BeliefLab[],
  records: CalRecord[],
): { belief: BeliefLab; record: CalRecord }[] {
  const latest = latestBeliefRecords(records);
  return beliefs
    .map((belief) => ({ belief, record: latest.get(belief.id) }))
    .filter((x): x is { belief: BeliefLab; record: CalRecord } => !!x.record && !x.record.correct)
    .sort((a, b) => b.record.confidence - a.record.confidence);
}

/** Plain-English verdict for a calibration gap. */
export function gapVerdict(gap: number, answered: number): string {
  if (answered === 0) return "No data yet — run the diagnostic to measure how well your confidence matches reality.";
  if (answered < 5) return `Early signal only — ${answered} prediction${answered === 1 ? "" : "s"} is too little data for a verdict. Lock in at least 5 predictions (the full diagnostic covers every belief) before trusting a calibration gap.`;
  if (gap > 15) return `Overconfident by about ${Math.round(gap)} points: your certainty runs ahead of your accuracy. Classic exam-day trap.`;
  if (gap < -15) return `Underconfident by about ${Math.round(-gap)} points: you know more than you think you do. Trust your tested knowledge.`;
  return "Well calibrated: your confidence roughly matches your accuracy. Rare and valuable — keep testing it.";
}
