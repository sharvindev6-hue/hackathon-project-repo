/**
 * The adaptive learner model — Studium's per-student "learning background".
 *
 * Why this exists: until now every student got the same quiz experience —
 * `startQuiz` shuffled the whole pool and took 8, ignoring difficulty,
 * history and mastery entirely. This module builds a genuine student model
 * from question performance and drives three adaptive decisions:
 *
 *   1. WHICH topic to practise next   (weakest, prerequisite-ready, due-for-review)
 *   2. WHICH difficulty to serve      (target ~70% success: challenge without overwhelm,
 *                                      diagnosed at medium for unseen topics, eased after
 *                                      errors, stretched after a correct streak)
 *   3. WHICH exact question           (unseen first, then least-recently-seen)
 *
 * Model choice (deliberately boring, explainable, offline):
 * - Per-topic (skill) ability `theta` on a logit scale, updated Elo-style:
 *   expected = sigmoid(theta - itemDifficulty), theta += K*(outcome-expected),
 *   with K shrinking as evidence accumulates. A correct answer on a hard item
 *   moves theta more than one on an easy item; a slip on an easy item costs
 *   more than a miss on a hard one. This is the Rasch/Elo family — the same
 *   idea behind chess ratings and most CAT-lite engines — chosen over full
 *   IRT/BKT because it handles item difficulty natively, needs no fitted
 *   population parameters, and every number can be explained to a student.
 * - `evidence` (discounted observation count) drives confidence: mastery
 *   claims need both high probability AND enough evidence, so one lucky
 *   guess can never mark a topic mastered.
 * - Forgetting: ability decays toward the prior (theta=0) with a 45-day
 *   half-life measured from the topic's last attempt; evidence decays more
 *   slowly (120-day half-life). Decay is applied lazily on read/update, so
 *   a topic mastered in September is honestly "due for review" in December.
 * - Prerequisite awareness: a topic whose direct prerequisites are not yet
 *   secure is deprioritised (not hidden — a topic-specific quiz still works),
 *   and surfaces as "blocked by X" in summaries/recommendations.
 *
 * Everything here is pure and deterministic given an injected clock/rng.
 * State is a plain JSON object (versioned) persisted by the store; when it
 * is absent or corrupt it is rebuilt by replaying the attempt history
 * (`buildLearnerModel`), which is also how existing students migrate.
 */
import type { Question, QuizAttempt, Topic } from "../types";

/** Difficulty bands already used across Studium (Question.difficulty). */
export type Difficulty = 1 | 2 | 3;

/** Item difficulty on the logit scale: d1 easier than even odds, d3 harder. */
export const DIFFICULTY_LOGIT: Record<Difficulty, number> = { 1: -0.9, 2: 0, 3: 0.9 };

/** Target success probability for served items (desirable-difficulty zone). */
export const TARGET_SUCCESS = 0.7;

const THETA_MAX = 4;
const FORGET_HALF_LIFE_DAYS = 45;
const EVIDENCE_HALF_LIFE_DAYS = 120;
const MAX_DELTA = 0.9;

const clamp = (v: number, lo: number, hi: number): number =>
  Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo;

export function clampDifficulty(value: number): Difficulty {
  if (!Number.isFinite(value)) return 2;
  const c = Math.min(3, Math.max(1, Math.round(value)));
  return c === 1 ? 1 : c === 3 ? 3 : 2;
}

export const sigmoid = (x: number): number => 1 / (1 + Math.exp(-clamp(x, -30, 30)));
export const logit = (p: number): number => {
  const c = clamp(p, 0.02, 0.98);
  return Math.log(c / (1 - c));
};

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

export interface DifficultyRecord {
  seen: number;
  correct: number;
}

export interface TopicSkillState {
  topicId: string;
  /** Subject the topic belongs to, when known from the served question/attempt. */
  subjectId?: string;
  /** Logit ability: 0 = even odds on a difficulty-2 item. */
  theta: number;
  /** Discounted effective observations (confidence driver). */
  evidence: number;
  seen: number;
  correct: number;
  streakCorrect: number;
  streakWrong: number;
  lastQuestionId: string | null;
  lastSeenAt: string | null; // ISO timestamp
  byDifficulty: Record<string, DifficultyRecord>;
  /** EMA of response latency in ms (fluency signal only — never feeds mastery). */
  latencyEmaMs: number | null;
}

