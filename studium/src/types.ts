// Shared domain types for Studium. Workers: import from here, do not redefine.

export type Grade = "again" | "hard" | "good" | "easy";
export type DateOnly = string; // "YYYY-MM-DD" local

/** Question difficulty band (shared by placement + learner model). */
export type Difficulty = 1 | 2 | 3;

export interface StudyCard {
  id: string;
  subjectId: string;
  topicId: string;
  front: string;
  back: string;
  hint?: string;
  tags: string[];
  ease: number;
  interval: number; // days
  repetitions: number;
  lapses: number;
  dueDate: DateOnly | null; // null = new
  state: "new" | "learning" | "review";
  lastReviewedAt: string | null;
  createdAt: string;
}

export interface Question {
  id: string;
  subjectId: string;
  topicId: string;
  type: "mcq" | "numeric";
  prompt: string;
  options?: string[]; // for mcq, includes correct answer (UI shuffles)
  answer: string;
  explanation: string;
  difficulty: Difficulty;
}

export interface Topic {
  id: string;
  subjectId: string;
  title: string;
  level: "Foundation" | "Core" | "Exam";
  blurb: string;
  definition: string;
  eli5: string;
  steps: string[];
  example: string;
  aliases: string[];
  keywords: string[];
  practice: { q: string; a: string };
  /** Ontario syllabus mapping (optional on legacy topics). */
  grade?: number; // 7..12
  course?: string; // e.g. "MTH1W — Grade 9 Mathematics (De-streamed)"
  unit?: string; // Ontario strand / unit name
  outcomes?: string[]; // paraphrased curriculum expectations
  prereq?: string[]; // topic ids that should come first
}

/** One seed flashcard before it becomes a StudyCard in the store. */
export interface SeedCardInput {
  subjectId: string;
  topicId: string;
  front: string;
  back: string;
  hint: string;
}

/** A syllabus topic bundled with its quiz questions and flashcards. */
export interface SyllabusEntry {
  topic: Topic;
  questions: Question[];
  cards: SeedCardInput[];
}

export interface Subject {
  id: string;
  name: string;
  color: string; // muted scholarly subject color
  tint: string;
  topics: string[]; // topic ids
}

export interface TutorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  intent?: string;
  source?: "offline" | "byok";
  createdAt: string;
}

export interface PendingQuiz {
  question: string;
  answer: string;
  topicTitle: string;
}

export interface PlanBlock {
  id: string;
  date: DateOnly;
  title: string;
  subjectId: string;
  topicId: string;
  minutes: number;
  kind: "learn" | "practice" | "review" | "test";
  status: "todo" | "done" | "skipped";
}

/** Why the student is studying — drives the plan horizon and Dashboard framing. */
export type StudyGoal = "catch-up" | "keep-up" | "exam-prep" | "get-ahead" | "prerequisite";

/** How the tutor should help first. `eli5` also flips the ELI5 toggle. */
export type HelpStyle = "hints" | "steps" | "eli5";

/** A signed-in account. `google` = verified by Google Identity Services/Firebase; `demo` = local-only demo identity. */
export interface AuthUser {
  /** Google `sub` claim, or `demo-<slug>` for demo accounts. Keys the per-user workspace. */
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  provider: "google" | "demo";
}

export interface Profile {
  name: string;
  level: "Foundation" | "Core" | "Exam";
  /** Ontario grade 7–12; optional for older saved profiles (default 9). */
  grade?: number;
  dailyGoalMinutes: number;
  eli5: boolean;
  onboarded: boolean;
  /** Home province/territory code ("ON" default) or "CA"/"INTL" — set by the setup questionnaire. */
  province?: string;
  /** Subject ids the student is actually taking (setup questionnaire). */
  focusedSubjects?: string[];
  /** Exact Canadian course codes selected, e.g. "MPM2D - Principles of Mathematics Grade 10 (Academic)". */
  focusedCourses?: string[];
  /** The student's mathematics course for their grade (a focusedCourses entry), when taking math. */
  mathCourse?: string;
  goal?: StudyGoal;
  /** YYYY-MM-DD the student is studying towards (exam/term), or null for no fixed date. */
  targetDate?: DateOnly | null;
  studyDaysPerWeek?: number;
  /** Self-rated confidence per focused subject: 1 = not yet, 2 = getting there, 3 = confident. */
  confidence?: Record<string, 1 | 2 | 3>;
  /** Free-text "what feels hard" from setup, shown back in Settings. */
  weakTopics?: string;
  helpStyle?: HelpStyle;
}

/** Ontario grade for a profile, defaulting older saves to Grade 9. */
export const profileGrade = (p: Profile): number =>
  typeof p.grade === "number" && p.grade >= 7 && p.grade <= 12 ? Math.round(p.grade) : 9;

/** Difficulty band derived from an Ontario grade. */
export const levelForGrade = (grade: number): Profile["level"] =>
  grade <= 8 ? "Foundation" : grade <= 10 ? "Core" : "Exam";

/** Result of the adaptive Placement Check (IXL-style diagnostic). */
export interface PlacementResult {
  date: string; // YYYY-MM-DD
  grade: number;
  accuracyBySubject: Record<string, number>; // subjectId -> 0..1
  answered: number;
  correct: number;
}

export interface Progress {
  xp: number;
  totalReviews: number;
  quizAnswered: number;
  quizCorrect: number;
  focusMinutes: number;
  studyDates: DateOnly[]; // sorted unique
  topicsMastered: string[]; // legacy proven set (quiz >= 80% on topic); the learner model in lib/learner-model.ts is the adaptive source of truth
  focusSessionDates?: string[]; // ISO timestamps of completed focus sessions
  seenLessons?: string[]; // topic ids whose lesson was opened
  placement?: PlacementResult | null;
}

export interface QuizAttempt {
  id: string;
  questionId: string;
  topicId: string;
  subjectId: string;
  correct: boolean;
  answeredAt: string;
  /** Difficulty (1|2|3) of the question as served — snapshot for the learner model; absent on legacy attempts (rebuilt from the bank). */
  difficulty?: number;
  /** Response time in ms when the UI measured it (fluency signal only). */
  latencyMs?: number;
  /** True when hints were shown before answering: helps learning, does not count toward Exam-ready. */
  assisted?: boolean;
}

export type ViewName =
  | "dashboard" | "path" | "lesson" | "placement" | "tutor" | "flashcards" | "quiz"
  | "planner" | "syllabus" | "mathpath" | "mathlab" | "focus" | "progress" | "settings";

export interface NavOpts {
  subjectId?: string;
  topicId?: string;
}

export interface AiSettings {
  mode: "offline" | "byok";
  baseUrl: string;
  model: string;
  apiKey: string; // stored only in separate local key, never exported
}
