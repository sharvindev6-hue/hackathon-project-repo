import type { QuizAttempt, Topic } from "../types";

/**
 * Learning-path logic (Duolingo-style planned learning over the Ontario
 * syllabus): prerequisite unlocking, XP leagues, and daily quests derived
 * from today's quiz attempts. Quiz XP mirrors the store: +10 correct, +2 wrong.
 */

export const XP_CORRECT = 10;
export const XP_WRONG = 0; // wrong answers earn no XP - guessing cannot farm quests/leagues
export const QUEST_BONUS_XP = 50;

/** Prerequisites of `topic` that are inside this grade's topic set. */
export function gradePrereqs(topic: Topic, gradeTopicIds: Set<string>): string[] {
  return (topic.prereq ?? []).filter((p) => gradeTopicIds.has(p) && p !== topic.id);
}

/** Unfinished in-grade prerequisites blocking `topic`. */
export function blockingPrereqs(topic: Topic, gradeTopicIds: Set<string>, mastered: Set<string>): string[] {
  return gradePrereqs(topic, gradeTopicIds).filter((p) => !mastered.has(p));
}

/** A topic is playable when every in-grade prerequisite is mastered. */
export function topicUnlocked(topic: Topic, gradeTopicIds: Set<string>, mastered: Set<string>): boolean {
  return blockingPrereqs(topic, gradeTopicIds, mastered).length === 0;
}

/**
 * Stable topological order for one path list (e.g. a grade x subject):
 * repeatedly take the earliest remaining topic whose in-list prerequisites
 * are already placed. Prerequisites outside the list are ignored, as in
 * `gradePrereqs` / `orderSyllabusTopics`. Unlike depth-bucket ordering,
 * topics that are ready keep their input order, so a registry-ordered
 * input (the new G7-G12 math topics) keeps its teaching sequence among
 * independent branches while prerequisites still always come first.
 * If the remainder forms a cycle, it is appended in input order rather
 * than dropped — unlocking still gates those topics, ordering must not
 * hide them. The input array is not mutated.
 */
export function orderPathTopics(topics: Topic[]): Topic[] {
  const ids = new Set(topics.map((t) => t.id));
  const placed = new Set<string>();
  const remaining = [...topics];
  const out: Topic[] = [];
  while (remaining.length > 0) {
    const idx = remaining.findIndex((t) => gradePrereqs(t, ids).every((p) => placed.has(p)));
    if (idx === -1) {
      out.push(...remaining);
      break;
    }
    const [next] = remaining.splice(idx, 1);
    out.push(next!);
    placed.add(next!.id);
  }
  return out;
}

export interface CourseProgress {
  /** Ontario course string verbatim; courseless topics group by subjectId. */
  course: string;
  total: number;
  mastered: number;
  /** True when every topic in the course is mastered (total > 0). */
  complete: boolean;
}

/**
 * Per-course checkpoint counts for a topic list, in first-appearance
 * course order. Mastered ids outside the list are ignored. Pure and
 * unexported-to-UI for now: a building block for course checkpoints.
 */
export function courseProgress(topics: Topic[], mastered: Set<string>): CourseProgress[] {
  const byCourse = new Map<string, CourseProgress>();
  for (const t of topics) {
    const course = t.course ?? t.subjectId;
    const row = byCourse.get(course) ?? { course, total: 0, mastered: 0, complete: false };
    row.total += 1;
    if (mastered.has(t.id)) row.mastered += 1;
    byCourse.set(course, row);
  }
  for (const row of byCourse.values()) row.complete = row.total > 0 && row.mastered === row.total;
  return [...byCourse.values()];
}

export interface LeagueTier {
  name: string;
  minXp: number;
  color: string;
}

export const LEAGUES: LeagueTier[] = [
  { name: "Bronze", minXp: 0, color: "#B0793F" },
  { name: "Silver", minXp: 150, color: "#8A97A5" },
  { name: "Gold", minXp: 400, color: "#D9A441" },
  { name: "Sapphire", minXp: 800, color: "#3E7CB1" },
  { name: "Ruby", minXp: 1400, color: "#C04B6B" },
  { name: "Emerald", minXp: 2400, color: "#1F9D74" },
  { name: "Diamond", minXp: 4000, color: "#57B7C9" },
];

export interface LeagueStatus {
  tier: LeagueTier;
  next: LeagueTier | null;
  /** 0..1 progress from current tier floor to the next tier. */
  progress: number;
  xpToNext: number;
}

export function leagueForXp(xp: number): LeagueStatus {
  let idx = 0;
  for (let i = 0; i < LEAGUES.length; i++) if (xp >= LEAGUES[i]!.minXp) idx = i;
  const tier = LEAGUES[idx]!;
  const next = idx + 1 < LEAGUES.length ? LEAGUES[idx + 1]! : null;
  const progress = next ? Math.min(1, (xp - tier.minXp) / (next.minXp - tier.minXp)) : 1;
  return { tier, next, progress, xpToNext: next ? Math.max(0, next.minXp - xp) : 0 };
}

export interface QuestProgress {
  id: string;
  label: string;
  current: number;
  goal: number;
  done: boolean;
}

/** Today's Duolingo-style quests, derived from quiz attempts dated today. */
export function dailyQuests(attempts: QuizAttempt[], today: string): QuestProgress[] {
  const todays = attempts.filter((a) => a.answeredAt.slice(0, 10) === today);
  const xpToday = todays.reduce((sum, a) => sum + (a.correct ? XP_CORRECT : XP_WRONG), 0);
  const topicsToday = new Set(todays.map((a) => a.topicId)).size;
  const correctToday = todays.filter((a) => a.correct).length;
  const quest = (id: string, label: string, current: number, goal: number): QuestProgress => ({
    id, label, current, goal, done: current >= goal,
  });
  return [
    quest("xp", "Earn 30 XP from quizzes", xpToday, 30),
    quest("topics", "Practice 2 different topics", topicsToday, 2),
    quest("correct", "Answer 10 questions correctly", correctToday, 10),
  ];
}

export const allQuestsDone = (quests: QuestProgress[]): boolean => quests.every((q) => q.done);