export interface LearnerModelState {
  version: 1;
  skills: Record<string, TopicSkillState>;
  totalAttempts: number;
  updatedAt: string | null;
}

export const emptyLearnerModel = (): LearnerModelState => ({
  version: 1,
  skills: {},
  totalAttempts: 0,
  updatedAt: null,
});

const freshSkill = (topicId: string): TopicSkillState => ({
  topicId,
  theta: 0,
  evidence: 0,
  seen: 0,
  correct: 0,
  streakCorrect: 0,
  streakWrong: 0,
  lastQuestionId: null,
  lastSeenAt: null,
  byDifficulty: {},
  latencyEmaMs: null,
});

export function cloneLearnerModel(m: LearnerModelState): LearnerModelState {
  const skills: Record<string, TopicSkillState> = {};
  for (const [id, s] of Object.entries(m.skills)) {
    skills[id] = { ...s, byDifficulty: { ...s.byDifficulty } };
  }
  return { version: 1, skills, totalAttempts: m.totalAttempts, updatedAt: m.updatedAt };
}

// ---------------------------------------------------------------------------
// Forgetting (lazy decay toward the prior)
// ---------------------------------------------------------------------------

function gapDays(lastSeenAt: string | null, at: Date): number {
  if (!lastSeenAt) return 0;
  const t = Date.parse(lastSeenAt);
  if (!Number.isFinite(t)) return 0;
  return Math.max(0, (at.getTime() - t) / 86_400_000);
}

/** Decay factors for a given idle gap: theta half-life 45d, evidence 120d. */
export function decayFactors(gap: number): { theta: number; evidence: number } {
  const g = Math.max(0, Number.isFinite(gap) ? gap : 0);
  return {
    theta: Math.pow(0.5, g / FORGET_HALF_LIFE_DAYS),
    evidence: Math.pow(0.5, g / EVIDENCE_HALF_LIFE_DAYS),
  };
}

/**
 * The skill as it effectively stands at `at` (forgetting applied), without
 * mutating the stored state. Returns null for a never-seen topic.
 */
export function effectiveSkill(
  skill: TopicSkillState | undefined,
  at: Date = new Date(),
): TopicSkillState | null {
  if (!skill || skill.seen === 0) return skill ?? null;
  const f = decayFactors(gapDays(skill.lastSeenAt, at));
  if (f.theta >= 0.999 && f.evidence >= 0.999) return skill;
  return {
    ...skill,
    theta: skill.theta * f.theta,
    evidence: skill.evidence * f.evidence,
  };
}

/** P(correct) on a difficulty-2 item right now; null when never attempted. */
export function masteryProbability(
  model: LearnerModelState,
  topicId: string,
  at: Date = new Date(),
): number | null {
  const s = effectiveSkill(model.skills[topicId], at);
  return s && s.seen > 0 ? sigmoid(s.theta) : null;
}

/** Confidence in the estimate: 0 unseen → ~0.95 after a dozen observations. */
export function skillConfidence(skill: TopicSkillState | undefined, at: Date = new Date()): number {
  const s = effectiveSkill(skill, at);
  if (!s || s.seen === 0) return 0;
  return 1 - Math.exp(-s.evidence / 4);
}

export type MasteryLevel = "not-started" | "emerging" | "developing" | "secure" | "mastered";

export const MASTERY_LABEL: Record<MasteryLevel, string> = {
  "not-started": "Not started",
  emerging: "Just starting",
  developing: "Developing",
  secure: "Secure",
  mastered: "Mastered",
};

/**
 * Mastery level from probability + evidence (+ at least one medium/hard
 * success for "mastered", so three lucky easy guesses cannot fake it).
 */
export function masteryLevel(
  model: LearnerModelState,
  topicId: string,
  at: Date = new Date(),
): MasteryLevel {
  const s = effectiveSkill(model.skills[topicId], at);
  if (!s || s.seen === 0) return "not-started";
  const p = sigmoid(s.theta);
  if (p >= 0.8 && s.evidence >= 3.5 && s.seen >= 4) {
    const hardOrMedCorrect =
      (s.byDifficulty["2"]?.correct ?? 0) + (s.byDifficulty["3"]?.correct ?? 0);
    if (hardOrMedCorrect >= 1) return "mastered";
  }
  if (p >= 0.65 && s.seen >= 3) return "secure";
  if (p >= 0.4) return "developing";
  return "emerging";
}

