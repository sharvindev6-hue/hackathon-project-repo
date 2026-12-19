import { useMemo, useState } from "react";
import { useStudium } from "./store";
import { TOPICS } from "./data/curriculum";
import { todayDateOnly } from "./lib/dates";
import { deriveStreak } from "./lib/stats";
import { isDueCard } from "./lib/sm2";
import type { NavOpts, ViewName } from "./types";
import { profileGrade } from "./types";
import { courseShortLabel, provinceName } from "./lib/personalization";
import { Dashboard } from "./features/Dashboard";
import { Tutor } from "./features/Tutor";
import { Planner } from "./features/Planner";
import { ProgressView } from "./features/ProgressView";
import { SettingsView } from "./features/SettingsView";
import { Flashcards } from "./features/Flashcards";
import { Quiz } from "./features/Quiz";
import { FocusTimer } from "./features/FocusTimer";
import { SyllabusView } from "./features/Syllabus";
import { PathView } from "./features/Path";
import { MathPathwayView } from "./features/MathPathway";
import { MathLabView } from "./features/MathLab";
import { LessonView } from "./features/Lesson";
import { Onboarding } from "./features/Onboarding";
import { PlacementView } from "./features/Placement";
import { DesignHomepage } from "./features/DesignHomepage";
import {
  IconCards, IconChart, IconFlame, IconFlask, IconGear, IconGlobe, IconHome, IconPath, IconQuiz,
} from "./components/icons";
import "./redesign.css"; // premium design layer — must stay the LAST import so it wins the cascade

// Six things only (user directive — everything else lives inside these
// screens or behind the topbar gear): Today (plan + tutor + focus links),
// Learn (Path; syllabus guidebook + math course routes linked from there),
// Cards, Quiz, Lab (Math Lab), Progress (placement retake linked there).
// Every activity on these screens earns the same single points balance (XP pill).
const NAV: { view: ViewName; label: string; Icon: () => React.ReactNode; mobile: boolean }[] = [
  { view: "dashboard", label: "Today", Icon: IconHome, mobile: true },
  { view: "path", label: "Learn", Icon: IconPath, mobile: true },
  { view: "flashcards", label: "Cards", Icon: IconCards, mobile: true },
  { view: "quiz", label: "Quiz", Icon: IconQuiz, mobile: true },
  { view: "mathlab", label: "Lab", Icon: IconFlask, mobile: true },
  { view: "progress", label: "Progress", Icon: IconChart, mobile: true },
];

const TITLES: Record<ViewName, string> = {
  dashboard: "Today",
  path: "Learning Path",
  lesson: "Lesson",
  placement: "Placement Check",
  tutor: "AI Tutor",
  flashcards: "Flashcards",
  quiz: "Quiz",
  planner: "Study Planner",
  syllabus: "Ontario Syllabus",
  mathpath: "Math Path",
  mathlab: "Math Lab",
  focus: "Focus Timer",
  progress: "Progress",
  settings: "Settings",
};

