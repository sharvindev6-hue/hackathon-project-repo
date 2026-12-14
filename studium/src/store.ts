import { create } from "zustand";
import type {
  AiSettings, AuthUser, DateOnly, Grade, HelpStyle, PendingQuiz, PlacementResult, PlanBlock, Profile, Progress, Question, QuizAttempt, SeedCardInput, StudyCard, StudyGoal, TutorMessage,
} from "./types";
import { profileGrade } from "./types";
import { QUESTIONS, SEED_CARDS, SUBJECTS, TOPICS, orderSyllabusTopics, syllabusTopicsForGrade, topicById, topicsForGrade } from "./data/curriculum";
import { buildStudyPlan } from "./lib/plan";
import { todayDateOnly } from "./lib/dates";
import { reviewCard } from "./lib/sm2";
import { computeMasteredTopics } from "./lib/stats";
import {
  buildLearnerModel, cloneLearnerModel, emptyLearnerModel, masteryMapForTopics,
  recordOutcome, sanitizeLearnerModel, seedTopicPrior, type LearnerModelState,
} from "./lib/learner-model";
import { clearSession, loadSession, saveSession } from "./lib/auth";

/**
 * Per-user workspaces: each account (Google/demo) — and the guest workspace —
 * gets its own localStorage key, so signing in as someone else never mixes
 * progress, cards, or plans. The pre-account key is migrated to guest.
 */
const STORE_PREFIX = "studium.store.v1";
const AI_PREFIX = "studium.ai.v1";
const VERSION = 1;

const storageKeyFor = (userId: string | null): string =>
  userId ? `${STORE_PREFIX}.u.${userId}` : `${STORE_PREFIX}.guest`;
const aiKeyFor = (userId: string | null): string =>
  userId ? `${AI_PREFIX}.u.${userId}` : `${AI_PREFIX}.guest`;

let activeStoreKey = storageKeyFor(null);
let activeAiKey = aiKeyFor(null);

export const uid = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const emptyProgress = (): Progress => ({
  xp: 0, totalReviews: 0, quizAnswered: 0, quizCorrect: 0, focusMinutes: 0,
  studyDates: [], topicsMastered: [], seenLessons: [], placement: null,
});

const defaultProfile = (): Profile => ({
  name: "", level: "Core", grade: 9, dailyGoalMinutes: 20, eli5: false, onboarded: false,
});

const defaultAi = (): AiSettings => ({
  mode: "offline", baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini", apiKey: "",
});

function makeSeedCard(c: SeedCardInput, id: string): StudyCard {
  return {
    id,
    subjectId: c.subjectId,
    topicId: c.topicId,
    front: c.front,
    back: c.back,
    hint: c.hint || undefined,
    tags: [],
    ease: 2.5, interval: 0, repetitions: 0, lapses: 0,
    dueDate: null, state: "new" as const,
    lastReviewedAt: null, createdAt: new Date().toISOString(),
  };
}

/** Fresh installs start with the Grade 9 syllabus cards (the default grade). */
function seedCards(): StudyCard[] {
  const g9 = new Set(topicsForGrade(9).map((t) => t.id));
  const perTopic = new Map<string, number>();
  return SEED_CARDS.filter((c) => g9.has(c.topicId)).map((c) => {
    const n = (perTopic.get(c.topicId) ?? 0) + 1;
    perTopic.set(c.topicId, n);
    return makeSeedCard(c, `seed-${c.topicId}-${n}`);
  });
}

/** Seed cards for topics the user does not have any cards for yet (grade/subject changes, upgrades). */
function missingSeedCards(existing: StudyCard[], topicIds: string[]): StudyCard[] {
  const haveTopics = new Set(existing.map((c) => c.topicId));
  const haveIds = new Set(existing.map((c) => c.id));
  const wanted = new Set(topicIds);
  const perTopic = new Map<string, number>();
  const out: StudyCard[] = [];
  for (const c of SEED_CARDS) {
    if (!wanted.has(c.topicId) || haveTopics.has(c.topicId)) continue;
    const n = (perTopic.get(c.topicId) ?? 0) + 1;
    perTopic.set(c.topicId, n);
    let id = `seed-${c.topicId}-${n}`;
    let suffix = 1;
    while (haveIds.has(id)) { suffix += 1; id = `seed-${c.topicId}-${n}-${suffix}`; }
    haveIds.add(id);
    out.push(makeSeedCard(c, id));
  }
  return out;
}

