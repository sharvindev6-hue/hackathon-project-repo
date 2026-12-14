/**
 * QuestionVisual — the topic widget shown above a quiz question
 * (EVERY-QUESTION contract C1).
 *
 * The question's topic is resolved through `resolveQuestionVisual`
 * (`widgetForTopic`), and the matching widget renders inside a collapsible
 * "Visualize first" panel — the same switch Lesson's `ExploreWidget` uses,
 * plus the five static-diagram keys from contract C2.
 *
 * Binding invariant: a widget's `onComplete` ONLY flips a local
 * "Explored ✓" badge. It must never answer the question, affect scoring,
 * XP, or latency — completion is purely a local visual state, and this
 * component calls no store actions and exposes no completion callback.
 *
 * State resets per question: the parent (`Quiz.tsx`) keys this component by
 * `question.id`, and an inner component keyed by question+topic remounts
 * panel/badge state defensively (CEO integration fix, no effect).
 *
 * Non-mathematics / unknown topics resolve to null and render nothing.
 *
 * Static-diagram imports are pinned by contract C1/C2 to Ben Osei's
 * `./widgets/StaticDiagrams` (built in parallel); the
 * `static-*` switch cases compile once he lands those components and adds
 * the keys to `WidgetKey` in `widget-map.ts`.
 */
import { useId, useState } from "react";
import type { Question } from "../types";
import { resolveQuestionVisual } from "../lib/question-visual";
import type { WidgetKey } from "../lib/widget-map";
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
import { SpinnerLab } from "./widgets/SpinnerLab";
import {
  CodeTraceDiagram,
  DerivativeTreeDiagram,
  ModellingCycleDiagram,
  OrthographicViewsDiagram,
  SamplingDiagram,
} from "./widgets/StaticDiagrams";
import { TriangleLab } from "./widgets/TriangleLab";
import { VectorArrow } from "./widgets/VectorArrow";
import "./question-visual.css";

export function QuestionVisual({ question, topicId }: { question: Question; topicId?: string }) {
  const resolvedTopicId = topicId ?? question.topicId;
  // Keyed inner remount resets panel/badge state per question without an
  // effect (parent also keys by question.id — belt and suspenders).
  return (
    <QuestionVisualInner
      key={`${question.id}:${resolvedTopicId}`}
      resolvedTopicId={resolvedTopicId}
    />
  );
}

function QuestionVisualInner({ resolvedTopicId }: { resolvedTopicId: string }) {
  const widgetKey = resolveQuestionVisual({ topicId: resolvedTopicId });

  const [open, setOpen] = useState(false);
  const [explored, setExplored] = useState(false);
  const rawId = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const panelId = `qv-panel-${rawId}`;

  if (widgetKey === null) return null;

  // Local badge only — never answers, scores, or reports completion upward.
  const handleComplete = () => setExplored(true);

  return (
    <section className="qv-panel" aria-label="Visualize first">
      <div className="qv-panel__head">
        <button
          type="button"
          className="qv-toggle"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={() => setOpen((v) => !v)}
        >
          <span>Visualize first</span>
          <span className="qv-toggle__chevron" aria-hidden="true">
            {open ? "▾" : "▸"}
          </span>
        </button>
        {explored && (
          <span className="qv-badge" role="status">
            Explored ✓
          </span>
        )}
      </div>
      {open && (
        <div id={panelId} className="qv-panel__body">
          <p className="qv-panel__hint">
            Explore the visual first — it won&apos;t answer the question for you.
          </p>
          <QuestionWidget widgetKey={widgetKey} topicId={resolvedTopicId} onComplete={handleComplete} />
        </div>
      )}
    </section>
  );
}

/**
 * Renders the built widget for a resolved `WidgetKey`. The switch mirrors
 * Lesson's `ExploreWidget` exactly (same components, same props — including
 * LinearExplorer's missing topicId pass-through and FunctionGrapher's
 * quadratic initial mode), plus the five C2 static-diagram cases, each
 * taking `({ onComplete, topicId })`. Exhaustive over the key union: the
 * `never` default is a compile error if a key is added without a case here.
 */
function QuestionWidget({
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
