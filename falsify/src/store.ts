import { create } from "zustand";
import type { CalRecord, FalsifySettings, LabProgress, ViewName } from "./types";
import { BELIEFS } from "./data/beliefs";

const STORE_KEY = "falsify.store.v1";
const BACKUP_PREFIX = "falsify.backup.";
const CONTEXTS = ["diagnose", "predict", "rebuild"] as const;

export function defaultLabProgress(): LabProgress {
  return { predictCorrect: null, predictConfidence: null, rebuildFirstTry: 0, repaired: false, simRun: false };
}

function emptyProgress(): Record<string, LabProgress> {
  const out: Record<string, LabProgress> = {};
  for (const b of BELIEFS) out[b.id] = defaultLabProgress();
  return out;
}

const DEFAULT_SETTINGS: FalsifySettings = { readingMode: "standard", dyslexia: false, tts: true, ttsRate: 1 };

interface Persisted {
  version: number;
  onboarded: boolean;
  name: string;
  settings: FalsifySettings;
  records: CalRecord[];
  labProgress: Record<string, LabProgress>;
}

function seedState(): Persisted {
  return {
    version: 1,
    onboarded: false,
    name: "",
    settings: { ...DEFAULT_SETTINGS },
    records: [],
    labProgress: emptyProgress(),
  };
}

function clamp(n: unknown, lo: number, hi: number, fallback: number): number {
  const v = typeof n === "number" && Number.isFinite(n) ? n : fallback;
  return Math.min(hi, Math.max(lo, v));
}

function sanitize(raw: unknown): Persisted {
  const seed = seedState();
  if (!raw || typeof raw !== "object") return seed;
  const r = raw as Partial<Persisted> & { settings?: Partial<FalsifySettings> };
  const records: CalRecord[] = [];
  if (Array.isArray(r.records)) {
    for (const rec of r.records.slice(-500)) {
      if (!rec || typeof rec !== "object") continue;
      const x = rec as Partial<CalRecord>;
      if (typeof x.beliefId !== "string" || !BELIEFS.some((b) => b.id === x.beliefId)) continue;
      if (typeof x.correct !== "boolean") continue;
      records.push({
        beliefId: x.beliefId,
        context: (CONTEXTS as readonly string[]).includes(x.context ?? "") ? (x.context as CalRecord["context"]) : "diagnose",
        correct: x.correct,
        confidence: clamp(x.confidence, 0, 100, 50),
        date: typeof x.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x.date) ? x.date : new Date().toISOString().slice(0, 10),
      });
    }
  }
  const labProgress = emptyProgress();
  if (r.labProgress && typeof r.labProgress === "object") {
    for (const b of BELIEFS) {
      const p = (r.labProgress as Record<string, Partial<LabProgress>>)[b.id];
      if (!p) continue;
      labProgress[b.id] = {
        predictCorrect: typeof p.predictCorrect === "boolean" ? p.predictCorrect : null,
        predictConfidence: typeof p.predictConfidence === "number" ? clamp(p.predictConfidence, 0, 100, 50) : null,
        rebuildFirstTry: clamp(p.rebuildFirstTry, 0, 2, 0),
        repaired: p.repaired === true,
        simRun: p.simRun === true,
      };
    }
  }
  return {
    version: 1,
    onboarded: r.onboarded === true,
    name: typeof r.name === "string" ? r.name.slice(0, 60) : "",
    settings: {
      readingMode: r.settings?.readingMode === "plain" || r.settings?.readingMode === "eli5" ? r.settings.readingMode : "standard",
      dyslexia: r.settings?.dyslexia === true,
      tts: r.settings?.tts !== false,
      ttsRate: clamp(r.settings?.ttsRate, 0.7, 1.3, 1),
    },
    records,
    labProgress,
  };
}

function loadPersisted(): { data: Persisted; recovered: boolean } {
  try {
    const rawText = localStorage.getItem(STORE_KEY);
    if (!rawText) return { data: seedState(), recovered: false };
    const parsed: unknown = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || (parsed as { version?: unknown }).version !== 1) {
      throw new Error("bad schema");
    }
    return { data: sanitize(parsed), recovered: false };
  } catch {
    try {
      const rawText = localStorage.getItem(STORE_KEY);
      if (rawText) localStorage.setItem(BACKUP_PREFIX + String(Date.now()), rawText);
    } catch {
      /* storage unavailable — boot fresh anyway */
    }
    return { data: seedState(), recovered: true };
  }
}