export function buildPlan(opts: {
  topicIds: string[];
  orderedTopicIds?: string[];
  days: number;
  minutesPerDay: number;
  examDate?: string | null;
  startDate?: string;
  mastery?: ReadonlyMap<string, { probability: number }>;
}): PlanBlock[] {
  const resolve = (ids: string[]) => ids.map((id) => topicById(id)).filter((t) => t !== undefined);
  const ordered = opts.orderedTopicIds?.length
    ? resolve(opts.orderedTopicIds)
    : orderSyllabusTopics(resolve(opts.topicIds));
  const topics = ordered.length ? ordered : TOPICS.slice(0, 6);
  return buildStudyPlan({
    topics,
    days: opts.days,
    minutesPerDay: opts.minutesPerDay,
    examDate: opts.examDate ?? null,
    startDate: opts.startDate,
    mastery: opts.mastery,
    makeId: uid,
  });
}

function seedPlan(): PlanBlock[] {
  return buildPlan({
    orderedTopicIds: syllabusTopicsForGrade(9).map((t) => t.id),
    topicIds: [],
    days: 7,
    minutesPerDay: 20,
  });
}

interface Persisted {
  version: number;
  profile: Profile;
  progress: Progress;
  cards: StudyCard[];
  plan: PlanBlock[];
  attempts: QuizAttempt[];
  /** Adaptive per-topic learner model (lib/learner-model.ts); rebuilt from attempts when absent/corrupt. */
  learnerModel: LearnerModelState;
  tutorMessages: TutorMessage[];
  tutorPendingQuiz: PendingQuiz | null;
}

function freshState(): Persisted {
  return {
    version: VERSION, profile: defaultProfile(), progress: emptyProgress(),
    cards: seedCards(), plan: seedPlan(), attempts: [], learnerModel: emptyLearnerModel(),
    tutorMessages: [], tutorPendingQuiz: null,
  };
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const isDateOnly = (v: unknown): v is DateOnly =>
  typeof v === "string" && DATE_RE.test(v) && Number.isFinite(Date.parse(`${v}T12:00:00`)) &&
  (() => { const d = new Date(`${v}T12:00:00`); return !Number.isNaN(d.getTime()) && d.getMonth() === Number(v.slice(5, 7)) - 1 && d.getDate() === Number(v.slice(8, 10)); })();
const num = (v: unknown, fallback: number, min: number, max: number): number => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** Validate a Placement Check result; returns null when unusable. */
function sanitizePlacement(v: unknown): PlacementResult | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  if (!isDateOnly(o.date)) return null;
  const accRaw = o.accuracyBySubject;
  if (!accRaw || typeof accRaw !== "object" || Array.isArray(accRaw)) return null;
  const accuracyBySubject: Record<string, number> = {};
  for (const [k, val] of Object.entries(accRaw as Record<string, unknown>)) {
    if (typeof val === "number" && Number.isFinite(val)) accuracyBySubject[k] = Math.min(1, Math.max(0, val));
  }
  if (!Object.keys(accuracyBySubject).length) return null;
  return {
    date: o.date,
    grade: Math.round(num(o.grade, 9, 7, 12)),
    accuracyBySubject,
    answered: Math.floor(num(o.answered, 0, 0, 10000)),
    correct: Math.floor(num(o.correct, 0, 0, 10000)),
  };
}

