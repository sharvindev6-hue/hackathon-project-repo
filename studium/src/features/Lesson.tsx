import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { useStudium } from "../store";
import {
  SUBJECTS, questionsForTopic, syllabusTopicsForGrade, topicById,
} from "../data/curriculum";
import { masteryByTopic } from "../lib/insights";
import { widgetForTopic, type WidgetKey } from "../lib/widget-map";
import { profileGrade } from "../types";
import type { NavOpts, ViewName } from "../types";
import { IconArrow, IconCheck } from "../components/icons";
import { AlgebraBalance } from "./widgets/AlgebraBalance";
import { AngleBuilder } from "./widgets/AngleBuilder";
import { BarChartBuilder } from "./widgets/BarChartBuilder";
import { BoxPlotExplorer } from "./widgets/BoxPlotExplorer";
import { CircleMeasure } from "./widgets/CircleMeasure";
import { CoordinatePlane } from "./widgets/CoordinatePlane";
import { FractionBars } from "./widgets/FractionBars";
import { FunctionGrapher } from "./widgets/FunctionGrapher";
import { LinearExplorer } from "./widgets/LinearExplorer";
import { IntegerChips, NumberLine } from "./widgets/NumberLine";
import { PercentBar } from "./widgets/PercentBar";
import { PlaceValue } from "./widgets/PlaceValue";
import { PythagorasLab } from "./widgets/PythagorasLab";
import { RateSecant } from "./widgets/RateSecant";
import {
  CodeTraceDiagram,
  DerivativeTreeDiagram,
  ModellingCycleDiagram,
  OrthographicViewsDiagram,
  SamplingDiagram,
} from "./widgets/StaticDiagrams";
import { SpinnerLab } from "./widgets/SpinnerLab";
import { TriangleLab } from "./widgets/TriangleLab";
import { VectorArrow } from "./widgets/VectorArrow";

/**
 * Lesson-first learning (IXL-style, Studium brand): teach the concept with
 * definition → worked example → steps, let students try the built-in
 * practice prompt, and only then send them to quiz questions.
 */
