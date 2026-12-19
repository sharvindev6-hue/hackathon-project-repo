import type { PlanBlock, Topic } from "../types";
import { addDays, diffDays, todayDateOnly } from "./dates";

/**
 * The Studium study-plan engine.
 *
 * Topics must arrive in syllabus order (see orderSyllabusTopics in
 * data/curriculum.ts: prerequisites first, subjects interleaved by depth).
 * Each study day then follows one rhythm:
 *   - spaced reviews due today (+3d, +7d, +14d after a topic's practice day),
 *   - quiz practice for the topic learned on the previous study day,
 *   - learn the next new topic with whatever budget remains.
 * Sundays are light: due reviews only, no new topics. The day before an
 * exam is a full mock test; exam day itself is a 10-minute final skim.
 * Once every topic has been learned, remaining days rotate mixed practice
 * and mock tests so a long horizon never goes empty.
 */

let counter = 0;
const defaultId = (): string =>
  `plan-${Date.now()}-${(counter += 1)}-${Math.random().toString(36).slice(2, 8)}`;

const dayOfWeek = (date: string): number => new Date(`${date}T12:00:00`).getDay();

/** Per-topic adaptive signal (from lib/learner-model.ts), keyed by topic id. */
export interface PlanMastery {
  /** Decayed P(correct on a medium item), 0..1. */
  probability: number;
}

export interface BuildPlanInput {
  topics: Topic[];
  days: number;
  minutesPerDay: number;
  examDate?: string | null;
  startDate?: string;
  makeId?: () => string;
  /**
   * Optional learner-model probabilities. When provided, the plan adapts:
   * already-mastered topics (p >= 0.8) are not re-taught as new learning,
   * review spacing tightens for fragile topics and stretches for secure
   * ones, and exhausted-syllabus rotation starts from the weakest topic.
   * Omitting it preserves the classic fixed rhythm exactly.
   */
  mastery?: ReadonlyMap<string, PlanMastery>;
}

/** Review offsets (days) by current mastery probability. Shared spacing owner. */
export function reviewOffsets(mastery: ReadonlyMap<string, PlanMastery> | undefined, topicId: string): number[] {
  const raw = mastery?.get(topicId)?.probability;
  // Untrusted input: non-finite/non-number means unknown mastery -> default
  // spacing (never the maximum spacing that NaN comparisons would fall into).
  if (typeof raw !== "number" || !Number.isFinite(raw)) return [3, 7, 14];
  const p = Math.min(1, Math.max(0, raw));
  if (p < 0.4) return [1, 3, 7];
  if (p < 0.65) return [3, 7, 14];
  return [7, 14, 30];
}

export function buildStudyPlan(opts: BuildPlanInput): PlanBlock[] {
  const makeId = opts.makeId ?? defaultId;
  const topics = opts.topics;
  const start = opts.startDate ?? todayDateOnly();
  const minutes = Math.max(5, Math.round(opts.minutesPerDay));
  const examDate = opts.examDate || null;
  let totalDays = Math.max(1, Math.min(180, Math.round(opts.days) || 1));
  if (examDate) {
    const span = diffDays(examDate, start) + 1;
    if (span >= 1) totalDays = Math.min(180, span);
  }
  const endDate = addDays(start, totalDays - 1);

  const blocks: PlanBlock[] = [];
  const push = (date: string, title: string, topic: Topic, mins: number, kind: PlanBlock["kind"]) => {
    if (mins <= 0) return;
    blocks.push({
      id: makeId(), date, title,
      subjectId: topic.subjectId, topicId: topic.id,
      minutes: Math.round(mins), kind, status: "todo",
    });
  };

  // With a learner model, mastered topics leave the learn queue (they are
  // maintained through reviews/rotation instead of being re-learned).
  const mastery = opts.mastery;
  const learnQueue = mastery
    ? topics.filter((t) => (mastery.get(t.id)?.probability ?? 0) < 0.8)
    : topics;
  const rotationList = mastery
    ? [...topics].sort(
        (a, b) => (mastery.get(a.id)?.probability ?? 0.5) - (mastery.get(b.id)?.probability ?? 0.5),
      )
    : topics;

  const reviewsDue = new Map<string, Topic[]>();
  const scheduleReviews = (practiceDate: string, topic: Topic) => {
    for (const offset of reviewOffsets(mastery, topic.id)) {
      const d = addDays(practiceDate, offset);
      if (d > endDate) continue;
      const arr = reviewsDue.get(d) ?? [];
      arr.push(topic);
      reviewsDue.set(d, arr);
    }
  };

  let nextTopic = 0;
  let pendingPractice: Topic | null = null;
  let rotation = 0;
  const rotateTopic = (): Topic | undefined =>
    rotationList.length ? rotationList[(rotation += 1) % rotationList.length] : undefined;

  for (let d = 0; d < totalDays; d++) {
    const date = addDays(start, d);
    const isExamDay = examDate !== null && date === examDate;
    const isMockEve = examDate !== null && date === addDays(examDate, -1) && totalDays >= 3;

    if (isExamDay) {
      const t = topics[topics.length - 1];
      if (t) push(date, `Exam day — final skim: ${t.title}`, t, 10, "test");
      continue;
    }
    if (isMockEve) {
      const t = topics[0];
      if (t) {
        push(date, "Mock test — mixed syllabus review", t, minutes, "test");
        push(date, "Light review of the trickiest cards", topics[Math.min(1, topics.length - 1)] ?? t, Math.max(5, Math.round(minutes / 3)), "review");
      }
      continue;
    }

    const due = reviewsDue.get(date) ?? [];
    const isSunday = dayOfWeek(date) === 0;

    if (isSunday) {
      if (due.length && topics.length) {
        push(date, `Spaced review — ${due[0]!.title}${due.length > 1 ? ` +${due.length - 1} more` : ""}`,
          due[0]!, Math.min(15, minutes, 5 + 5 * due.length), "review");
      }
      continue;
    }

    let used = 0;
    if (due.length && topics.length) {
      const mins = Math.min(15, minutes, Math.max(5, Math.round(minutes * 0.25)) + 3 * (due.length - 1));
      push(date, `Spaced review — ${due[0]!.title}${due.length > 1 ? ` +${due.length - 1} more` : ""}`, due[0]!, mins, "review");
      used += mins;
    }

    if (pendingPractice) {
      const mins = Math.max(4, Math.round(minutes * 0.35));
      push(date, `Quiz practice — ${pendingPractice.title}`, pendingPractice, mins, "practice");
      scheduleReviews(date, pendingPractice);
      used += mins;
      pendingPractice = null;
    }

    const remaining = minutes - used;
    if (remaining >= 4 && nextTopic < learnQueue.length) {
      const t = learnQueue[nextTopic]!;
      nextTopic += 1;
      push(date, `Learn — ${t.title}`, t, remaining, "learn");
      pendingPractice = t;
    } else if (remaining >= 4 && topics.length) {
      // Syllabus exhausted: rotate mixed practice / mock content instead.
      const t = rotateTopic()!;
      const isMock = rotation % 3 === 0;
      push(date, isMock ? "Mixed mock test — syllabus sampler" : `Quiz practice — ${t.title}`,
        t, remaining, isMock ? "test" : "practice");
      if (!isMock) scheduleReviews(date, t);
    }
  }
  return blocks;
}
