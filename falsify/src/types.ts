export type SimKind = "gravity" | "fractions" | "multiply" | "seasons" | "tree" | "coin" | "impetus";

export interface ProbeOption {
  id: string;
  label: string;
}

export interface Probe {
  question: string;
  options: ProbeOption[];
  correctId: string;
  why: string;
}

export type ReadingMode = "standard" | "plain" | "eli5";

export interface BeliefLab {
  id: string;
  expNo: string;
  sim: SimKind;
  subject: string;
  title: string;
  /** The misconception, phrased the way a student's brain would say it. */
  brainSays: string;
  probe: Probe;
  /** Separate diagnostic variant so the assessment never re-asks the lab's own prediction question. */
  diagnose?: Probe;
  observeCaption: string;
  resultLine: string;
  /** One memorable, true "wait, really?" fact. */
  stat: string;
  explain: {
    model: string;
    plain: string;
    eli5: string;
  };
  rebuild: Probe[];
}

export type BeliefStatus = "untested" | "sound" | "shaky" | "false" | "repaired";

export interface CalRecord {
  beliefId: string;
  context: "diagnose" | "predict" | "rebuild";
  correct: boolean;
  /** 0–100: how sure the student said they were (50 = pure guess on a 2-choice item). */
  confidence: number;
  date: string; // YYYY-MM-DD
}

export interface LabProgress {
  predictCorrect: boolean | null;
  predictConfidence: number | null;
  rebuildFirstTry: number; // 0–2
  repaired: boolean;
  simRun: boolean;
}

export interface FalsifySettings {
  readingMode: ReadingMode;
  dyslexia: boolean;
  tts: boolean;
  ttsRate: number; // 0.7–1.3
}

export type ViewName = "home" | "diagnose" | "lab" | "calibration" | "settings";