export function LessonView({ go, topicId }: { go: (v: ViewName, opts?: NavOpts) => void; topicId?: string }) {
  const profile = useStudium((s) => s.profile);
  const attempts = useStudium((s) => s.attempts);
  const masteredList = useStudium((s) => s.progress.topicsMastered);
  const markLessonSeen = useStudium((s) => s.markLessonSeen);
  const awardBonusXp = useStudium((s) => s.awardBonusXp);

  const grade = profileGrade(profile);
  const ordered = useMemo(() => syllabusTopicsForGrade(grade), [grade]);
  const mastered = useMemo(() => new Set(masteredList), [masteredList]);

  const defaultTopicId = useMemo(() => {
    const t = ordered.find((x) => !mastered.has(x.id)) ?? ordered[0];
    return t?.id;
  }, [ordered, mastered]);

  const [selectedId, setSelectedId] = useState<string | undefined>(topicId ?? defaultTopicId);
  // Follow navigation intents (Path/Dashboard/Planner/Syllabus all land here).
  useEffect(() => { if (topicId) setSelectedId(topicId); }, [topicId]);
  useEffect(() => {
    if (!selectedId || !topicById(selectedId)) setSelectedId(defaultTopicId);
  }, [selectedId, defaultTopicId]);

  const topic = selectedId ? topicById(selectedId) : undefined;
  const subject = topic ? SUBJECTS.find((s) => s.id === topic.subjectId) : undefined;
  const index = topic ? ordered.findIndex((t) => t.id === topic.id) : -1;
  const prev = index > 0 ? ordered[index - 1] : undefined;
  const next = index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : undefined;
  const score = topic ? (masteryByTopic(attempts).get(topic.id)?.score ?? 0) : 0;
  const isMastered = topic ? mastered.has(topic.id) : false;

  const [simple, setSimple] = useState(profile.eli5);
  const [revealed, setRevealed] = useState(false);
  const [explored, setExplored] = useState(false);
  const seenRef = useRef<string | null>(null);
  useEffect(() => { setRevealed(false); setExplored(false); }, [selectedId]);
  useEffect(() => {
    if (topic && seenRef.current !== topic.id) {
      seenRef.current = topic.id;
      markLessonSeen(topic.id);
    }
  }, [topic, markLessonSeen]);

  // Discovery-first: the Explore widget (when the topic has one) sits between
  // the Idea card and the Worked example, so students manipulate before the
  // formal example. Completing its check re-uses the lesson-seen marking
  // above (idempotent in the store) and lights the "Explored" badge.
  const widgetKey = topic ? widgetForTopic(topic.id) : null;
  const handleWidgetComplete = () => {
    if (explored) return;
    setExplored(true);
    if (topic) markLessonSeen(topic.id);
    awardBonusXp(5); // exploring earns points, like every other activity
  };

  // Chip-nav jumps: smooth unless the learner prefers reduced motion.
  const jumpToSection = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  if (!topic) {
    return (
      <div>
        <p className="eyebrow">Lesson</p>
        <h1 className="h1" style={{ marginTop: 6 }}>No lesson selected</h1>
        <p className="lead" style={{ marginTop: 8 }}>Open a topic from your Path, the Syllabus, or today's plan.</p>
        <button className="btn" style={{ marginTop: 16 }} onClick={() => go("path")}>Go to my path <IconArrow /></button>
      </div>
    );
  }

  const prereqs = (topic.prereq ?? []).map((id) => topicById(id)).filter((t) => t !== undefined);

  return (
    <div style={{ maxWidth: 760 }}>
      <p className="eyebrow">
        {subject?.name ?? "Subject"} · Grade {topic.grade ?? grade}{topic.course ? ` · ${topic.course}` : ""}
      </p>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12, flexWrap: "wrap", marginTop: 6 }}>
        <h1 className="h1" style={{ flex: "1 1 320px" }}>{topic.title}</h1>
        {isMastered && (
          <span className="kind-tag" style={{ background: "#DDEEE8", color: "var(--primary)", marginTop: 10 }}>
            <IconCheck /> Exam-ready
          </span>
        )}
        {score > 0 && !isMastered && <span className="kind-tag" style={{ marginTop: 10 }}>Mastery {score}%</span>}
      </div>

      <nav className="w2-lesson-chipnav" aria-label="Lesson sections">
        <a className="w2-lesson-chip" href="#lesson-idea" onClick={(e) => jumpToSection(e, "lesson-idea")}>Idea</a>
        {widgetKey !== null && topic.subjectId === "mathematics" && (
          <a className="w2-lesson-chip" href="#lesson-explore" onClick={(e) => jumpToSection(e, "lesson-explore")}>Explore</a>
        )}
        <a className="w2-lesson-chip" href="#lesson-example" onClick={(e) => jumpToSection(e, "lesson-example")}>Example</a>
        <a className="w2-lesson-chip" href="#lesson-steps" onClick={(e) => jumpToSection(e, "lesson-steps")}>Steps</a>
        <a className="w2-lesson-chip" href="#lesson-try" onClick={(e) => jumpToSection(e, "lesson-try")}>Try it</a>
        <a className="w2-lesson-chip" href="#lesson-practice" onClick={(e) => jumpToSection(e, "lesson-practice")}>Practice</a>
      </nav>

      <section id="lesson-idea" className="card w2-lesson-section" style={{ marginTop: 18 }} aria-label="The idea">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <h2 className="h2" style={{ fontSize: 19 }}>The idea</h2>
          <button className="btn btn-secondary btn-sm" aria-pressed={simple} onClick={() => setSimple((v) => !v)}>
            {simple ? "Standard wording" : "Explain simply"}
          </button>
        </div>
        <p className="w2-lesson-lead" style={{ marginTop: 10 }}>{simple ? topic.eli5 : topic.definition}</p>
        {topic.keywords.length > 0 && (
          <div className="chip-row" style={{ marginTop: 12 }} aria-label="Key terms">
            {topic.keywords.map((k) => (
              <span key={k} className="chip" style={{ cursor: "default" }}>{k}</span>
            ))}
          </div>
        )}
      </section>

      {widgetKey !== null && topic.subjectId === "mathematics" && (
        <section id="lesson-explore" className="card w2-lesson-section" style={{ marginTop: 16 }} aria-label="Explore it">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <h2 className="h2" style={{ fontSize: 19 }}>Explore it</h2>
            {explored && (
              <span className="kind-tag" style={{ background: "var(--success-bg, #E7F6EC)", color: "var(--success, #14713E)", marginTop: 4 }}>
                Explored ✓ · +5 pts
              </span>
            )}
          </div>
          <p style={{ fontSize: 15.5, lineHeight: 1.55, marginTop: 6 }}>
            Drag, slide and predict first — then check yourself against the worked example below.
          </p>
          {/* Keyed by topic so widget state resets when switching topics. */}
          <div key={topic.id} style={{ marginTop: 12 }}>
            <ExploreWidget widgetKey={widgetKey} topicId={topic.id} onComplete={handleWidgetComplete} />
          </div>
        </section>
      )}

      <section id="lesson-example" className="card w2-lesson-section" style={{ marginTop: 16 }} aria-label="Worked example">
        <h2 className="h2" style={{ fontSize: 19 }}>Worked example</h2>
        <p style={{ fontSize: 16, lineHeight: 1.65, marginTop: 10 }}>{topic.example}</p>
      </section>

      <section id="lesson-steps" className="card w2-lesson-section" style={{ marginTop: 16 }} aria-label="Steps">
        <h2 className="h2" style={{ fontSize: 19 }}>How to do it</h2>
        <ol style={{ margin: "10px 0 0", paddingLeft: 22, display: "flex", flexDirection: "column", gap: 6 }}>
          {topic.steps.map((s) => <li key={s} style={{ fontSize: 15.5, lineHeight: 1.55 }}>{s}</li>)}
        </ol>
      </section>

      <section id="lesson-try" className="card w2-lesson-section w2-lesson-try" style={{ marginTop: 16 }} aria-label="Try it yourself">
        <h2 className="h2" style={{ fontSize: 19 }}>Try it yourself</h2>
        <p style={{ fontSize: 16, marginTop: 10 }}>{topic.practice.q}</p>
        {revealed ? (
          <p style={{ fontSize: 16, marginTop: 10, fontWeight: 600, color: "var(--primary)" }}>{topic.practice.a}</p>
        ) : (
          <button className="btn btn-secondary btn-sm" style={{ marginTop: 12 }} onClick={() => setRevealed(true)}>
            Reveal answer
          </button>
        )}
      </section>

      {(topic.outcomes?.length ?? 0) > 0 && (
        <section className="card" style={{ marginTop: 16 }} aria-label="Learning goals">
          <h2 className="h2" style={{ fontSize: 19 }}>By the end, you should be able to</h2>
          <ul style={{ margin: "10px 0 0", paddingLeft: 20, display: "flex", flexDirection: "column", gap: 4 }}>
            {topic.outcomes!.map((o) => <li key={o} style={{ fontSize: 15 }}>{o}</li>)}
          </ul>
        </section>
      )}

      {prereqs.length > 0 && (
        <p className="small" style={{ marginTop: 14 }}>
          Builds on: {prereqs.map((p) => p.title).join(" · ")}
        </p>
      )}

      <div id="lesson-practice" className="w2-lesson-section w2-lesson-practice-row" style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 22, alignItems: "center" }}>
        <button className="btn w2-lesson-practice-btn" onClick={() => go("quiz", { subjectId: topic.subjectId, topicId: topic.id })}>
          Practice — {questionsForTopic(topic.id).length} questions <IconArrow />
        </button>
        <button className="btn btn-secondary" onClick={() => go("tutor", { topicId: topic.id })}>Ask the tutor</button>
        <button className="btn btn-secondary" onClick={() => go("flashcards")}>Flashcards</button>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 26, flexWrap: "wrap" }}>
        {prev ? (
          <button className="btn btn-ghost btn-sm" onClick={() => setSelectedId(prev.id)}>← {prev.title}</button>
        ) : <span />}
        {next && (
          <button className="btn btn-ghost btn-sm" onClick={() => setSelectedId(next.id)}>Next: {next.title} →</button>
        )}
      </div>
    </div>
  );
}

