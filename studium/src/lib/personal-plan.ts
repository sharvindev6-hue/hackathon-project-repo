import type { PlanBlock, Profile, StudyGoal, Topic } from "../types";
import { addDays, diffDays, todayDateOnly } from "./dates";

/**
 * Personal study-plan engine (contract C3, EVERY-QUESTION.md).
 *
 * Pure and deterministic given `startDate` + `makeId`: no wall-clock or
 * randomness is consulted except inside the default id generator, which
 * follows the same pattern as `plan.ts` (`buildStudyPlan`).
 *
 * Interpretation choices (CEO sign-off items, documented here):
 * - Study-day spread: 7-day blocks anchored at `startDate`. For N study
 *   days/week the study offsets within each block are floor(i * 7 / N)
 *   for i = 0..N-1 (N=6 -> offsets 0-5, N=3 -> 0,2,4, N=1 -> 0), so the
 *   first day is always a study day and no weekday (e.g. Sunday) is
 *   privileged — the legacy Sunday-light rule is superseded.
 * - `weakTopics` is free text: it is split into phrases on commas,
 *   semicolons, slashes, newlines and " and ", and each phrase is matched
 *   case-insensitively as a substring of title/blurb/keywords/unit.
 *   Only when no phrase matches any topic do significant individual
 *   words (>= 4 letters, minus a small stopword list) get a turn.
 * - Spaced reviews reuse the legacy `plan.ts` offsets by mastery
 *   (none [3,7,14]; fragile [1,3,7]; developing [3,7,14];
 *   secure/mastered [7,14,30] days after practice), shifted forward to
 *   the next eligible study day (ordinary or taper; never an off-day,
 *   mock-eve or exam day). Reviews falling past the horizon are dropped.
 * - A new learn block is only scheduled when a later practice-eligible
 *   ordinary study day exists in the horizon, so the practice-next-
 *   study-day rhythm (and the confidence-1 guarantee) is never orphaned
 *   by the taper, mock-eve, exam day or the end of the plan.
 * - Under goal `prerequisite`, strict depth order outranks the
 *   weakTopics pull (weak matching then breaks depth ties); for every
 *   other goal the weakTopics pull outranks the goal ordering. The
 *   prerequisite-edge gate itself always wins.
 * - Mock-eve is a single mock `test` block using the full daily budget;
 *   exam day is the fixed 10-minute skim (even if that exceeds a tiny
 *   daily goal — the skim is not an ordinary study day).
 * - A `targetDate` today counts as the exam day (1-day plan); a past or
 *   invalid target date falls back to the 28-day horizon. Mastered
 *   prerequisites (no learn block) do not gate their dependents.
 * - "Attempted" for `get-ahead` means the mastery map has an entry for
 *   the topic; a missing probability sorts as 0.5 (the learner-model
 *   prior for unseen topics, ADAPTIVE-LEARNING.md §5).
 */

export interface PersonalPlanInput {
  topics: Topic[];
  profile: Profile;
  mastery?: ReadonlyMap<string, { probability: number }>;
  startDate?: string;
  makeId?: () => string;
}

export interface PersonalPlan {
  blocks: PlanBlock[];
  notes: string[];
}

let counter = 0;
const defaultId = (): string =>
  `plan-${Date.now()}-${(counter += 1)}-${Math.random().toString(36).slice(2, 8)}`;

const GOALS: StudyGoal[] = ["catch-up", "keep-up", "exam-prep", "get-ahead", "prerequisite"];

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

function sanitizeProbability(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? clamp01(value) : undefined;
}

function validDateOnly(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    return addDays(value, 0);
  } catch {
    return null;
  }
}

/** Offsets (0..6) of study days inside each 7-day block anchored at start. */
function studyOffsets(daysPerWeek: number): number[] {
  if (daysPerWeek >= 7) return [0, 1, 2, 3, 4, 5, 6];
  return Array.from({ length: daysPerWeek }, (_, i) => Math.floor((i * 7) / daysPerWeek));
}

/** Legacy review offsets by mastery — mirrors reviewOffsets() in plan.ts. */
function reviewOffsets(
  mastery: ReadonlyMap<string, { probability: number }> | undefined,
  topicId: string,
): number[] {
  const p = sanitizeProbability(mastery?.get(topicId)?.probability);
  if (p === undefined) return [3, 7, 14];
  if (p < 0.4) return [1, 3, 7];
  if (p < 0.65) return [3, 7, 14];
  return [7, 14, 30];
}