// ---------------------------------------------------------------------------
// Update (Elo-style, difficulty-aware)
// ---------------------------------------------------------------------------

export interface OutcomeInput {
  topicId: string;
  subjectId?: string;
  difficulty: number;
  correct: boolean;
  questionId?: string;
  at?: Date;
  latencyMs?: number;
}

/** Step size: starts keen, settles as evidence grows (floor keeps adapting). */
export function stepK(evidence: number): number {
  return Math.max(0.15, 1.5 / (1 + Math.max(0, evidence) / 6));
}

/**
 * Record one answered question into the model (mutates and returns `model`
 * for chaining; callers that need immutability pass a clone). Forgetting is
 * applied first, so a rusty topic must re-prove itself.
 */
export function recordOutcome(model: LearnerModelState, input: OutcomeInput): LearnerModelState {
  const at = input.at ?? new Date();
  const d = clampDifficulty(input.difficulty);
  const current = effectiveSkill(model.skills[input.topicId], at);
  const s: TopicSkillState = current ? { ...current, byDifficulty: { ...current.byDifficulty } } : freshSkill(input.topicId);
  if (input.subjectId) s.subjectId = input.subjectId;

  const expected = sigmoid(s.theta - DIFFICULTY_LOGIT[d]);
  const delta = clamp(stepK(s.evidence) * ((input.correct ? 1 : 0) - expected), -MAX_DELTA, MAX_DELTA);
  s.theta = clamp(s.theta + delta, -THETA_MAX, THETA_MAX);
  s.evidence += 1;
  s.seen += 1;
  if (input.correct) {
    s.correct += 1;
    s.streakCorrect += 1;
    s.streakWrong = 0;
  } else {
    s.streakWrong += 1;
    s.streakCorrect = 0;
  }
  const key = String(d);
  const rec = s.byDifficulty[key] ?? { seen: 0, correct: 0 };
  rec.seen += 1;
  if (input.correct) rec.correct += 1;
  s.byDifficulty[key] = rec;
  if (input.questionId) s.lastQuestionId = input.questionId;
  s.lastSeenAt = at.toISOString();
  if (input.latencyMs !== undefined && Number.isFinite(input.latencyMs) && input.latencyMs > 0) {
    s.latencyEmaMs = s.latencyEmaMs === null ? input.latencyMs : 0.7 * s.latencyEmaMs + 0.3 * input.latencyMs;
  }

  model.skills[input.topicId] = s;
  model.totalAttempts += 1;
  model.updatedAt = at.toISOString();
  return model;
}

/**
 * Seed a topic's prior (e.g. from a Placement Check subject accuracy):
 * nudges theta toward logit(accuracy) with a small, easily-overridden
 * evidence weight — real attempts dominate within a few questions.
 */
export function seedTopicPrior(
  model: LearnerModelState,
  topicId: string,
  accuracy: number,
  evidenceWeight = 0.75,
): LearnerModelState {
  if (!Number.isFinite(accuracy)) return model;
  const existing = model.skills[topicId];
  if (existing && existing.seen > 0) return model; // real evidence always wins
  const s = existing ? { ...existing } : freshSkill(topicId);
  s.theta = clamp(logit(accuracy) * 0.7, -THETA_MAX, THETA_MAX);
  s.evidence = Math.max(s.evidence, evidenceWeight);
  model.skills[topicId] = s;
  return model;
}

// ---------------------------------------------------------------------------
// Rebuild / migrate from attempt history
// ---------------------------------------------------------------------------

export interface BuildModelOptions {
  /** Difficulty lookup for an attempt's question (defaults to 2 when unknown). */
  difficultyFor?: (questionId: string) => number | undefined;
  /** Per-topic priors (0..1 accuracies) applied before replay for unseen topics. */
  topicPriors?: Record<string, number>;
  at?: Date;
}

/**
 * Rebuild a learner model by replaying attempts in chronological order.
 * Deterministic: the same history always yields the same model — the store
 * uses this to migrate existing students and to recover from corrupt state.
 */