/** Validate + repair untrusted persisted JSON. Returns null when the shape is unusable. */
export function sanitizePersisted(raw: unknown): Persisted {
  if (!raw || typeof raw !== "object") throw new Error("not an object");
  const p = raw as Record<string, unknown>;
  if (p.version !== VERSION || !Array.isArray(p.cards) || !p.profile || typeof p.profile !== "object") {
    throw new Error("schema mismatch");
  }
  const prof = p.profile as Record<string, unknown>;
  const prog = (p.progress && typeof p.progress === "object" ? p.progress : {}) as Record<string, unknown>;
  const PROVINCES = new Set(["ON", "BC", "AB", "SK", "MB", "QC", "NB", "NS", "PE", "NL", "YT", "NT", "NU", "CA", "INTL"]);
  const GOALS = new Set<string>(["catch-up", "keep-up", "exam-prep", "get-ahead", "prerequisite"]);
  const HELP_STYLES = new Set<string>(["hints", "steps", "eli5"]);
  const SUBJECT_IDS = new Set(SUBJECTS.map((s) => s.id));
  const focusedSubjects = [...new Set(strArr(prof.focusedSubjects).filter((id) => SUBJECT_IDS.has(id)))].slice(0, 6);
  const focusedCourses = [...new Set(strArr(prof.focusedCourses).map((c) => c.slice(0, 120)).filter(Boolean))].slice(0, 12);
  const confidence: Record<string, 1 | 2 | 3> = {};
  if (prof.confidence && typeof prof.confidence === "object" && !Array.isArray(prof.confidence)) {
    for (const [sid, v] of Object.entries(prof.confidence as Record<string, unknown>)) {
      if (SUBJECT_IDS.has(sid) && (v === 1 || v === 2 || v === 3)) confidence[sid] = v;
    }
  }
  const profile: Profile = {
    name: typeof prof.name === "string" ? prof.name.slice(0, 80) : "",
    level: prof.level === "Foundation" || prof.level === "Exam" ? prof.level : "Core",
    grade: Math.round(num(prof.grade, 9, 7, 12)),
    dailyGoalMinutes: Math.round(num(prof.dailyGoalMinutes, 20, 5, 120)),
    eli5: prof.eli5 === true,
    onboarded: prof.onboarded === true,
    province: typeof prof.province === "string" && PROVINCES.has(prof.province) ? prof.province : "ON",
    focusedSubjects: focusedSubjects.length ? focusedSubjects : undefined,
    focusedCourses: focusedCourses.length ? focusedCourses : undefined,
    mathCourse: typeof prof.mathCourse === "string" && prof.mathCourse ? prof.mathCourse.slice(0, 120) : undefined,
    goal: typeof prof.goal === "string" && GOALS.has(prof.goal) ? (prof.goal as StudyGoal) : undefined,
    targetDate: isDateOnly(prof.targetDate) ? prof.targetDate : null,
    studyDaysPerWeek: Math.round(num(prof.studyDaysPerWeek, 5, 1, 7)),
    confidence: Object.keys(confidence).length ? confidence : undefined,
    weakTopics: typeof prof.weakTopics === "string" ? prof.weakTopics.slice(0, 280) : undefined,
    helpStyle: typeof prof.helpStyle === "string" && HELP_STYLES.has(prof.helpStyle) ? (prof.helpStyle as HelpStyle) : undefined,
  };
  const progress: Progress = {
    xp: Math.floor(num(prog.xp, 0, 0, 1e9)),
    totalReviews: Math.floor(num(prog.totalReviews, 0, 0, 1e9)),
    quizAnswered: Math.floor(num(prog.quizAnswered, 0, 0, 1e9)),
    quizCorrect: Math.floor(num(prog.quizCorrect, 0, 0, 1e9)),
    focusMinutes: Math.floor(num(prog.focusMinutes, 0, 0, 1e9)),
    studyDates: [...new Set(strArr(prog.studyDates).filter(isDateOnly))].sort(),
    topicsMastered: [...new Set(strArr(prog.topicsMastered))],
    focusSessionDates: strArr(prog.focusSessionDates).filter((s) => !Number.isNaN(Date.parse(s))).slice(-200),
    seenLessons: [...new Set(strArr(prog.seenLessons))].slice(-600),
    placement: sanitizePlacement(prog.placement),
  };
  const cards: StudyCard[] = [];
  for (const c of p.cards as unknown[]) {
    if (!c || typeof c !== "object") continue;
    const o = c as Record<string, unknown>;
    if (typeof o.id !== "string" || typeof o.front !== "string" || typeof o.back !== "string") continue;
    cards.push({
      id: o.id, subjectId: typeof o.subjectId === "string" ? o.subjectId : "",
      topicId: typeof o.topicId === "string" ? o.topicId : "",
      front: o.front, back: o.back, hint: typeof o.hint === "string" ? o.hint : undefined,
      tags: strArr(o.tags),
      ease: num(o.ease, 2.5, 1.3, 2.8), interval: Math.round(num(o.interval, 0, 0, 365)),
      repetitions: Math.floor(num(o.repetitions, 0, 0, 10000)), lapses: Math.floor(num(o.lapses, 0, 0, 10000)),
      dueDate: isDateOnly(o.dueDate) ? o.dueDate : null,
      state: o.state === "review" || o.state === "learning" ? o.state : "new",
      lastReviewedAt: typeof o.lastReviewedAt === "string" ? o.lastReviewedAt : null,
      createdAt: typeof o.createdAt === "string" ? o.createdAt : new Date().toISOString(),
    });
  }
  const plan: PlanBlock[] = [];
  if (Array.isArray(p.plan)) {
    for (const b of p.plan as unknown[]) {
      if (!b || typeof b !== "object") continue;
      const o = b as Record<string, unknown>;
      if (!isDateOnly(o.date) || typeof o.title !== "string") continue;
      plan.push({
        id: typeof o.id === "string" ? o.id : uid(), date: o.date, title: o.title,
        subjectId: typeof o.subjectId === "string" ? o.subjectId : "",
        topicId: typeof o.topicId === "string" ? o.topicId : "",
        minutes: Math.round(num(o.minutes, 10, 1, 480)),
        kind: o.kind === "practice" || o.kind === "review" || o.kind === "test" ? o.kind : "learn",
        status: o.status === "done" || o.status === "skipped" ? o.status : "todo",
      });
    }
  }
  const attempts: QuizAttempt[] = [];
  if (Array.isArray(p.attempts)) {
    for (const a of p.attempts as unknown[]) {
      if (!a || typeof a !== "object") continue;
      const o = a as Record<string, unknown>;
      if (typeof o.questionId !== "string" || typeof o.topicId !== "string") continue;
      attempts.push({
        id: typeof o.id === "string" ? o.id : uid(), questionId: o.questionId, topicId: o.topicId,
        subjectId: typeof o.subjectId === "string" ? o.subjectId : "",
        correct: o.correct === true,
        answeredAt: typeof o.answeredAt === "string" ? o.answeredAt : new Date().toISOString(),
        difficulty: typeof o.difficulty === "number" && Number.isFinite(o.difficulty) ? Math.min(3, Math.max(1, Math.round(o.difficulty))) : undefined,
        latencyMs: typeof o.latencyMs === "number" && Number.isFinite(o.latencyMs) && o.latencyMs > 0 ? Math.min(3_600_000, Math.round(o.latencyMs)) : undefined,
      });
    }
  }
  const tutorMessages: TutorMessage[] = [];
  if (Array.isArray(p.tutorMessages)) {
    for (const m of p.tutorMessages as unknown[]) {
      if (!m || typeof m !== "object") continue;
      const o = m as Record<string, unknown>;
      if (typeof o.content !== "string" || (o.role !== "user" && o.role !== "assistant")) continue;
      tutorMessages.push({ id: typeof o.id === "string" ? o.id : uid(), role: o.role, content: o.content.slice(0, 20000), intent: typeof o.intent === "string" ? o.intent : undefined, source: o.source === "byok" ? "byok" : "offline", createdAt: typeof o.createdAt === "string" ? o.createdAt : new Date().toISOString() });
    }
  }
  const pq = p.tutorPendingQuiz as Record<string, unknown> | null;
  const tutorPendingQuiz: PendingQuiz | null = pq && typeof pq.question === "string" && typeof pq.answer === "string" && typeof pq.topicTitle === "string"
    ? { question: pq.question, answer: pq.answer, topicTitle: pq.topicTitle } : null;
  const trimmedAttempts = attempts.slice(-2000);
  // Learner model: trust a valid persisted copy; otherwise rebuild by replaying
  // history so pre-model saves migrate with their background intact.
  const difficultyById = new Map(QUESTIONS.map((q) => [q.id, q.difficulty]));
  const learnerModel =
    sanitizeLearnerModel(p.learnerModel) ??
    buildLearnerModel(trimmedAttempts, { difficultyFor: (id) => difficultyById.get(id) });
  return { version: VERSION, profile, progress, cards, plan, attempts: trimmedAttempts, learnerModel, tutorMessages: tutorMessages.slice(-40), tutorPendingQuiz };
}

