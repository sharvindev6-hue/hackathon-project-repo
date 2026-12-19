import type { DateOnly, Grade, StudyCard } from "../types";
import { addDays } from "./dates";

export const GRADE_Q: Record<Grade, number> = {
  again: 0,
  hard: 3,
  good: 4,
  easy: 5,
};

type CardSlice = Pick<
  StudyCard,
  "ease" | "interval" | "repetitions" | "lapses" | "state"
>;

function clampEase(ease: number): number {
  return Math.min(2.8, Math.max(1.3, ease));
}

function easeDelta(q: number): number {
  return 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
}

/** Interval (days) for a passing grade, using the OLD ease. 0 is never returned here. */
function passingInterval(card: CardSlice): number {
  if (card.repetitions === 0) return 1;
  if (card.repetitions === 1) return 6;
  return Math.min(365, Math.max(1, Math.round(card.interval * card.ease)));
}

/** True when a card is due today: never reviewed (null) or due on/before `today`. */
export function isDueCard(card: Pick<StudyCard, "dueDate">, today: DateOnly): boolean {
  return card.dueDate === null || card.dueDate <= today;
}

export function reviewCard(
  card: CardSlice,
  grade: Grade,
  today: DateOnly,
): {
  ease: number;
  interval: number;
  repetitions: number;
  lapses: number;
  state: StudyCard["state"];
  dueDate: DateOnly;
} {
  const q = GRADE_Q[grade];
  // Gentle lapse penalty (-0.2): classic SM-2's -0.8 delta craters ease to the
  // 1.3 floor after two lapses, punishing students who return after a break.
  const newEase =
    q < 3 ? clampEase(card.ease - 0.2) : clampEase(card.ease + easeDelta(q));

  if (q < 3) {
    return {
      ease: newEase,
      interval: 1,
      repetitions: 0,
      lapses: card.repetitions > 0 ? card.lapses + 1 : card.lapses,
      state: "learning",
      dueDate: addDays(today, 1),
    };
  }

  // "Hard" shows a visibly shorter interval (x0.9) so its ease cost is
  // honest in the preview instead of looking identical to "Good".
  const interval = grade === "hard" ? Math.max(1, Math.round(passingInterval(card) * 0.9)) : passingInterval(card);
  return {
    ease: newEase,
    interval,
    repetitions: card.repetitions + 1,
    lapses: card.lapses,
    state: "review",
    dueDate: addDays(today, interval),
  };
}

/** Days until due for a grade preview. `again` returns 0 (relearn now). */
export function previewIntervalDays(card: CardSlice, grade: Grade): number {
  if (grade === "again") return 0;
  if (grade === "hard") return Math.max(1, Math.round(passingInterval(card) * 0.9));
  return passingInterval(card);
}

/** Short label for a preview interval, e.g. "1d", "6d", "15d", "2mo", "1y". */
export function previewLabel(card: CardSlice, grade: Grade): string {
  if (grade === "again") return "1d"; // reviewCard schedules lapses for tomorrow
  const days = previewIntervalDays(card, grade);
  if (days <= 60) return `${days}d`;
  if (days >= 365) return "1y";
  return `${Math.round(days / 30)}mo`;
}
