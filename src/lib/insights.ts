import type { QuizAttempt, Topic } from "../types";
import {
  isDueForReview,
  masteryProbability,
  unmetPrerequisites,
  type LearnerModelState,
} from "./learner-model";

/**
 * IXL-style insight layer over Studium's own data (our brand, our calm):
 * per-topic mastery scores (0-100 SmartScore-style), "recommended next"
 * topics, trouble spots, and awards. Everything here is derived from the
 * student's existing quiz attempts and progress — no new tracking.
 */

/** Mastery score 0-100 for one topic from its attempts. <3 answers caps at 69. */
export function masteryScore(topicAttempts: QuizAttempt[]): number {
  if (!topicAttempts.length) return 0;
  const correct = topicAttempts.filter((a) => a.correct).length;
  const base = Math.round((correct / topicAttempts.length) * 100);
  return topicAttempts.length < 3 ? Math.min(base, 69) : base;
}

export interface TopicMastery {
  topicId: string;
  score: number;
  answered: number;
}

export function masteryByTopic(attempts: QuizAttempt[]): Map<string, TopicMastery> {
  const grouped = new Map<string, QuizAttempt[]>();
  for (const a of attempts) {
    const arr = grouped.get(a.topicId) ?? [];
    arr.push(a);
    grouped.set(a.topicId, arr);
  }
  const out = new Map<string, TopicMastery>();
  for (const [topicId, list] of grouped) {
    out.set(topicId, { topicId, score: masteryScore(list), answered: list.length });
  }
  return out;
}

/** Attempted topics scoring under 50 — IXL-style "trouble spots", weakest first. */
export function troubleSpots(attempts: QuizAttempt[], limit = 5): TopicMastery[] {
  return [...masteryByTopic(attempts).values()]
    .filter((m) => m.answered >= 1 && m.score < 50)
    .sort((a, b) => a.score - b.score || b.answered - a.answered)
    .slice(0, limit);
}

export interface Recommendation {
  topic: Topic;
  score: number;
  reason: string;
}

export interface RecommendInput {
  gradeTopicsOrdered: Topic[];
  attempts: QuizAttempt[];
  mastered: Set<string>;
  dueReviewTopicIds: string[];
  byId: (id: string) => Topic | undefined;
  /** Optional adaptive learner model (lib/learner-model.ts). When present,
   *  recommendations become prerequisite-aware and difficulty/forgetting-aware;
   *  when omitted, behaviour is exactly the legacy attempt-count logic. */
  learnerModel?: LearnerModelState;
  /** Clock override for decay-aware checks (tests). */
  now?: Date;
}

/**
 * "Recommended for you": trouble spots first (IXL's recommended skills),
 * then the next topic on the learning path, then topics with reviews due.
 */
export function recommendations(input: RecommendInput, limit = 3): Recommendation[] {
  const { gradeTopicsOrdered, attempts, mastered, dueReviewTopicIds, byId } = input;
  const mastery = masteryByTopic(attempts);
  const seen = new Set<string>();
  const out: Recommendation[] = [];
  const push = (topic: Topic | undefined, reason: string) => {
    if (!topic || seen.has(topic.id) || out.length >= limit) return;
    seen.add(topic.id);
    out.push({ topic, score: mastery.get(topic.id)?.score ?? 0, reason });
  };

  if (input.learnerModel) {
    const lm = input.learnerModel;
    const at = input.now ?? new Date();
    // 1) Weakest prerequisite-ready topics first (difficulty-aware probability,
    //    so three easy wins no longer hide a shaky topic).
    const weakReady = input.gradeTopicsOrdered
      .filter((t) => {
        const p = masteryProbability(lm, t.id, at);
        return p !== null && p < 0.65 && unmetPrerequisites(lm, t, at).length === 0;
      })
      .sort(
        (a, b) =>
          masteryProbability(lm, a.id, at)! - masteryProbability(lm, b.id, at)!,
      );
    for (const t of weakReady) push(t, "Needs another look");
    // 2) Unmet prerequisites of ANY weak topic — build the foundation first.
    for (const t of input.gradeTopicsOrdered) {
      const p = masteryProbability(lm, t.id, at);
      if (p === null || p >= 0.65) continue;
      for (const preId of unmetPrerequisites(lm, t, at)) push(byId(preId), "Build this first");
    }
    // 3) Topics decayed past their review interval (forgetting-aware).
    for (const t of input.gradeTopicsOrdered) {
      if (isDueForReview(lm, t.id, at)) push(t, "Due for review");
    }
  }

  for (const spot of troubleSpots(attempts, limit)) push(byId(spot.topicId), "Needs another look");

  const nextOnPath = gradeTopicsOrdered.find((t) => !mastered.has(t.id));
  push(nextOnPath, "Next on your path");

  for (const id of dueReviewTopicIds) push(byId(id), "Reviews due today");

  // Fill any remaining slots with the earliest unmastered grade topics.
  for (const t of gradeTopicsOrdered) {
    if (out.length >= limit) break;
    if (!mastered.has(t.id)) push(t, "Keep going");
  }
  return out;
}

export interface Award {
  id: string;
  label: string;
  detail: string;
  earned: boolean;
}

export function awardsFor(input: { xp: number; masteredCount: number; longestStreak: number }): Award[] {
  const { xp, masteredCount, longestStreak } = input;
  return [
    { id: "first-steps", label: "First Steps", detail: "Master your first topic", earned: masteredCount >= 1 },
    { id: "ten-topics", label: "Ten Exam-Ready", detail: "Master 10 topics", earned: masteredCount >= 10 },
    { id: "syllabus-sprint", label: "Syllabus Sprint", detail: "Master 25 topics", earned: masteredCount >= 25 },
    { id: "xp-100", label: "Getting Warm", detail: "Earn 100 XP", earned: xp >= 100 },
    { id: "xp-500", label: "Rising Scholar", detail: "Earn 500 XP", earned: xp >= 500 },
    { id: "xp-1500", label: "Top Scholar", detail: "Earn 1,500 XP", earned: xp >= 1500 },
    { id: "streak-3", label: "Three-Day Habit", detail: "Keep a 3-day streak", earned: longestStreak >= 3 },
    { id: "streak-7", label: "Week of Showing Up", detail: "Keep a 7-day streak", earned: longestStreak >= 7 },
  ];
}