/**
 * Renders the built widget for a `WidgetKey` from `widgetForTopic`.
 * The switch is exhaustive over the key union: adding a key to
 * `WidgetKey` without a case here (or a topic to `WIDGET_TOPICS`, e.g.
 * angle-builder / vector-arrow when their components land) is a
 * compile error via the `never` default below.
 */
function ExploreWidget({
  widgetKey,
  topicId,
  onComplete,
}: {
  widgetKey: WidgetKey;
  topicId: string;
  onComplete: () => void;
}) {
  switch (widgetKey) {
    case "linear-explorer":
      // LinearExplorerProps has no topicId pass-through.
      return <LinearExplorer onComplete={onComplete} />;
    case "number-line":
      return <NumberLine onComplete={onComplete} topicId={topicId} />;
    case "integer-chips":
      return <IntegerChips onComplete={onComplete} topicId={topicId} />;
    case "fraction-bars":
      return <FractionBars onComplete={onComplete} topicId={topicId} />;
    case "percent-bar":
      return <PercentBar onComplete={onComplete} topicId={topicId} />;
    case "place-value":
      return <PlaceValue onComplete={onComplete} topicId={topicId} />;
    case "coordinate-plane":
      return <CoordinatePlane onComplete={onComplete} topicId={topicId} />;
    case "pythagoras":
      return <PythagorasLab onComplete={onComplete} topicId={topicId} />;
    case "triangle-lab":
      return <TriangleLab onComplete={onComplete} topicId={topicId} />;
    case "circle-measure":
      return <CircleMeasure onComplete={onComplete} topicId={topicId} />;
    case "function-grapher":
      return (
        <FunctionGrapher
          onComplete={onComplete}
          topicId={topicId}
          initialMode={topicId.includes("quadratic") ? "quadratic" : "linear"}
        />
      );
    case "algebra-balance":
      return <AlgebraBalance onComplete={onComplete} topicId={topicId} />;
    case "rate-secant":
      return <RateSecant onComplete={onComplete} topicId={topicId} />;
    case "spinner":
      return <SpinnerLab onComplete={onComplete} topicId={topicId} />;
    case "bar-chart":
      return <BarChartBuilder onComplete={onComplete} topicId={topicId} />;
    case "box-plot":
      return <BoxPlotExplorer onComplete={onComplete} topicId={topicId} />;
    case "angle-builder":
      return <AngleBuilder onComplete={onComplete} topicId={topicId} />;
    case "vector-arrow":
      return <VectorArrow onComplete={onComplete} topicId={topicId} />;
    case "static-code-trace":
      return <CodeTraceDiagram onComplete={onComplete} topicId={topicId} />;
    case "static-modelling-cycle":
      return <ModellingCycleDiagram onComplete={onComplete} topicId={topicId} />;
    case "static-views":
      return <OrthographicViewsDiagram onComplete={onComplete} topicId={topicId} />;
    case "static-derivative-tree":
      return <DerivativeTreeDiagram onComplete={onComplete} topicId={topicId} />;
    case "static-sampling":
      return <SamplingDiagram onComplete={onComplete} topicId={topicId} />;
    default: {
      const exhaustive: never = widgetKey;
      return exhaustive;
    }
  }
}