const WEAK_STOPWORDS = new Set([
  "a", "an", "the", "and", "with", "to", "of", "in", "on", "is", "are",
  "feel", "feels", "hard", "very", "really", "just", "struggle", "struggles",
  "struggling", "tough", "difficult", "this", "that", "what", "from",
  "math", "maths", "topic", "topics",
]);

function weakFields(topic: Topic): string[] {
  return [topic.title, topic.blurb, topic.unit ?? "", ...(topic.keywords ?? [])].map((s) =>
    s.toLowerCase(),
  );
}

/** Topic ids matched by `weakTopics` (phrase pass first, word pass fallback). */
function weakMatchedIds(topics: Topic[], weakTopics: string | undefined): Set<string> {
  const matched = new Set<string>();
  const text = (weakTopics ?? "").trim();
  if (!text) return matched;
  const phrases = text
    .split(/[,;\/\n]+/)
    .flatMap((part) => part.split(/\s+and\s+/i))
    .map((p) => p.trim().replace(/^[\"']|[\"'.]+$/g, "").trim().toLowerCase())
    .filter((p) => p.length >= 3);
  const fieldsById = new Map(topics.map((t) => [t.id, weakFields(t)]));
  for (const phrase of phrases) {
    for (const topic of topics) {
      if (fieldsById.get(topic.id)!.some((f) => f.includes(phrase))) matched.add(topic.id);
    }
  }
  if (matched.size > 0) return matched;
  const words = text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4 && !WEAK_STOPWORDS.has(w));
  for (const word of words) {
    for (const topic of topics) {
      if (fieldsById.get(topic.id)!.some((f) => f.includes(word))) matched.add(topic.id);
    }
  }
  return matched;
}

interface TopicInfo {
  topic: Topic;
  idx: number;
  p?: number;
  pSort: number;
  conf: number;
  confRaw?: number;
  depth: number;
  weak: boolean;
  attempted: boolean;
  mastered: boolean;
  fragile: boolean;
}

interface Slot {
  title: string;
  topic: Topic;
  kind: PlanBlock["kind"];
  desired: number;
  /** Higher wins when a tiny budget forces slots to be dropped. */
  priority: number;
  /** Schedule spaced reviews after this block (practice blocks only). */
  scheduleReview?: boolean;
}

interface DayInfo {
  date: string;
  offset: number;
  isExamDay: boolean;
  isMockEve: boolean;
  isTaperDay: boolean;
  isStudyDay: boolean;
  isOrdinaryDay: boolean;
}

/**
 * Distribute `budget` integer minutes over slots (each >= 1, sum == budget
 * while slots fit): earlier slots get up to their desired minutes, the
 * last slot absorbs the remainder — the legacy review/practice/learn fill.
 */
function allocate(slots: Slot[], budget: number): number[] {
  const minutes = slots.map(() => 0);
  const active = slots.map((_, i) => i);
  while (active.length > budget && active.length > 0) {
    let dropPos = 0;
    for (let i = 1; i < active.length; i++) {
      if (slots[active[i]!]!.priority <= slots[active[dropPos!]!]!.priority) dropPos = i;
    }
    active.splice(dropPos, 1);
  }
  if (active.length === 0) return minutes;
  for (const i of active) minutes[i] = 1;
  let remaining = budget - active.length;
  for (let k = 0; k < active.length - 1 && remaining > 0; k++) {
    const i = active[k]!;
    const extra = Math.min(remaining, Math.max(0, slots[i]!.desired - 1));
    minutes[i]! += extra;
    remaining -= extra;
  }
  minutes[active[active.length - 1]!]! += remaining;
  return minutes;
}

export function buildPersonalPlan(input: PersonalPlanInput): PersonalPlan {
  const topics = Array.isArray(input?.topics) ? input.topics : [];
  if (topics.length === 0) {
    return {
      blocks: [],
      notes: ["No topics to plan — add at least one topic to build a personal plan."],
    };
  }

  const profile: Profile = input.profile ?? ({} as Profile);
  const mastery = input.mastery;
  const makeId = input.makeId ?? defaultId;

  // --- Dates -----------------------------------------------------------
  const start = validDateOnly(input.startDate) ?? validDateOnly(todayDateOnly()) ?? todayDateOnly();
  const targetRaw = profile.targetDate ?? null;
  const targetValid = validDateOnly(targetRaw);
  const examTarget =
    targetValid !== null && diffDays(targetValid, start) >= 0 ? targetValid : null;
  const rawSpan = examTarget !== null ? diffDays(examTarget, start) + 1 : 28;
  const totalDays = Math.max(1, Math.min(180, rawSpan));
  const capped = examTarget !== null && rawSpan > 180;
  const endDate = addDays(start, totalDays - 1);
  const mockDate =
    examTarget !== null && totalDays >= 3 ? addDays(examTarget, -1) : null;

  // --- Profile knobs -----------------------------------------------------
  const daysRaw = profile.studyDaysPerWeek;
  const daysPerWeek =
    daysRaw === undefined || daysRaw === null || !Number.isFinite(daysRaw)
      ? 6
      : Math.min(7, Math.max(1, Math.round(daysRaw)));
  const budgetRaw = profile.dailyGoalMinutes;
  const budget =
    typeof budgetRaw === "number" && Number.isFinite(budgetRaw) && Math.round(budgetRaw) >= 1
      ? Math.round(budgetRaw)
      : 20;
  const goal: StudyGoal = GOALS.includes(profile.goal as StudyGoal)
    ? (profile.goal as StudyGoal)
    : "keep-up";

  // --- Day classification --------------------------------------------------
  const offsets = new Set(studyOffsets(daysPerWeek));
  const rawStudy = (offset: number): boolean => offsets.has(offset % 7);
  const taperSet = new Set<string>();
  if (goal === "exam-prep" && mockDate !== null) {
    const beforeMock: string[] = [];
    for (let d = 0; d < totalDays; d++) {
      const date = addDays(start, d);
      if (rawStudy(d) && date < mockDate) beforeMock.push(date);
    }
    for (const date of beforeMock.slice(-2)) taperSet.add(date);
  }
  const days: DayInfo[] = [];
  for (let d = 0; d < totalDays; d++) {
    const date = addDays(start, d);
    const isExamDay = examTarget !== null && date === examTarget;
    const isMockEve = mockDate !== null && date === mockDate;
    const isTaperDay = taperSet.has(date);
    const isStudyDay = rawStudy(d) || isExamDay || isMockEve;
    days.push({
      date,
      offset: d,
      isExamDay,
      isMockEve,
      isTaperDay,
      isStudyDay,
      isOrdinaryDay: isStudyDay && !isExamDay && !isMockEve && !isTaperDay,
    });
  }
  const dayByDate = new Map(days.map((d) => [d.date, d]));
  // ordinaryAfter[i] = number of ordinary (practice-eligible) days after i.
  const ordinaryAfter = new Array<number>(totalDays).fill(0);
  for (let i = totalDays - 2; i >= 0; i--) {
    ordinaryAfter[i] = ordinaryAfter[i + 1]! + (days[i + 1]!.isOrdinaryDay ? 1 : 0);
  }

  // --- Topic facts ---------------------------------------------------------
  const idSet = new Set(topics.map((t) => t.id));
  const byId = new Map(topics.map((t) => [t.id, t]));
  const inSetPrereqs = (t: Topic): string[] =>
    (t.prereq ?? []).filter((id) => idSet.has(id) && id !== t.id);

  const depthMemo = new Map<string, number>();
  const depthOf = (id: string, visiting: Set<string>): number => {
    const memo = depthMemo.get(id);
    if (memo !== undefined) return memo;
    if (visiting.has(id)) return 0; // cycle guard: break the back edge
    const topic = byId.get(id);
    if (!topic) return 0;
    visiting.add(id);
    const prereqs = inSetPrereqs(topic);
    const depth = prereqs.length === 0 ? 0 : 1 + Math.max(...prereqs.map((p) => depthOf(p, visiting)));
    visiting.delete(id);
    depthMemo.set(id, depth);
    return depth;
  };

  const weakIds = weakMatchedIds(topics, profile.weakTopics);
  const infos: TopicInfo[] = topics.map((topic, idx) => {
    const p = sanitizeProbability(mastery?.get(topic.id)?.probability);
    const confRawValue = profile.confidence?.[topic.subjectId];
    const conf =
      confRawValue === 1 || confRawValue === 2 || confRawValue === 3 ? confRawValue : 2;
    return {
      topic,
      idx,
      p,
      pSort: p ?? 0.5,
      conf,
      confRaw: confRawValue === 1 || confRawValue === 2 || confRawValue === 3 ? confRawValue : undefined,
      depth: depthOf(topic.id, new Set()),
      weak: weakIds.has(topic.id),
      attempted: mastery?.has(topic.id) ?? false,
      mastered: p !== undefined && p >= 0.8,
      fragile: p !== undefined && p < 0.4,
    };
  });
  const infoById = new Map(infos.map((i) => [i.topic.id, i]));

  // --- Learn queue: mastered / confident-mastered topics leave it (§5, §7) --
  const inLearnQueue = (info: TopicInfo): boolean => !info.mastered;
  const queueInfos = infos.filter(inLearnQueue);
  const queueIds = new Set(queueInfos.map((i) => i.topic.id));

  const goalCompare = (a: TopicInfo, b: TopicInfo): number => {
    switch (goal) {
      case "catch-up":
      case "exam-prep":
        return a.pSort - b.pSort || a.conf - b.conf || a.idx - b.idx;
      case "get-ahead":
        return Number(a.attempted) - Number(b.attempted) || a.idx - b.idx;
      case "prerequisite":
        return a.depth - b.depth || Number(b.weak) - Number(a.weak) || a.idx - b.idx;
      default:
        return a.idx - b.idx;
    }
  };
  const pickCompare = (a: TopicInfo, b: TopicInfo): number => {
    if (goal === "prerequisite") return goalCompare(a, b); // strict depth first
    return Number(b.weak) - Number(a.weak) || goalCompare(a, b);
  };

  // Stable topo-respecting ordering: a topic is only pickable once its
  // in-queue prerequisites are picked; mastered prerequisites (no learn
  // block) never gate. Cycles fall back to the best remaining topic.
  const orderedQueue: TopicInfo[] = [];
  {
    const picked = new Set<string>();
    const remaining = [...queueInfos];
    const gateIds = (info: TopicInfo): string[] =>
      inSetPrereqs(info.topic).filter((id) => queueIds.has(id));
    while (remaining.length > 0) {
      const available = remaining.filter((info) => gateIds(info).every((id) => picked.has(id)));
      const pool = (available.length > 0 ? available : remaining).sort(pickCompare);
      const next = pool[0]!;
      picked.add(next.topic.id);
      orderedQueue.push(next);
      remaining.splice(remaining.indexOf(next), 1);
    }
  }

  // Weakest-first rotation list for filler practice/tests (legacy).
  const rotationList = [...infos]
    .sort((a, b) => a.pSort - b.pSort || a.idx - b.idx)
    .map((i) => i.topic);

  // --- Schedule --------------------------------------------------------------
  const blocks: PlanBlock[] = [];
  const pushBlock = (date: string, slot: Slot, minutes: number): void => {
    if (minutes < 1) return;
    blocks.push({
      id: makeId(),
      date,
      title: slot.title,
      subjectId: slot.topic.subjectId,
      topicId: slot.topic.id,
      minutes: Math.round(minutes),
      kind: slot.kind,
      status: "todo",
    });
  };

  const reviewsDue = new Map<string, Topic[]>();
  let spacedReviewApplied = false;
  const scheduleReviews = (practiceDate: string, topic: Topic): void => {
    for (const offset of reviewOffsets(mastery, topic.id)) {
      let due = addDays(practiceDate, offset);
      let shifted: string | null = null;
      while (due <= endDate) {
        const day = dayByDate.get(due);
        if (day && (day.isOrdinaryDay || day.isTaperDay)) {
          shifted = due;
          break;
        }
        due = addDays(due, 1);
      }
      if (shifted === null) continue;
      const arr = reviewsDue.get(shifted) ?? [];
      arr.push(topic);
      reviewsDue.set(shifted, arr);
    }
  };

  const reviewDesired = (dueCount: number): number =>
    Math.max(
      1,
      Math.min(15, Math.max(5, Math.round(budget * 0.25)) + 3 * Math.max(0, dueCount - 1)),
    );
  const practiceDesired = (): number => Math.max(4, Math.round(budget * 0.35));

  const learnTitle = (info: TopicInfo): string => {
    const { title } = info.topic;
    if (info.confRaw === 1) {
      return goal === "catch-up" && info.fragile
        ? `Learn + Explore — ${title} (re-teach)`
        : `Learn + Explore — ${title}`;
    }
    if (goal === "catch-up" && info.fragile) return `Learn — ${title} (re-teach)`;
    return `Learn — ${title}`;
  };

  let nextLearn = 0;
  let pendingPractice: Topic | null = null;
  let rotationIdx = 0;
  let fillerCount = 0;
  const rotateTopic = (): Topic => {
    const topic = rotationList[rotationIdx % rotationList.length]!;
    rotationIdx += 1;
    return topic;
  };

  for (const day of days) {
    if (day.isExamDay) {
      const t = [...infos].sort(goalCompare)[0]!.topic; // weakest-first skim, not an arbitrary last topic
      pushBlock(
        day.date,
        { title: `Exam day — final skim: ${t.title}`, topic: t, kind: "test", desired: 10, priority: 0 },
        10,
      );
      continue;
    }
    if (day.isMockEve) {
      const t = topics[0]!;
      pushBlock(
        day.date,
        { title: "Mock test — mixed syllabus review", topic: t, kind: "test", desired: budget, priority: 0 },
        budget,
      );
      continue;
    }
    if (!day.isStudyDay) continue;

    const due = reviewsDue.get(day.date) ?? [];

    if (day.isTaperDay) {
      const slots: Slot[] = [];
      if (due.length > 0) {
        spacedReviewApplied = true;
        slots.push({
          title: `Spaced review — ${due[0]!.title}${due.length > 1 ? ` +${due.length - 1} more` : ""}`,
          topic: due[0]!,
          kind: "review",
          desired: reviewDesired(due.length),
          priority: 1,
        });
      }
      if (pendingPractice) {
        // Defensive: the learn guard should prevent this, but a taper day
        // must never emit a practice block.
        slots.push({
          title: `Review — ${pendingPractice.title}`,
          topic: pendingPractice,
          kind: "review",
          desired: practiceDesired(),
          priority: 3,
        });
        pendingPractice = null;
      }
      const testTopic = rotateTopic();
      slots.push({
        title: "Mock sampler — mixed syllabus test",
        topic: testTopic,
        kind: "test",
        desired: Math.max(4, Math.round(budget * 0.4)),
        priority: 2,
      });
      const reviewTopic = rotateTopic();
      slots.push({
        title: `Weak-topic review — ${reviewTopic.title}`,
        topic: reviewTopic,
        kind: "review",
        desired: budget,
        priority: 2,
      });
      const mins = allocate(slots, budget);
      slots.forEach((slot, i) => pushBlock(day.date, slot, mins[i]!));
      continue;
    }

    // Ordinary study day: reviews, pending practice, new learn (or filler).
    const slots: Slot[] = [];
    if (due.length > 0) {
      spacedReviewApplied = true;
      slots.push({
        title: `Spaced review — ${due[0]!.title}${due.length > 1 ? ` +${due.length - 1} more` : ""}`,
        topic: due[0]!,
        kind: "review",
        desired: reviewDesired(due.length),
        priority: 1,
      });
    }
    if (pendingPractice) {
      slots.push({
        title: `Quiz practice — ${pendingPractice.title}`,
        topic: pendingPractice,
        kind: "practice",
        desired: practiceDesired(),
        priority: 3,
        scheduleReview: true,
      });
      pendingPractice = null;
    }
    const learnInfo =
      nextLearn < orderedQueue.length && ordinaryAfter[day.offset]! > 0
        ? orderedQueue[nextLearn]!
        : null;
    if (learnInfo) {
      nextLearn += 1;
      slots.push({
        title: learnTitle(learnInfo),
        topic: learnInfo.topic,
        kind: "learn",
        desired: budget,
        priority: 2,
      });
      pendingPractice = learnInfo.topic;
    } else {
      fillerCount += 1;
      const t = rotateTopic();
      const isMock = fillerCount % 3 === 0;
      slots.push({
        title: isMock ? "Mixed mock test — syllabus sampler" : `Quiz practice — ${t.title}`,
        topic: t,
        kind: isMock ? "test" : "practice",
        desired: budget,
        priority: 2,
        scheduleReview: !isMock,
      });
    }
    const mins = allocate(slots, budget);
    slots.forEach((slot, i) => {
      pushBlock(day.date, slot, mins[i]!);
      if (slot.scheduleReview && mins[i]! >= 1) scheduleReviews(day.date, slot.topic);
    });
  }

  // --- Notes (deterministic, one per rule actually applied) -----------------
  const notes: string[] = [];

  const daysNotePrefix =
    daysRaw === undefined || daysRaw === null
      ? "default 6"
      : daysPerWeek !== daysRaw
        ? `requested ${daysRaw}, clamped to ${daysPerWeek}`
        : `${daysPerWeek}`;
  notes.push(
    `Study days: ${daysNotePrefix} day${daysPerWeek === 1 ? "" : "s"} per week, evenly spread from ${start}.`,
  );

  if (examTarget !== null && capped) {
    notes.push(
      `Horizon: target ${examTarget} is capped at 180 days, so this plan shows ${totalDays} days and the mock/exam-day blocks fall beyond it.`,
    );
  } else if (examTarget !== null) {
    notes.push(
      `Horizon: ${totalDays} day${totalDays === 1 ? "" : "s"} to target ${examTarget}; the day before is a mock test on 3-day-plus plans and exam day is a 10-minute skim.`,
    );
  } else if (targetRaw) {
    notes.push(
      `Horizon: target date ${String(targetRaw)} is not a future date from ${start}, so this is a 28-day plan.`,
    );
  } else {
    notes.push(`Horizon: 28 days (no future target date from ${start}).`);
  }

  notes.push(
    `Daily budget: up to ${budget} minutes per study day, filled to at least 60% on ordinary study days while topics remain.`,
  );

  const goalNotes: Record<StudyGoal, string> = {
    "catch-up":
      "Goal catch-up: weakest prerequisite-ready topics first (low mastery, then low subject confidence); fragile topics (mastery < 0.4) get a learn re-teach block before practice.",
    "exam-prep": "Goal exam-prep: coverage ordered weakest-first.",
    "get-ahead": "Goal get-ahead: unattempted topics first in syllabus order, attempted topics later.",
    prerequisite: "Goal prerequisite: strict prerequisite-depth order within the given topics.",
    "keep-up": "Goal keep-up: syllabus order, respecting prerequisites.",
  };
  notes.push(goalNotes[goal]);

  const weakPulledTitles = orderedQueue.filter((i) => i.weak).map((i) => i.topic.title);
  if (weakPulledTitles.length > 0) {
    notes.push(`Weak topics pulled earlier: ${weakPulledTitles.join(", ")}.`);
  }

  const conf1Subjects: string[] = [];
  for (const block of blocks) {
    if (block.kind !== "learn") continue;
    const info = infoById.get(block.topicId);
    if (info?.confRaw === 1 && !conf1Subjects.includes(block.subjectId)) {
      conf1Subjects.push(block.subjectId);
    }
  }
  if (conf1Subjects.length > 0) {
    notes.push(
      `Confidence 1: Learn + Explore blocks with guaranteed practice on the next study day for subject(s) ${conf1Subjects.join(", ")}.`,
    );
  }

  const masteredSkippedTitles = infos.filter((i) => i.mastered).map((i) => i.topic.title);
  if (masteredSkippedTitles.length > 0) {
    notes.push(
      `Mastered topics (mastery >= 0.8) skip learn and are maintained through practice/review: ${masteredSkippedTitles.join(", ")}.`,
    );
  }

  const conf3SkippedTitles = infos
    .filter((i) => i.mastered && i.confRaw === 3)
    .map((i) => i.topic.title);
  if (conf3SkippedTitles.length > 0) {
    notes.push(
      `Confidence 3 with mastery >= 0.8: no learn blocks, practice/test only for ${conf3SkippedTitles.join(", ")}.`,
    );
  }

  if (goal === "catch-up") {
    const fragileTitles: string[] = [];
    for (const block of blocks) {
      if (block.kind !== "learn") continue;
      const info = infoById.get(block.topicId);
      if (info?.fragile && !fragileTitles.includes(info.topic.title)) {
        fragileTitles.push(info.topic.title);
      }
    }
    if (fragileTitles.length > 0) {
      notes.push(
        `Catch-up re-teach: fragile topics get a learn block before their practice block: ${fragileTitles.join(", ")}.`,
      );
    }
  }

  if (taperSet.size > 0) {
    notes.push(
      `Exam-prep taper: the last ${taperSet.size} study day(s) before the mock (${[...taperSet].join(", ")}) are review/test only.`,
    );
  }

  if (spacedReviewApplied) {
    notes.push(
      "Spaced reviews: scheduled after practice using legacy offsets, shifted forward to the next study day.",
    );
  }

  return { blocks, notes };
}