export default function App() {
  const [view, setView] = useState<ViewName>("dashboard");
  const [quizNav, setQuizNav] = useState<{ subjectId?: string; topicId?: string; nonce: number }>({ nonce: 0 });
  const [lessonNav, setLessonNav] = useState<{ topicId?: string; nonce: number }>({ nonce: 0 });
  const [tutorSeed, setTutorSeed] = useState<{ prompt?: string; nonce: number }>({ nonce: 0 });
  const profile = useStudium((s) => s.profile);
  const user = useStudium((s) => s.user);
  const setupOpen = useStudium((s) => s.setupOpen);
  const progress = useStudium((s) => s.progress);
  const cards = useStudium((s) => s.cards);
  const storageOk = useStudium((s) => s.storageOk);
  const recovered = useStudium((s) => s.recovered);
  // First-time visitors land on the public homepage; returning students
  // (profile onboarded) go straight into the app as before.
  const [entered, setEntered] = useState(() => profile.onboarded);
  const recordAttempt = useStudium((s) => s.recordAttempt);
  const reviewCard = useStudium((s) => s.reviewCard);
  const addCard = useStudium((s) => s.addCard);
  const deleteCard = useStudium((s) => s.deleteCard);
  const completeFocus = useStudium((s) => s.completeFocus);

  const dueCount = useMemo(() => {
    const t = todayDateOnly();
    return cards.filter((c) => isDueCard(c, t)).length;
  }, [cards]);

  const go = (v: ViewName, opts?: NavOpts) => {
    if (v === "quiz") {
      setQuizNav({ subjectId: opts?.subjectId, topicId: opts?.topicId, nonce: Date.now() });
    }
    if (v === "lesson") {
      setLessonNav({ topicId: opts?.topicId, nonce: Date.now() });
    }
    if (v === "tutor" && opts?.topicId) {
      const t = TOPICS.find((x) => x.id === opts.topicId);
      if (t) setTutorSeed({ prompt: `Explain ${t.title}`, nonce: Date.now() });
    }
    if (v !== view) window.scrollTo({ top: 0 });
    setView(v);
  };

  const enterApp = (topicId?: string) => {
    setEntered(true);
    if (topicId) go("lesson", { topicId });
  };

  const streakNow = deriveStreak(progress.studyDates).current;
  const todayStr = todayDateOnly();
  const focusSessionsToday = (progress.focusSessionDates ?? []).filter((d) => d.slice(0, 10) === todayStr).length;

  const initial = profile.name.trim() ? profile.name.trim()[0]!.toUpperCase() : "S";
  const focusLabel = profile.focusedCourses?.length
    ? profile.focusedCourses.map(courseShortLabel).join(", ")
    : `Grade ${profileGrade(profile)}`;

  if (!entered) {
    return <DesignHomepage onEnter={enterApp} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>
            <span className="brand-name">Studium</span>
            <span className="brand-tag">Study calmly. Remember deeply.</span>
          </span>
        </div>
        <nav className="side-nav" aria-label="Primary">
          {NAV.map(({ view: v, label, Icon }) => (
            <button key={v} className={`side-item ${view === v ? "active" : ""}`} onClick={() => go(v)} aria-current={view === v ? "page" : undefined}>
              <Icon />
              <span className="side-label">{label}</span>
              {v === "flashcards" && dueCount > 0 && <span className="side-badge">{dueCount}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div>
            <span className="streak-pill"><IconFlame /> {streakNow} day streak</span>
          </div>
          <div className="user-chip">
            {user?.avatarUrl ? (
              <img className="avatar" src={user.avatarUrl} alt="" referrerPolicy="no-referrer" />
            ) : (
              <span className="avatar" aria-hidden="true">{initial}</span>
            )}
            <span className="user-meta">
              <span style={{ display: "block", fontWeight: 600, fontSize: 14, lineHeight: 1.25 }}>{profile.name || user?.name || "New student"}</span>
              <span className="small">
                {progress.xp} XP · {focusLabel}
                {user ? ` · ${user.provider === "demo" ? "Demo" : "Google"}` : " · Guest"}
              </span>
              <span className="small">{provinceName(profile.province)} · Grade {profileGrade(profile)}{user?.email ? ` · ${user.email}` : ""}</span>
            </span>
          </div>
        </div>
      </aside>

      <div className="main-col">
        <header className="topbar">
          <span className="topbar-title">{TITLES[view]}</span>
          <span className="topbar-spacer" />
          <span className="xp-pill mono" title="Experience points">{progress.xp} XP</span>
          <span className="streak-pill"><IconFlame /> {streakNow}</span>
          <button className="icon-btn" aria-label="View homepage" title="View homepage" onClick={() => setEntered(false)}><IconGlobe /></button>
          <button className="icon-btn" aria-label="Settings" onClick={() => go("settings")}><IconGear /></button>
        </header>

        <main className="main-inner">
          {recovered && (
            <div className="banner" role="status">
              <span>We found damaged saved data, kept a backup copy, and started you fresh with the full starter library — nothing is broken.</span>
            </div>
          )}
          {!storageOk && (
            <div className="banner" role="status">
              <span><strong>Saving is unavailable</strong> in this browser session (storage may be full or blocked). Your studying still works — export a backup from Settings to keep it safe.</span>
            </div>
          )}
          {/* Views stay mounted (hidden) so sessions — focus timer, quiz, tutor — survive navigation. */}
          <div className="view-enter" style={{ display: view === "dashboard" ? undefined : "none" }} hidden={view !== "dashboard"}>
            <Dashboard go={go} />
          </div>
          <div style={{ display: view === "tutor" ? undefined : "none" }} hidden={view !== "tutor"}>
            <Tutor seedPrompt={tutorSeed.prompt} seedNonce={tutorSeed.nonce} />
          </div>
          <div style={{ display: view === "flashcards" ? undefined : "none" }} hidden={view !== "flashcards"}>
            <Flashcards cards={cards} onReview={reviewCard} onAddCard={addCard} onDeleteCard={deleteCard} />
          </div>
          <div style={{ display: view === "quiz" ? undefined : "none" }} hidden={view !== "quiz"}>
            <Quiz
              key={`${quizNav.subjectId ?? ""}-${quizNav.topicId ?? ""}-${quizNav.nonce}`}
              initialSubjectId={quizNav.subjectId}
              initialTopicId={quizNav.topicId}
              onAttempt={recordAttempt}
            />
          </div>
          <div style={{ display: view === "planner" ? undefined : "none" }} hidden={view !== "planner"}>
            <Planner go={go} />
          </div>
          <div style={{ display: view === "syllabus" ? undefined : "none" }} hidden={view !== "syllabus"}>
            <SyllabusView go={go} />
          </div>
          <div style={{ display: view === "path" ? undefined : "none" }} hidden={view !== "path"}>
            <PathView go={go} />
          </div>
          <div style={{ display: view === "mathpath" ? undefined : "none" }} hidden={view !== "mathpath"}>
            <MathPathwayView go={go} />
          </div>
          <div style={{ display: view === "mathlab" ? undefined : "none" }} hidden={view !== "mathlab"}>
            <MathLabView />
          </div>
          <div style={{ display: view === "lesson" ? undefined : "none" }} hidden={view !== "lesson"}>
            <LessonView key={`${lessonNav.topicId ?? ""}-${lessonNav.nonce}`} go={go} topicId={lessonNav.topicId} />
          </div>
          <div style={{ display: view === "placement" ? undefined : "none" }} hidden={view !== "placement"}>
            <PlacementView go={go} />
          </div>
          <div style={{ display: view === "focus" ? undefined : "none" }} hidden={view !== "focus"}>
            <FocusTimer onComplete={completeFocus} sessionsToday={focusSessionsToday} defaultTask={profile.name ? `${profile.name.split(/\s+/)[0]}'s focus session` : "Focus session"} />
          </div>
          <div style={{ display: view === "progress" ? undefined : "none" }} hidden={view !== "progress"}>
            <ProgressView go={go} />
          </div>
          <div style={{ display: view === "settings" ? undefined : "none" }} hidden={view !== "settings"}>
            <SettingsView />
          </div>
        </main>
      </div>

      <nav className="bottom-nav" aria-label="Primary mobile">
        {NAV.filter((n) => n.mobile).map(({ view: v, label, Icon }) => (
          <button key={v} className={`bottom-item ${view === v ? "active" : ""}`} onClick={() => go(v)} aria-current={view === v ? "page" : undefined}>
            <Icon />
            {label}
          </button>
        ))}
      </nav>

      {entered && (!profile.onboarded || setupOpen) && (
        <Onboarding key={setupOpen ? "edit" : "first"} onFinish={(takePlacement) => { if (takePlacement) go("placement"); }} />
      )}
    </div>
  );
}

