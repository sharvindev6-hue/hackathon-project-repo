import type { DateOnly, QuizAttempt, StudyCard } from "../types";
import { addDays, diffDays, mondayOf, toDateOnly } from "./dates";
import { isDueCard } from "./sm2";

export interface StreakInfo {
  current: number;
  longest: number;
  /** last 7 days ending today, oldest first */
  last7: { date: DateOnly; studied: boolean; isToday: boolean }[];
}

export function deriveStreak(studyDates: DateOnly[], today: DateOnly = toDateOnly()): StreakInfo {
  const set = new Set(studyDates);
  // current streak: walk back from today (or yesterday if today not yet studied).
  // One rest day is forgiven mid-streak (a "freeze") — missing two in a row resets it.
  let cursor = set.has(today) ? today : addDays(today, -1);
  let current = 0;
  let freezeUsed = false;
  while (true) {
    if (set.has(cursor)) {
      current++;
      cursor = addDays(cursor, -1);
    } else if (!freezeUsed && current > 0) {
      freezeUsed = true;
      cursor = addDays(cursor, -1);
    } else break;
  }
  // longest run
  const sorted = [...set].sort();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of sorted) {
    run = prev !== null && diffDays(d, prev) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = d;
  }
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, -(6 - i));
    return { date, studied: set.has(date), isToday: date === today };
  });
  return { current, longest, last7 };
}

export interface SubjectStat {
  subjectId: string;
  dueCards: number;
  totalCards: number;
  masteredCards: number; // repetitions >= 2
  quizAnswered: number;
  quizCorrect: number;
  accuracy: number | null; // 0..1
}

export function subjectStats(
  cards: StudyCard[],
  attempts: QuizAttempt[],
  today: DateOnly = toDateOnly(),
): Map<string, SubjectStat> {
  const map = new Map<string, SubjectStat>();
  const ensure = (id: string): SubjectStat => {
    let s = map.get(id);
    if (!s) {
      s = { subjectId: id, dueCards: 0, totalCards: 0, masteredCards: 0, quizAnswered: 0, quizCorrect: 0, accuracy: null };
      map.set(id, s);
    }
    return s;
  };
  for (const c of cards) {
    const s = ensure(c.subjectId);
    s.totalCards++;
    if (isDueCard(c, today)) s.dueCards++;
    if (c.repetitions >= 2) s.masteredCards++;
  }
  for (const a of attempts) {
    const s = ensure(a.subjectId);
    s.quizAnswered++;
    if (a.correct) s.quizCorrect++;
  }
  for (const s of map.values()) {
    s.accuracy = s.quizAnswered > 0 ? s.quizCorrect / s.quizAnswered : null;
  }
  return map;
}

/**
 * Topics proven mastered on RECENT evidence: >=4 attempts among the last 8
 * for that topic, >=80% in that window, and correct answers on >=2 distinct
 * questions (repeating one memorized question cannot earn the badge).
 * Recomputed every time - later weak practice removes it (no sticky badge).
 */
export function computeMasteredTopics(attempts: QuizAttempt[]): string[] {
  const by = new Map<string, QuizAttempt[]>();
  for (const a of attempts) {
    const arr = by.get(a.topicId) ?? [];
    arr.push(a);
    by.set(a.topicId, arr);
  }
  const out: string[] = [];
  for (const [topicId, arr] of by) {
    const recent = arr.slice(-8);
    const correct = recent.filter((a) => a.correct && !a.assisted);
    const distinctCorrect = new Set(correct.map((a) => a.questionId)).size;
    if (recent.length >= 4 && correct.length / recent.length >= 0.8 && distinctCorrect >= 2) out.push(topicId);
  }
  return out.sort();
}

/** 84 days ending today (12 weeks x 7) for the activity heatmap, oldest first. */
export function heatmapDays(studyDates: DateOnly[], weeks = 12, today: DateOnly = toDateOnly()): { date: DateOnly; studied: boolean }[] {
  const set = new Set(studyDates);
  const start = mondayOf(addDays(today, -((weeks - 1) * 7 + diffDays(today, mondayOf(today)))));
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const date = addDays(start, i);
    return { date, studied: set.has(date) };
  }).filter((d) => d.date <= today);
}