function loadPersisted(key: string = activeStoreKey): { data: Persisted; recovered: boolean } {
  try {
    let raw = localStorage.getItem(key);
    if (!raw && key === storageKeyFor(null)) {
      // One-time migration: pre-account installs saved under the bare prefix key.
      const legacy = localStorage.getItem(STORE_PREFIX);
      if (legacy) {
        raw = legacy;
        try { localStorage.setItem(key, legacy); localStorage.removeItem(STORE_PREFIX); } catch { /* ignore */ }
      }
    }
    if (!raw) return { data: freshState(), recovered: false };
    const data = sanitizePersisted(JSON.parse(raw) as unknown);
    if (!data.cards.length && !data.profile.onboarded) {
      // A payload that sanitizes to nothing is treated as empty, not corruption.
      const fresh = freshState();
      return { data: { ...fresh, profile: data.profile, progress: data.progress }, recovered: false };
    }
    return { data, recovered: false };
  } catch {
    try {
      const raw = localStorage.getItem(key);
      if (raw) localStorage.setItem(`${key}.backup.${Date.now()}`, raw);
    } catch { /* storage unavailable */ }
    return { data: freshState(), recovered: true };
  }
}

function loadAi(key: string = activeAiKey): AiSettings {
  try {
    let raw = localStorage.getItem(key);
    if (!raw && key === aiKeyFor(null)) {
      const legacy = localStorage.getItem(AI_PREFIX);
      if (legacy) {
        raw = legacy;
        try { localStorage.setItem(key, legacy); localStorage.removeItem(AI_PREFIX); } catch { /* ignore */ }
      }
    }
    if (raw) {
      // Never spread persisted JSON straight into settings: accept only
      // the known fields, as bounded strings, with a valid mode enum.
      // (Send-site guards in Tutor/Settings still enforce HTTPS URLs.)
      const p = JSON.parse(raw) as Partial<AiSettings>;
      const d = defaultAi();
      const str = (v: unknown, max: number, fallback: string): string =>
        typeof v === "string" ? v.slice(0, max) : fallback;
      return {
        mode: p.mode === "byok" ? "byok" : "offline",
        baseUrl: str(p.baseUrl, 500, d.baseUrl),
        model: str(p.model, 200, d.model),
        apiKey: str(p.apiKey, 512, ""),
      };
    }
  } catch { /* ignore */ }
  return defaultAi();
}

