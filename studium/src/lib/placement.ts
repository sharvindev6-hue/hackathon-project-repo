/**
 * Placement Check sampling, adaptive item plan, and difficulty-weighted
 * scoring. Pure and testable: every random decision flows through the
 * injected `rng` (default `Math.random`), and every question lookup flows
 * through the injected `questionsByTopic` function (the UI passes the real
 * `questionsForTopic` from data/curriculum).
 *
 * Validity fix vs. the original placement: each subject is sampled on two
 * DISTINCT topics (spread across units when possible) instead of both items
 * coming from the subject's first ordered topic, and scoring weights items
 * by difficulty so a harder adaptive path is worth more than an easier one.
 */
import { SUBJECTS } from "../data/curriculum";
import type { Question, Topic } from "../types";

/** Random source returning values in [0, 1), like `Math.random`. */
export type Rng = () => number;

export type Difficulty = Question["difficulty"]; // 1 | 2 | 3

/** Which of a subject's two placement items this is. */
export type PlacementItemSlot = "A" | "B";

export interface PlacementItem {
  subjectId: string;
  topic: Topic;
  question: Question;
  slot: PlacementItemSlot;
  /** Difficulty the item aimed at (the actual question may differ only when
   *  the topic has no question at the target difficulty — see
   *  `pickQuestionAtDifficulty`). Scoring always uses `question.difficulty`. */
  targetDifficulty: Difficulty;
}

/**
 * One subject's placement plan before item B is resolved. Item A is fixed
 * (difficulty-1 kind-start question of the first sampled topic); item B is resolved
 * later, once item A's correctness is known — see `resolveSecondItem`.
 */
export interface PlacementSubjectPlan {
  subjectId: string;
  topicA: Topic;
  questionA: Question;
  /** Second sampled topic, or null when the subject only had one usable topic. */
  topicB: Topic | null;
  /** All questions for `topicB` (empty when `topicB` is null). */
  questionsB: Question[];
}

export interface PlacementSlotRef {
  subjectId: string;
  slot: PlacementItemSlot;
}