export function buildLearnerModel(
  attempts: readonly QuizAttempt[],
  opts: BuildModelOptions = {},
): LearnerModelState {
  const model = emptyLearnerModel();
  if (opts.topicPriors) {
    for (const [topicId, acc] of Object.entries(opts.topicPriors)) seedTopicPrior(model, topicId, acc);
  }
  const ordered = [...attempts].sort((a, b) => a.answeredAt.localeCompare(b.answeredAt));
  for (const a of ordered) {
    const at = new Date(a.answeredAt);
    recordOutcome(model, {
      topicId: a.topicId,
      subjectId: a.subjectId || undefined,
      difficulty: a.difficulty ?? opts.difficultyFor?.(a.questionId) ?? 2,
      correct: a.correct,
      questionId: a.questionId,
      at: Number.isNaN(at.getTime()) ? (opts.at ?? new Date()) : at,
      latencyMs: a.latencyMs,
    });
  }
  return model;
}

/** Validate untrusted persisted JSON; returns null when unusable. */
export function sanitizeLearnerModel(raw: unknown): LearnerModelState | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (o.version !== 1 || !o.skills || typeof o.skills !== "object" || Array.isArray(o.skills)) return null;
  const skills: Record<string, TopicSkillState> = {};
  const num = (v: unknown, fb: number, lo: number, hi: number): number => {
    const n = typeof v === "number" ? v : Number(v);
    return Number.isFinite(n) ? clamp(n, lo, hi) : fb;
  };
  for (const [topicId, rawSkill] of Object.entries(o.skills as Record<string, unknown>)) {
    if (!rawSkill || typeof rawSkill !== "object") continue;
    const r = rawSkill as Record<string, unknown>;
    const byDifficulty: Record<string, DifficultyRecord> = {};
    if (r.byDifficulty && typeof r.byDifficulty === "object" && !Array.isArray(r.byDifficulty)) {
      for (const [k, v] of Object.entries(r.byDifficulty as Record<string, unknown>)) {
        if (!v || typeof v !== "object") continue;
        const rec = v as Record<string, unknown>;
        byDifficulty[k] = {
          seen: Math.floor(num(rec.seen, 0, 0, 100000)),
          correct: Math.floor(num(rec.correct, 0, 0, 100000)),
        };
      }
    }
    const skill: TopicSkillState = {
      topicId,
      theta: num(r.theta, 0, -THETA_MAX, THETA_MAX),
      evidence: num(r.evidence, 0, 0, 100000),
      seen: Math.floor(num(r.seen, 0, 0, 100000)),
      correct: Math.floor(num(r.correct, 0, 0, 100000)),
      streakCorrect: Math.floor(num(r.streakCorrect, 0, 0, 100000)),
      streakWrong: Math.floor(num(r.streakWrong, 0, 0, 100000)),
      subjectId: typeof r.subjectId === "string" ? r.subjectId : undefined,
      lastQuestionId: typeof r.lastQuestionId === "string" ? r.lastQuestionId : null,
      lastSeenAt: typeof r.lastSeenAt === "string" && !Number.isNaN(Date.parse(r.lastSeenAt)) ? r.lastSeenAt : null,
      byDifficulty,
      latencyEmaMs:
        r.latencyEmaMs === null || r.latencyEmaMs === undefined
          ? null
          : num(r.latencyEmaMs, 0, 0, 3_600_000) || null,
    };
    skills[topicId] = skill;
    if (Object.keys(skills).length >= 1000) break;
  }
  return {
    version: 1,
    skills,
    totalAttempts: Math.floor(num(o.totalAttempts, 0, 0, 1e9)),
    updatedAt: typeof o.updatedAt === "string" ? o.updatedAt : null,
  };
}

// ---------------------------------------------------------------------------
// Prerequisites
// ---------------------------------------------------------------------------

export function topicMap(topics: readonly Topic[]): Map<string, Topic> {
  return new Map(topics.map((t) => [t.id, t]));
}

/** Direct prerequisites that are not yet secure at `at`. */
export function unmetPrerequisites(
  model: LearnerModelState,
  topic: Topic,
  at: Date = new Date(),
): string[] {
  const out: string[] = [];
  for (const pre of topic.prereq ?? []) {
    const level = masteryLevel(model, pre, at);
    if (level !== "secure" && level !== "mastered") out.push(pre);
  }
  return out;
}