export interface StudiumState {
  profile: Profile;
  progress: Progress;
  cards: StudyCard[];
  plan: PlanBlock[];
  attempts: QuizAttempt[];
  /** Adaptive learner model: per-topic ability/confidence from question performance. */
  learnerModel: LearnerModelState;
  tutorMessages: TutorMessage[];
  tutorPendingQuiz: PendingQuiz | null;
  ai: AiSettings;
  /** Signed-in account (`google`/`demo`), or null for the guest workspace. */
  user: AuthUser | null;
  /** True while the "edit my study setup" questionnaire is open for an onboarded user. */
  setupOpen: boolean;
  storageOk: boolean;
  recovered: boolean;
  signIn: (user: AuthUser) => void;
  signOut: () => void;
  reopenOnboarding: () => void;
  completeOnboarding: (p: Partial<Profile>, topicIds: string[]) => void;
  updateProfile: (p: Partial<Profile>) => void;
  ensureCardsForTopics: (topicIds: string[]) => void;
  awardBonusXp: (amount: number) => void;
  markLessonSeen: (topicId: string) => void;
  setPlacement: (result: PlacementResult) => void;
  reviewCard: (id: string, grade: Grade) => void;
  addCard: (c: { front: string; back: string; subjectId: string; topicId: string; hint?: string }) => void;
  deleteCard: (id: string) => void;
  recordAttempt: (q: Question, correct: boolean, meta?: { latencyMs?: number; assisted?: boolean }) => void;
  togglePlanBlock: (id: string, status: PlanBlock["status"]) => void;
  generatePlan: (opts: { topicIds: string[]; orderedTopicIds?: string[]; days: number; minutesPerDay: number; examDate?: string | null; startDate?: string; mastery?: ReadonlyMap<string, { probability: number }> }) => void;
  setPlanBlocks: (blocks: PlanBlock[]) => void;
  completeFocus: (minutes: number) => void;
  setTutorMessages: (m: TutorMessage[]) => void;
  setTutorPendingQuiz: (q: PendingQuiz | null) => void;
  setAi: (a: AiSettings) => void;
  resetAll: () => void;
  exportData: () => string;
  importData: (json: string) => boolean;
}

const XP: Record<Grade, number> = { again: 2, hard: 5, good: 8, easy: 12 };

function markStudied(p: Progress): Progress {
  const today: DateOnly = todayDateOnly();
  if (p.studyDates.includes(today)) return p;
  return { ...p, studyDates: [...p.studyDates, today].sort() };
}

