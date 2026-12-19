import { Suspense } from "react";
import { useStudium } from "../store";
import { profileGrade } from "../types";
import { IconFlask } from "../components/icons";
import { MATH_LAB_CATEGORIES, MATH_LAB_WIDGETS } from "./widgets/registry";
import { WidgetLoadingFallback } from "./widgets/WidgetRenderer";
import { WidgetErrorBoundary } from "./widgets/WidgetErrorBoundary";
import "./math-lab.css";

/**
 * Math Lab — the free-explore gallery: every interactive widget, outside
 * lessons, grouped by theme. No lesson, no marks: widgets are mounted
 * without onComplete, so nothing here is recorded, scored, or required.
 * Each widget keeps its full Predict → Explore → Check flow inside its
 * own WidgetShell (VISUAL-MATH §3); this view only frames them.
 *
 * Heading hierarchy: h1 "Math Lab" → h2 category → h3 rendered by each
 * widget's WidgetShell (`.studium-widget__title`). The gallery title above
 * each widget is therefore a styled <p>, not a heading — a second title
 * element would duplicate/conflict with the shell's h3. Cards instead
 * carry aria-label={title} so each playground is named for navigation.
 */

export function MathLabView() {
  const profile = useStudium((s) => s.profile);
  const grade = profileGrade(profile);

  return (
    <div className="ml-root">
      <header className="ml-header">
        <div className="ml-header-text">
          <p className="eyebrow ml-eyebrow">
            <IconFlask /> Free-explore playground
          </p>
          <h1 className="h1 ml-title">Math Lab</h1>
          <p className="lead ml-promise">
            No lesson, no marks — just play, predict, and see what changes.
          </p>
          <p className="small ml-note">
            Every playground below opens with a prediction, then hands you the
            controls. Finish them in any order — or not at all. Exploring here
            is never recorded.
          </p>
        </div>
        <span className="ml-grade-chip" aria-label={`Your current grade is Grade ${grade}`}>
          Grade {grade}
        </span>
      </header>

      <nav className="ml-jump" aria-label="Jump to a Math Lab category">
        <span className="ml-jump-label">Jump to</span>
        {MATH_LAB_CATEGORIES.map((cat) => (
          <a key={cat.id} className="ml-jump-chip" href={`#mathlab-${cat.id}`}>
            {cat.label}
          </a>
        ))}
      </nav>

      {MATH_LAB_CATEGORIES.map((cat) => {
        const widgets = MATH_LAB_WIDGETS.filter((w) => w.category === cat.label);
        if (widgets.length === 0) return null;
        return (
          <section
            key={cat.id}
            id={`mathlab-${cat.id}`}
            className="ml-section"
            aria-labelledby={`mathlab-${cat.id}-title`}
          >
            <div className="ml-section-head">
              <h2 id={`mathlab-${cat.id}-title`} className="ml-section-title">
                {cat.label}
              </h2>
              <p className="ml-section-blurb">{cat.blurb}</p>
            </div>
            <div className="ml-grid">
              {widgets.map((entry) => {
                const Widget = entry.Component;
                return (
                  <article key={entry.id} className="ml-card" aria-label={entry.title}>
                    <div className="ml-card-head">
                      <p className="ml-card-title">{entry.title}</p>
                      <p className="ml-card-blurb">{entry.blurb}</p>
                    </div>
                    <WidgetErrorBoundary>
                      <Suspense fallback={<WidgetLoadingFallback label="Loading…" />}>
                        <Widget />
                      </Suspense>
                    </WidgetErrorBoundary>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** Alias matching the file/feature name (views elsewhere use the *View suffix). */
export const MathLab = MathLabView;