interface FalsifyState extends Persisted {
  recovered: boolean;
  view: ViewName;
  currentLabId: string | null;
  diagnoseRun: number;
  setView: (v: ViewName) => void;
  openLab: (id: string) => void;
  restartDiagnose: () => void;
  completeOnboarding: (name: string) => void;
  setName: (name: string) => void;
  setSettings: (s: Partial<FalsifySettings>) => void;
  record: (r: Omit<CalRecord, "date">) => void;
  setLabProgress: (id: string, p: Partial<LabProgress>) => void;
  resetLab: (id: string) => void;
  dismissRecovery: () => void;
  listBackups: () => { key: string; at: number }[];
  restoreBackup: (key: string) => boolean;
  resetAll: () => void;
  exportData: () => string;
}

const { data: initial, recovered: initialRecovered } = loadPersisted();

export const useFalsify = create<FalsifyState>()((set, get) => ({
  ...initial,
  recovered: initialRecovered,
  view: "home",
  currentLabId: null,
  diagnoseRun: 0,

  setView: (view) => set({ view }),
  openLab: (id) => set({ view: "lab", currentLabId: id }),
  restartDiagnose: () => set((s) => ({ diagnoseRun: s.diagnoseRun + 1, view: "diagnose" })),
  completeOnboarding: (name) => set({ onboarded: true, name: name.trim().slice(0, 60) }),
  setName: (name) => set({ name: name.slice(0, 60) }),
  setSettings: (settings) => set((s) => ({ settings: { ...s.settings, ...settings } })),
  record: (r) =>
    set((s) => ({
      records: [...s.records, { ...r, date: new Date().toISOString().slice(0, 10) }].slice(-500),
    })),
  setLabProgress: (id, p) =>
    set((s) => ({ labProgress: { ...s.labProgress, [id]: { ...(s.labProgress[id] ?? defaultLabProgress()), ...p } } })),
  resetLab: (id) => set((s) => ({ labProgress: { ...s.labProgress, [id]: defaultLabProgress() } })),
  dismissRecovery: () => set({ recovered: false }),
  listBackups: () => {
    try {
      return Object.keys(localStorage)
        .filter((k) => k.startsWith(BACKUP_PREFIX))
        .map((k) => ({ key: k, at: Number(k.slice(BACKUP_PREFIX.length)) || 0 }))
        .sort((a, b) => b.at - a.at);
    } catch {
      return [];
    }
  },
  restoreBackup: (key) => {
    try {
      const rawText = localStorage.getItem(key);
      if (!rawText) return false;
      const parsed: unknown = JSON.parse(rawText);
      if (!parsed || typeof parsed !== "object" || (parsed as { version?: unknown }).version !== 1) return false;
      set({ ...sanitize(parsed), recovered: false });
      return true;
    } catch {
      return false;
    }
  },
  resetAll: () => {
    try {
      localStorage.removeItem(STORE_KEY);
      for (const k of Object.keys(localStorage)) if (k.startsWith(BACKUP_PREFIX)) localStorage.removeItem(k);
    } catch {
      /* ignore */
    }
    set({ ...seedState(), recovered: false, view: "home", currentLabId: null });
    persistNow();
  },
  exportData: () => {
    const s = get();
    const payload: Persisted = {
      version: 1,
      onboarded: s.onboarded,
      name: s.name,
      settings: s.settings,
      records: s.records,
      labProgress: s.labProgress,
    };
    return JSON.stringify(payload, null, 2);
  },
}));

function persistNow(): void {
  try {
    const s = useFalsify.getState();
    const payload: Persisted = {
      version: 1,
      onboarded: s.onboarded,
      name: s.name,
      settings: s.settings,
      records: s.records,
      labProgress: s.labProgress,
    };
    localStorage.setItem(STORE_KEY, JSON.stringify(payload));
  } catch {
    /* private mode / quota — app still works in-memory */
  }
}

let lastSavedJson = "";
useFalsify.subscribe((s) => {
  const json = JSON.stringify({
    v: s.version, o: s.onboarded, n: s.name, s: s.settings, r: s.records, l: s.labProgress,
  });
  if (json === lastSavedJson) return;
  lastSavedJson = json;
  persistNow();
});

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", persistNow);
}