/** 0..1 readiness: own probability capped by the weakest prerequisite. */
export function topicReadiness(
  model: LearnerModelState,
  topic: Topic,
  at: Date = new Date(),
): number {
  let r = masteryProbability(model, topic.id, at) ?? 0.5;
  for (const pre of topic.prereq ?? []) {
    r = Math.min(r, masteryProbability(model, pre, at) ?? 0.5);
  }
  return r;
}

// ---------------------------------------------------------------------------
// Difficulty targeting
// ---------------------------------------------------------------------------

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  1: "Foundations",
  2: "Core",
  3: "Stretch",
};

/**
 * Difficulty to serve for a skill: aim at TARGET_SUCCESS, eased after
 * repeated errors and stretched after a correct streak. Unseen skills open
 * at difficulty 2 (maximum information — like the Placement Check).
 */
export function targetDifficulty(
  skill: TopicSkillState | undefined,
  opts: { at?: Date; sessionStreakWrong?: number; sessionStreakCorrect?: number } = {},
): Difficulty {
  const s = effectiveSkill(skill, opts.at ?? new Date());
  if (!s || s.seen === 0) return 2;
  let ideal = s.theta - logit(TARGET_SUCCESS);
  const wrong = Math.max(opts.sessionStreakWrong ?? 0, s.streakWrong >= 2 ? 1 : 0);
  const right = Math.max(opts.sessionStreakCorrect ?? 0, s.streakCorrect >= 3 ? 1 : 0);
  if (wrong >= 2) ideal -= 0.9;
  if (right >= 3) ideal += 0.9;
  let best: Difficulty = 1;
  let bestDist = Infinity;
  for (const d of [1, 2, 3] as Difficulty[]) {
    const dist = Math.abs(DIFFICULTY_LOGIT[d] - ideal);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// Next-question selection (the adaptive policy)
// ---------------------------------------------------------------------------

export interface SelectionOptions {
  at?: Date;
  rng?: () => number;
  /** Question ids already served this session (excluded unless pool empties). */
  excludeQuestionIds?: ReadonlySet<string>;
  /** Question ids ever attempted, oldest-first history for anti-repeat. */
  seenQuestionIds?: ReadonlyMap<string, number>;
  /** Topic served most recently this session (spread penalty). */
  lastTopicId?: string | null;
  sessionStreakWrong?: number;
  sessionStreakCorrect?: number;
  topicsById?: ReadonlyMap<string, Topic>;
  targetSuccess?: number;
}

function shuffleWith<T>(items: readonly T[], rng: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * Priority for practising a topic right now (higher = serve sooner):
 * need (1 - p) + exploration bonus for the unknown, discounted when a
 * prerequisite is unmet or the topic was just served, boosted when a
 * previously secure topic has decayed below comfortable recall.
 */
export function topicPriority(
  model: LearnerModelState,
  topic: Topic,
  opts: SelectionOptions = {},
): number {
  const at = opts.at ?? new Date();
  const s = effectiveSkill(model.skills[topic.id], at);
  const p = s && s.seen > 0 ? sigmoid(s.theta) : 0.5;
  const confidence = skillConfidence(s ?? undefined, at);
  let score = Math.max(0.08, 1 - p) + 0.35 * (1 - confidence);
  // Demonstrated weakness (seen, probability below chance) outranks pure
  // exploration of an unseen topic: rebuild the known trouble spot first.
  if (s && s.seen > 0 && p < 0.5) score += 0.2;

  const unmet = unmetPrerequisites(model, topic, at);
  if (unmet.length) score *= 0.35;

  // Decayed-but-once-secure topics are due a refresher before they crumble.
  if (s && s.seen > 0 && (s.correct >= 3 || s.evidence >= 3)) {
    const gap = gapDays(s.lastSeenAt, at);
    if (gap > 14 && p < 0.8) score += 0.25;
  }

  if (opts.lastTopicId && opts.lastTopicId === topic.id) score *= 0.55;
  return score;
}

/**
 * Pick the next question for this student: weakest ready topic first
 * (with exploration, prerequisite and spacing adjustments), difficulty at
 * the student's current edge, unseen questions preferred, least-recently
 * seen otherwise. Falls back gracefully on tiny pools (single-topic quizzes).
 */
export function selectNextQuestion(
  pool: readonly Question[],
  model: LearnerModelState,
  opts: SelectionOptions = {},
): Question | undefined {
  if (!pool.length) return undefined;
  const rng = opts.rng ?? Math.random;
  const at = opts.at ?? new Date();
  const excluded = opts.excludeQuestionIds ?? new Set<string>();

  let candidates = pool.filter((q) => !excluded.has(q.id));
  if (!candidates.length) candidates = [...pool];

  // Group by topic, score topics, pick the winner (jittered argmax).
  const byTopic = new Map<string, Question[]>();
  for (const q of candidates) {
    const arr = byTopic.get(q.topicId) ?? [];
    arr.push(q);
    byTopic.set(q.topicId, arr);
  }
  const topicsById = opts.topicsById;
  let bestTopicId: string | null = null;
  let bestScore = -Infinity;
  for (const topicId of byTopic.keys()) {
    const topic =
      topicsById?.get(topicId) ??
      ({ id: topicId, subjectId: byTopic.get(topicId)![0]!.subjectId, prereq: [] } as unknown as Topic);
    const score = topicPriority(model, topic, { ...opts, at }) * (0.92 + 0.16 * rng());
    if (score > bestScore) {
      bestScore = score;
      bestTopicId = topicId;
    }
  }
  const topicQuestions = byTopic.get(bestTopicId!)!;

  // Difficulty at the student's edge for this topic.
  const skill = model.skills[bestTopicId!];
  const want = targetDifficulty(skill, {
    at,
    sessionStreakWrong: opts.sessionStreakWrong,
    sessionStreakCorrect: opts.sessionStreakCorrect,
  });
  const minDist = Math.min(...topicQuestions.map((q) => Math.abs(q.difficulty - want)));
  let tier = topicQuestions.filter((q) => Math.abs(q.difficulty - want) === minDist);

  // Unseen first, then least-recently-seen; rng breaks ties inside a tier.
  const seenMap = opts.seenQuestionIds;
  const unseen = tier.filter((q) => !seenMap?.has(q.id));
  if (unseen.length) tier = unseen;
  if (tier.length > 1 && seenMap) {
    const oldest = Math.min(...tier.map((q) => seenMap.get(q.id) ?? -1));
    const leastRecent = tier.filter((q) => (seenMap.get(q.id) ?? -1) === oldest);
    if (leastRecent.length) tier = leastRecent;
  }
  return shuffleWith(tier, rng)[0];
}

// ---------------------------------------------------------------------------
// Review scheduling + learner summary ("learning background")
// ---------------------------------------------------------------------------

/**
 * Days until this topic should be revisited, from its decayed probability
 * and evidence: fragile knowledge returns tomorrow, secure knowledge in
 * ~10 days, mastered knowledge in ~3 weeks (then forgetting re-tests it).
 * Null when never attempted.
 */
export function reviewIntervalDays(
  model: LearnerModelState,
  topicId: string,
  at: Date = new Date(),
): number | null {
  const s = effectiveSkill(model.skills[topicId], at);
  if (!s || s.seen === 0) return null;
  const p = sigmoid(s.theta);
  if (s.streakWrong >= 2 || p < 0.4) return 1;
  if (p < 0.65) return 3;
  if (p < 0.85) return 10;
  return 21;
}

/**
 * Decay-adjusted mastery probabilities for the given topics (seen topics only),
 * shaped for consumers like the study-plan engine (lib/plan.ts `mastery`).
 */
export function masteryMapForTopics(
  model: LearnerModelState,
  topicIds: readonly string[],
  at: Date = new Date(),
): Map<string, { probability: number }> {
  const out = new Map<string, { probability: number }>();
  for (const id of topicIds) {
    const p = masteryProbability(model, id, at);
    if (p !== null) out.set(id, { probability: p });
  }
  return out;
}

/** True when a seen topic is due for review at `at` (interval elapsed & decayed). */
export function isDueForReview(
  model: LearnerModelState,
  topicId: string,
  at: Date = new Date(),
): boolean {
  const s = model.skills[topicId];
  if (!s || s.seen === 0) return false;
  const interval = reviewIntervalDays(model, topicId, at);
  if (interval === null) return false;
  return gapDays(s.lastSeenAt, at) >= interval;
}

export interface SubjectBackground {
  subjectId: string;
  /** Evidence-weighted mean P(correct) over seen topics (0..1), null if none seen. */
  probability: number | null;
  seenTopics: number;
  masteredTopics: number;
  weakestTopicId: string | null;
}

export interface LearnerSummary {
  totalAttempts: number;
  topicsSeen: number;
  topicsMastered: number;
  topicsSecure: number;
  /** Evidence-weighted overall P(correct on a medium item), null before any attempt. */
  overallProbability: number | null;
  subjects: Record<string, SubjectBackground>;
  /** Seen topics sorted weakest-first (probability, then confidence). */
  weakestTopics: { topicId: string; probability: number; level: MasteryLevel }[];
  /** Secure/mastered topics whose interval has elapsed (forgetting at work). */
  dueForReview: string[];
  /** Topics blocked by an unmet prerequisite, most-ready first. */
  blockedTopics: string[];
}

export function summarizeLearner(
  model: LearnerModelState,
  opts: { at?: Date; topicsById?: ReadonlyMap<string, Topic> } = {},
): LearnerSummary {
  const at = opts.at ?? new Date();
  const topicsById = opts.topicsById;
  const subjectOf = (skill: TopicSkillState): string =>
    skill.subjectId ?? topicsById?.get(skill.topicId)?.subjectId ?? "";

  const subjects: Record<string, SubjectBackground> = {};
  const ensure = (sid: string): SubjectBackground => {
    let b = subjects[sid];
    if (!b) {
      b = { subjectId: sid, probability: null, seenTopics: 0, masteredTopics: 0, weakestTopicId: null };
      subjects[sid] = b;
    }
    return b;
  };

  let wSum = 0;
  let wTotal = 0;
  let topicsMastered = 0;
  let topicsSecure = 0;
  const weakestTopics: LearnerSummary["weakestTopics"] = [];
  const dueForReview: string[] = [];
  const blockedTopics: string[] = [];

  // Per-subject evidence-weighted accumulation needs a second pass structure.
  const subjAcc = new Map<string, { weighted: number; weights: number; weakestP: number }>();

  for (const skill of Object.values(model.skills)) {
    const eff = effectiveSkill(skill, at);
    if (!eff || eff.seen === 0) continue;
    const p = sigmoid(eff.theta);
    const w = Math.max(0.25, eff.evidence);
    wSum += p * w;
    wTotal += w;
    const level = masteryLevel(model, skill.topicId, at);
    if (level === "mastered") topicsMastered += 1;
    if (level === "secure" || level === "mastered") topicsSecure += 1;
    weakestTopics.push({ topicId: skill.topicId, probability: p, level });
    if (isDueForReview(model, skill.topicId, at)) dueForReview.push(skill.topicId);

    const sid = subjectOf(skill);
    if (sid) {
      const b = ensure(sid);
      b.seenTopics += 1;
      if (level === "mastered") b.masteredTopics += 1;
      const acc = subjAcc.get(sid) ?? { weighted: 0, weights: 0, weakestP: Infinity };
      acc.weighted += p * w;
      acc.weights += w;
      if (p < acc.weakestP) {
        acc.weakestP = p;
        b.weakestTopicId = skill.topicId;
      }
      subjAcc.set(sid, acc);
    }

    const topic = topicsById?.get(skill.topicId);
    if (topic && unmetPrerequisites(model, topic, at).length) blockedTopics.push(skill.topicId);
  }

  for (const [sid, acc] of subjAcc) {
    const b = subjects[sid]!;
    b.probability = acc.weights > 0 ? acc.weighted / acc.weights : null;
  }

  weakestTopics.sort(
    (a, b) =>
      a.probability - b.probability ||
      (skillConfidence(model.skills[b.topicId], at) - skillConfidence(model.skills[a.topicId], at)),
  );
  dueForReview.sort((a, b) => a.localeCompare(b));
  blockedTopics.sort((a, b) => a.localeCompare(b));

  const seenTopics = weakestTopics.length;
  return {
    totalAttempts: model.totalAttempts,
    topicsSeen: seenTopics,
    topicsMastered,
    topicsSecure,
    overallProbability: wTotal > 0 ? wSum / wTotal : null,
    subjects,
    weakestTopics: weakestTopics.slice(0, 10),
    dueForReview,
    blockedTopics,
  };
}
