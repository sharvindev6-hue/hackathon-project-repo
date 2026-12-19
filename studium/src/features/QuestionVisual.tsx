/**
 * QuestionVisual — the topic widget shown above a quiz question
 * (EVERY-QUESTION contract C1).
 *
 * The question's topic is resolved through `resolveQuestionVisual`
 * (`widgetForTopic`), and the matching widget renders inside a collapsible
 * "Visualize first" panel via the shared `WidgetRenderer`
 * (`./widgets/WidgetRenderer.tsx`, registry in `./widgets/registry.ts`) —
 * the same dispatch Lesson's "Explore it" section uses, including the
 * five static-diagram keys from contract C2.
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
 * The static diagrams (`./widgets/StaticDiagrams`) are part of the same
 * registry; their keys are in `WidgetKey` (`lib/widget-map.ts`).
 */
import { useId, useState } from "react";
import type { Question } from "../types";
import { resolveQuestionVisual } from "../lib/question-visual";
import { WidgetRenderer } from "./widgets/WidgetRenderer";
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
          <WidgetRenderer widgetKey={widgetKey} topicId={resolvedTopicId} onComplete={handleComplete} />
        </div>
      )}
    </section>
  );
}