// Restore the signed-in user's workspace when a valid session exists.
const initUser: AuthUser | null = (() => {
  try { return loadSession(); } catch { return null; }
})();
activeStoreKey = storageKeyFor(initUser?.id ?? null);
activeAiKey = aiKeyFor(initUser?.id ?? null);

const init = loadPersisted();

// Upgrade path: onboarded students gain flashcards for their Ontario grade's
// syllabus topics that were added after their account was created.
if (init.data.profile.onboarded) {
  const gradeTopicIds = syllabusTopicsForGrade(profileGrade(init.data.profile)).map((t) => t.id);
  const missing = missingSeedCards(init.data.cards, gradeTopicIds);
  if (missing.length) init.data.cards = [...init.data.cards, ...missing];
}

export const useStudium = create<StudiumState>()((set, get) => ({
  profile: init.data.profile,
  progress: init.data.progress,
  cards: init.data.cards,
  plan: init.data.plan,
  attempts: init.data.attempts,
  learnerModel: init.data.learnerModel,
  tutorMessages: init.data.tutorMessages,
  tutorPendingQuiz: init.data.tutorPendingQuiz,
  ai: loadAi(),
  user: initUser,
  setupOpen: false,
  storageOk: true,
  recovered: init.recovered,

  signIn: (user) => {
    persistNow(); // flush the current workspace under its own key first
    const prevKey = activeStoreKey;
    const prev = get();
    const prevPersisted = toPersisted(prev);
    saveSession(user);
    activeStoreKey = storageKeyFor(user.id);
    activeAiKey = aiKeyFor(user.id);
    lastPersistedJson = "";
    let hasOwn = false;
    try { hasOwn = localStorage.getItem(activeStoreKey) !== null; } catch { /* ignore */ }
    let data: Persisted;
    let recovered = false;
    if (hasOwn) {
      ({ data, recovered } = loadPersisted(activeStoreKey));
    } else if (
      prevKey === storageKeyFor(null) &&
      (prevPersisted.profile.onboarded || prevPersisted.progress.xp > 0 || prevPersisted.attempts.length > 0)
    ) {
      // First sign-in on this device: carry the guest progress into the new
      // account instead of stranding it (guest copy remains until user resets).
      data = sanitizePersisted(JSON.parse(JSON.stringify(prevPersisted)) as unknown);
      if (!data.profile.name && user.name) data.profile = { ...data.profile, name: user.name };
    } else {
      data = freshState();
      data.profile = { ...data.profile, name: user.name };
    }
    if (data.profile.onboarded) {
      const gradeTopicIds = syllabusTopicsForGrade(profileGrade(data.profile)).map((t) => t.id);
      data.cards = [...data.cards, ...missingSeedCards(data.cards, gradeTopicIds)];
    }
    set(() => ({
      profile: data.profile, progress: data.progress, cards: data.cards, plan: data.plan,
      attempts: data.attempts, learnerModel: data.learnerModel, tutorMessages: data.tutorMessages, tutorPendingQuiz: data.tutorPendingQuiz,
      ai: loadAi(), user, setupOpen: false, recovered,
    }));
    persistNow();
  },
  signOut: () => {
    persistNow();
    clearSession();
    activeStoreKey = storageKeyFor(null);
    activeAiKey = aiKeyFor(null);
    lastPersistedJson = "";
    const { data, recovered } = loadPersisted(activeStoreKey);
    set(() => ({
      profile: data.profile, progress: data.progress, cards: data.cards, plan: data.plan,
      attempts: data.attempts, learnerModel: data.learnerModel, tutorMessages: data.tutorMessages, tutorPendingQuiz: data.tutorPendingQuiz,
      ai: loadAi(), user: null, setupOpen: false, recovered,
    }));
    persistNow();
  },
  reopenOnboarding: () => set(() => ({ setupOpen: true })),

  completeOnboarding: (p, topicIds) => {
    set((s) => {
      const progress = markStudied(s.progress);
      // Brand-new users get seed cards for *their* focused topics only —
      // a Grade 10 MPM2D student never sees another course's cards. Students
      // redoing setup keep their existing cards and gain any missing ones.
      const isNew = s.progress.xp === 0 && s.attempts.length === 0 && s.progress.totalReviews === 0;
      const cards = isNew ? missingSeedCards([], topicIds) : [...s.cards, ...missingSeedCards(s.cards, topicIds)];
      const target = p.targetDate ?? s.profile.targetDate ?? null;
      let days = 14;
      if (typeof target === "string") {
        const diff = Math.round((Date.parse(`${target}T12:00:00`) - Date.parse(`${todayDateOnly()}T12:00:00`)) / 86400000);
        if (diff >= 0) days = Math.min(180, Math.max(7, diff + 1));
      }
      return {
        profile: { ...s.profile, ...p, onboarded: true },
        progress: { ...progress, xp: progress.xp + 20 },
        cards,
        setupOpen: false,
        plan: buildPlan({ orderedTopicIds: topicIds, topicIds, days, minutesPerDay: p.dailyGoalMinutes ?? s.profile.dailyGoalMinutes, mastery: masteryMapForTopics(s.learnerModel, topicIds) }),
      };
    });
  },
  updateProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
  ensureCardsForTopics: (topicIds) =>
    set((s) => {
      const added = missingSeedCards(s.cards, topicIds);
      return added.length ? { cards: [...s.cards, ...added] } : {};
    }),
  awardBonusXp: (amount) =>
    set((s) => ({
      progress: { ...markStudied(s.progress), xp: s.progress.xp + Math.max(0, Math.round(amount)) },
    })),
  markLessonSeen: (topicId) =>
    set((s) => ({
      progress: {
        ...markStudied(s.progress),
        seenLessons: s.progress.seenLessons?.includes(topicId)
          ? s.progress.seenLessons
          : [...(s.progress.seenLessons ?? []), topicId],
      },
    })),
  setPlacement: (result) =>
    set((s) => {
      const clean = sanitizePlacement(result);
      // Seed the learner model weakly from placement accuracies (per grade topic,
      // only where no real attempts exist yet — evidence always wins later).
      let learnerModel = s.learnerModel;
      if (clean) {
        learnerModel = cloneLearnerModel(s.learnerModel);
        for (const t of syllabusTopicsForGrade(clean.grade)) {
          const acc = clean.accuracyBySubject[t.subjectId];
          if (acc !== undefined) seedTopicPrior(learnerModel, t.id, acc);
        }
      }
      return { progress: { ...markStudied(s.progress), placement: clean }, learnerModel };
    }),
  reviewCard: (id, grade) =>
    set((s) => {
      if (!s.cards.some((c) => c.id === id)) return {};
      const today = todayDateOnly();
      const cards = s.cards.map((c) => {
        if (c.id !== id) return c;
        const r = reviewCard(c, grade, today);
        return { ...c, ...r, lastReviewedAt: new Date().toISOString() };
      });
      const progress = markStudied({
        ...s.progress, totalReviews: s.progress.totalReviews + 1, xp: s.progress.xp + XP[grade],
      });
      return { cards, progress };
    }),
  addCard: (c) =>
    set((s) => ({
      cards: [...s.cards, {
        id: uid(), subjectId: c.subjectId, topicId: c.topicId, front: c.front, back: c.back,
        hint: c.hint || undefined, tags: [], ease: 2.5, interval: 0, repetitions: 0, lapses: 0,
        dueDate: null, state: "new" as const, lastReviewedAt: null, createdAt: new Date().toISOString(),
      }],
    })),
  deleteCard: (id) =>
    set((s) => ({ cards: s.cards.filter((c) => c.id !== id) })),
  recordAttempt: (q, correct, meta) =>
    set((s) => {
      const latencyMs =
        meta?.latencyMs !== undefined && Number.isFinite(meta.latencyMs) && meta.latencyMs > 0
          ? Math.min(3_600_000, Math.round(meta.latencyMs))
          : undefined;
      const attempts = [...s.attempts, {
        id: uid(), questionId: q.id, topicId: q.topicId, subjectId: q.subjectId,
        correct, answeredAt: new Date().toISOString(), difficulty: q.difficulty, latencyMs,
        assisted: meta?.assisted === true || undefined,
      }].slice(-2000);
      // Adaptive background: difficulty-aware ability update (lib/learner-model.ts).
      const learnerModel = cloneLearnerModel(s.learnerModel);
      recordOutcome(learnerModel, {
        topicId: q.topicId, subjectId: q.subjectId, difficulty: q.difficulty,
        correct, questionId: q.id, latencyMs,
      });
      const progress = markStudied({
        ...s.progress,
        quizAnswered: s.progress.quizAnswered + 1,
        quizCorrect: s.progress.quizCorrect + (correct ? 1 : 0),
        xp: s.progress.xp + (correct && meta?.assisted !== true ? 10 : 0), // wrong or hint-assisted answers earn no XP
      });
      // Mastery follows recent evidence only: later weak practice removes the badge.
      const mastered = computeMasteredTopics(attempts);
      return { attempts, learnerModel, progress: { ...progress, topicsMastered: mastered } };
    }),
  togglePlanBlock: (id, status) =>
    set((s) => ({ plan: s.plan.map((b) => (b.id === id ? { ...b, status } : b)) })),
  generatePlan: (opts) => set(() => ({ plan: buildPlan(opts) })),
  setPlanBlocks: (blocks) => set(() => ({ plan: blocks })),
  completeFocus: (minutes) =>
    set((s) => {
      const progress = markStudied({
        ...s.progress, focusMinutes: s.progress.focusMinutes + minutes, xp: s.progress.xp + minutes,
        focusSessionDates: [...(s.progress.focusSessionDates ?? []), new Date().toISOString()].slice(-200),
      });
      return { progress };
    }),
  setTutorMessages: (m) => set(() => ({ tutorMessages: m.slice(-40) })),
  setTutorPendingQuiz: (q) => set(() => ({ tutorPendingQuiz: q })),
  setAi: (a) => {
    let ok = true;
    try { localStorage.setItem(activeAiKey, JSON.stringify(a)); } catch { ok = false; }
    set(() => ({ ai: a, ...(ok ? {} : { storageOk: false }) }));
  },
  resetAll: () => {
    try {
      // Reset only the active workspace (this user's), never another account's.
      localStorage.removeItem(activeStoreKey);
      localStorage.removeItem(activeAiKey);
      localStorage.removeItem(STORE_PREFIX);
      localStorage.removeItem(AI_PREFIX);
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k?.startsWith(`${activeStoreKey}.backup.`) || k?.startsWith("studium.backup.")) localStorage.removeItem(k);
      }
    } catch { /* ignore */ }
    const f = freshState();
    set(() => ({
      profile: f.profile, progress: f.progress, cards: f.cards, plan: f.plan,
      attempts: [], learnerModel: f.learnerModel, tutorMessages: [], tutorPendingQuiz: null, ai: defaultAi(),
      user: get().user, setupOpen: false, recovered: false, storageOk: true,
    }));
    lastPersistedJson = "";
    persistNow();
  },
  exportData: () => {
    const s = get();
    const payload: Persisted = {
      version: VERSION, profile: s.profile, progress: s.progress, cards: s.cards,
      plan: s.plan, attempts: s.attempts, learnerModel: s.learnerModel, tutorMessages: s.tutorMessages,
      tutorPendingQuiz: s.tutorPendingQuiz,
    };
    return JSON.stringify(payload, null, 2);
  },
  importData: (json) => {
    try {
      const data = sanitizePersisted(JSON.parse(json) as unknown);
      set(() => ({
        profile: data.profile, progress: data.progress, cards: data.cards, plan: data.plan,
        attempts: data.attempts, learnerModel: data.learnerModel, tutorMessages: data.tutorMessages,
        tutorPendingQuiz: data.tutorPendingQuiz, recovered: false,
      }));
      persistNow();
      return true;
    } catch { return false; }
  },
}));

function toPersisted(s: StudiumState): Persisted {
  return {
    version: VERSION, profile: s.profile, progress: s.progress, cards: s.cards,
    plan: s.plan, attempts: s.attempts, learnerModel: s.learnerModel, tutorMessages: s.tutorMessages,
    tutorPendingQuiz: s.tutorPendingQuiz,
  };
}

let lastPersistedJson = "";

/** Write the active workspace to localStorage now (API key excluded — it lives under the per-user AI key). */
function persistNow(): void {
  const s = useStudium.getState();
  try {
    const json = JSON.stringify(toPersisted(s));
    if (json === lastPersistedJson) return;
    localStorage.setItem(activeStoreKey, json);
    lastPersistedJson = json;
    if (!s.storageOk) useStudium.setState({ storageOk: true });
  } catch {
    if (s.storageOk) useStudium.setState({ storageOk: false });
  }
}

// Debounced persistence, skipped when only non-persisted fields (storageOk/ai) changed.
let saveTimer: ReturnType<typeof setTimeout> | undefined;
useStudium.subscribe((s) => {
  let json: string;
  try { json = JSON.stringify(toPersisted(s)); } catch { return; }
  if (json === lastPersistedJson) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persistNow, 150);
});
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", persistNow);
}