/** Fisher–Yates shuffle on a copy, driven entirely by `rng`. */
function shuffled<T>(values: readonly T[], rng: Rng): T[] {
  const a = [...values];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.max(0, Math.min(i, Math.floor(rng() * (i + 1))));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function sampleTwoForSubject(subjectTopics: Topic[], rng: Rng): Topic[] {
  if (subjectTopics.length <= 2) return shuffled(subjectTopics, rng);

  // Group by unit string (topics without a unit share the unnamed bucket),
  // shuffle the units, then round-robin one topic from each unit in turn.
  // With 2 picks that means the first topics of two DIFFERENT units whenever
  // the subject has at least two units; a single-unit subject falls back to
  // two distinct topics from that unit.
  const byUnit = new Map<string, Topic[]>();
  for (const topic of subjectTopics) {
    const key = topic.unit?.trim() || "";
    const bucket = byUnit.get(key) ?? [];
    bucket.push(topic);
    byUnit.set(key, bucket);
  }
  const units = shuffled([...byUnit.entries()], rng);
  const picked: Topic[] = [];
  for (const [, unitTopics] of units) {
    if (picked.length >= 2) break;
    const candidate = shuffled(unitTopics, rng)[0];
    if (candidate && !picked.some((t) => t.id === candidate.id)) picked.push(candidate);
  }
  if (picked.length < 2) {
    // Single-unit fallback: fill from that unit's remaining shuffled topics.
    const rest = shuffled(units[0]?.[1] ?? [], rng).filter(
      (t) => !picked.some((p) => p.id === t.id),
    );
    picked.push(...rest.slice(0, 2 - picked.length));
  }
  // Randomise order within the subject so topic order carries no signal.
  return shuffled(picked, rng);
}

/**
 * Sample the placement topics for a grade: group `topics` by subject (in
 * first-appearance order) and pick exactly 2 distinct topics per subject
 * that has at least 2 topics (1 if it somehow has only 1), spread across
 * units when possible. Retakes therefore differ, but stay reproducible
 * under a seeded `rng`.
 */
export function samplePlacementTopics(topics: readonly Topic[], rng: Rng = Math.random): Topic[] {
  const bySubject = new Map<string, Topic[]>();
  for (const topic of topics) {
    const list = bySubject.get(topic.subjectId) ?? [];
    if (!list.some((t) => t.id === topic.id)) list.push(topic);
    bySubject.set(topic.subjectId, list);
  }
  const sampled: Topic[] = [];
  for (const subjectTopics of bySubject.values()) {
    sampled.push(...sampleTwoForSubject(subjectTopics, rng));
  }
  return sampled;
}

/** Clamp any number to a valid 1..3 difficulty band (non-finite -> 2). */
export function clampDifficulty(value: number): Difficulty {
  if (!Number.isFinite(value)) return 2;
  const clamped = Math.min(3, Math.max(1, Math.round(value)));
  return clamped === 1 ? 1 : clamped === 3 ? 3 : 2;
}

/**
 * Pick a question at (or nearest to) `targetDifficulty`: exact matches win;
 * otherwise the closest available difficulty is used and `rng` breaks ties
 * within that pool. Returns undefined for an empty question list.
 */
export function pickQuestionAtDifficulty(
  questions: readonly Question[],
  targetDifficulty: Difficulty,
  rng: Rng = Math.random,
): Question | undefined {
  if (!questions.length) return undefined;
  const target = clampDifficulty(targetDifficulty);
  const minDistance = Math.min(...questions.map((q) => Math.abs(q.difficulty - target)));
  const pool = questions.filter((q) => Math.abs(q.difficulty - target) === minDistance);
  return shuffled(pool, rng)[0];
}

/** Item B difficulty: start kind (1), +1 if the kind first item was correct, clamped to 1..3. */
export function adaptiveDifficultyForSecondItem(firstCorrect: boolean): Difficulty {
  return clampDifficulty(1 + (firstCorrect ? 1 : 0));
}

/**
 * Build one plan per sampled subject: item A is a difficulty-1 (kind start) question of
 * the first sampled topic; the second sampled topic is reserved for the
 * adaptive item B. Subjects whose sampled topics have no questions at all
 * are skipped; a topic with no questions is passed over in favour of the
 * other sampled topic so item A still comes from the sampled pair.
 */
export function buildPlacementPlan(
  topics: readonly Topic[],
  questionsByTopic: (topicId: string) => readonly Question[],
  rng: Rng = Math.random,
): PlacementSubjectPlan[] {
  const sampled = samplePlacementTopics(topics, rng);
  const bySubject = new Map<string, Topic[]>();
  for (const topic of sampled) {
    const list = bySubject.get(topic.subjectId) ?? [];
    list.push(topic);
    bySubject.set(topic.subjectId, list);
  }
  const plans: PlacementSubjectPlan[] = [];
  for (const [subjectId, subjectTopics] of bySubject) {
    const usable = subjectTopics.filter((t) => questionsByTopic(t.id).length > 0);
    const topicA = usable[0];
    if (!topicA) continue;
    const questionA = pickQuestionAtDifficulty(questionsByTopic(topicA.id), 1, rng);
    if (!questionA) continue;
    const topicB = usable[1] ?? null;
    plans.push({
      subjectId,
      topicA,
      questionA,
      topicB,
      questionsB: topicB ? [...questionsByTopic(topicB.id)] : [],
    });
  }
  return plans;
}

/** The fixed first item for a subject plan (difficulty-1 kind-start target). */
export function resolveFirstItem(plan: PlacementSubjectPlan): PlacementItem {
  return {
    subjectId: plan.subjectId,
    topic: plan.topicA,
    question: plan.questionA,
    slot: "A",
    targetDifficulty: 1,
  };
}

/**
 * Resolve a subject's adaptive second item from the OTHER sampled topic at
 * difficulty 1 or 2 depending on item A's correctness (clamped 1..3).
 * Returns null when the plan has no usable second topic.
 */
export function resolveSecondItem(
  plan: PlacementSubjectPlan,
  firstCorrect: boolean,
  rng: Rng = Math.random,
): PlacementItem | null {
  const topicB = plan.topicB;
  if (!topicB) return null;
  const targetDifficulty = adaptiveDifficultyForSecondItem(firstCorrect);
  const question = pickQuestionAtDifficulty(plan.questionsB, targetDifficulty, rng);
  if (!question) return null;
  return { subjectId: plan.subjectId, topic: topicB, question, slot: "B", targetDifficulty };
}

/**
 * Presentation order: round-robin by subject — every subject's item A in
 * plan order, then every item B. This keeps the interleaving of the
 * original placement while guaranteeing item A (the adaptivity input) is
 * always answered before any item B is resolved.
 */
export function orderedPlacementSlots(plans: readonly PlacementSubjectPlan[]): PlacementSlotRef[] {
  const slots: PlacementSlotRef[] = [];
  for (const plan of plans) slots.push({ subjectId: plan.subjectId, slot: "A" });
  for (const plan of plans) {
    if (plan.topicB && plan.questionsB.length > 0) {
      slots.push({ subjectId: plan.subjectId, slot: "B" });
    }
  }
  return slots;
}

// ---------------------------------------------------------------------------
// Difficulty-weighted scoring
// ---------------------------------------------------------------------------

/** Minimal structural view of an answered placement item for scoring. */
export interface ScoredPlacementItem {
  difficulty: number;
  correct: boolean;
}

/** Difficulty weights: d1 = 1, d2 = 2, d3 = 3 (out-of-range values clamp). */
export function weightForDifficulty(difficulty: number): number {
  return clampDifficulty(difficulty);
}

/** Total weight earned by correct items. */
export function earnedWeight(items: readonly ScoredPlacementItem[]): number {
  return items.reduce((sum, item) => sum + (item.correct ? weightForDifficulty(item.difficulty) : 0), 0);
}

/** Total weight available across all answered items. */
export function possibleWeight(items: readonly ScoredPlacementItem[]): number {
  return items.reduce((sum, item) => sum + weightForDifficulty(item.difficulty), 0);
}

/**
 * Weighted accuracy in 0..1: earned weight / possible weight (0 when no
 * items). Because item B's difficulty adapts to item A, two students with
 * the same raw score can earn different weighted accuracies — answering a
 * harder item correctly is worth more than answering an easier one.
 */
export function weightedAccuracy(items: readonly ScoredPlacementItem[]): number {
  const possible = possibleWeight(items);
  return possible > 0 ? earnedWeight(items) / possible : 0;
}

export type ReadinessBand = "Ready to stretch" | "On track" | "Start with foundations";

/** Readiness band for a weighted accuracy: >= 0.8 / >= 0.4 / below. */
export function readinessBand(accuracy: number): ReadinessBand {
  const acc = Number.isFinite(accuracy) ? Math.min(1, Math.max(0, accuracy)) : 0;
  if (acc >= 0.8) return "Ready to stretch";
  if (acc >= 0.4) return "On track";
  return "Start with foundations";
}

/**
 * Weakest subject = lowest weighted accuracy. Ties break deterministically
 * by earliest position in `subjectOrder` (the SUBJECTS order by default,
 * which is also the presentation order); subjects missing from that order
 * rank after all known ones, in first-appearance order. Raw correct counts
 * are deliberately NOT a secondary key: with two items per subject at
 * different difficulties, raw counts would reintroduce the difficulty-blind
 * bias weighted scoring removes. Non-finite accuracies are ignored; returns
 * null when no usable accuracy remains.
 */
export function weakestSubject(
  accuracies: Record<string, number>,
  subjectOrder: readonly string[] = SUBJECTS.map((s) => s.id),
): string | null {
  const finite = (id: string): boolean =>
    Object.prototype.hasOwnProperty.call(accuracies, id) && Number.isFinite(accuracies[id]!);
  const candidates = [
    ...subjectOrder.filter(finite),
    ...Object.keys(accuracies).filter((id) => !subjectOrder.includes(id) && finite(id)),
  ];
  let weakest: string | null = null;
  let weakestAcc = Infinity;
  for (const sid of candidates) {
    const acc = accuracies[sid]!;
    // Strict `<`: on a tie the earlier candidate in subject order stands.
    if (acc < weakestAcc) {
      weakestAcc = acc;
      weakest = sid;
    }
  }
  return weakest;
}
