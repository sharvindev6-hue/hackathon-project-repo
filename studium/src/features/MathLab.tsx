import type { ComponentType } from "react";
import { useStudium } from "../store";
import { profileGrade } from "../types";
import { IconFlask } from "../components/icons";
import { LinearExplorer } from "./widgets/LinearExplorer";
import { NumberLine, IntegerChips } from "./widgets/NumberLine";
import { FractionBars } from "./widgets/FractionBars";
import { PercentBar } from "./widgets/PercentBar";
import { PlaceValue } from "./widgets/PlaceValue";
import { CoordinatePlane } from "./widgets/CoordinatePlane";
import { PythagorasLab } from "./widgets/PythagorasLab";
import { TriangleLab } from "./widgets/TriangleLab";
import { CircleMeasure } from "./widgets/CircleMeasure";
import { FunctionGrapher } from "./widgets/FunctionGrapher";
import { AlgebraBalance } from "./widgets/AlgebraBalance";
import { RateSecant } from "./widgets/RateSecant";
import { SpinnerLab } from "./widgets/SpinnerLab";
import { BarChartBuilder } from "./widgets/BarChartBuilder";
import { BoxPlotExplorer } from "./widgets/BoxPlotExplorer";
import { AngleBuilder } from "./widgets/AngleBuilder";
import { VectorArrow } from "./widgets/VectorArrow";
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

export type MathLabCategory = "Numbers" | "Geometry" | "Functions" | "Data";

export interface MathLabWidget {
  id: string;
  title: string;
  blurb: string;
  category: MathLabCategory;
  Component: ComponentType;
}

interface MathLabCategorySpec {
  id: string;
  label: MathLabCategory;
  blurb: string;
}

const CATEGORIES: MathLabCategorySpec[] = [
  { id: "numbers", label: "Numbers", blurb: "Counting, sharing, and finding where numbers live." },
  { id: "geometry", label: "Geometry", blurb: "Shapes, angles, and circles — measured by hand." },
  { id: "functions", label: "Functions", blurb: "Lines, curves, and equations — change one thing, watch another move." },
  { id: "data", label: "Data", blurb: "Spinners, charts, and box plots — what the numbers are quietly telling you." },
];

/**
 * The gallery registry. One entry per playground; sections render in
 * CATEGORIES order, widgets in registry order within their category.
 *
 * DATA WIDGETS (Anita, landed Wave C): SpinnerLab / BarChartBuilder /
 * BoxPlotExplorer below under the "Data" category.
 */
export const MATH_LAB_WIDGETS: MathLabWidget[] = [
  // Numbers
  { id: "number-line", title: "Number Line", blurb: "Slide along the line and feel how far each number sits from zero.", category: "Numbers", Component: NumberLine },
  { id: "integer-chips", title: "Integer Chips", blurb: "Pair positive and negative chips until they cancel to zero.", category: "Numbers", Component: IntegerChips },
  { id: "fraction-bars", title: "Fraction Bars", blurb: "Re-cut the bars into new pieces and watch the same length change its name.", category: "Numbers", Component: FractionBars },
  { id: "percent-bar", title: "Percent Bar", blurb: "Drag a share of the whole and see what a percent really buys you.", category: "Numbers", Component: PercentBar },
  { id: "place-value", title: "Place Value", blurb: "Build a number block by block — hundreds, tens, and ones.", category: "Numbers", Component: PlaceValue },
  // Geometry
  { id: "coordinate-plane", title: "Coordinate Plane", blurb: "Drag points around the grid and read their (x, y) story as they move.", category: "Geometry", Component: CoordinatePlane },
  { id: "pythagoras", title: "Pythagoras Lab", blurb: "Stretch the legs of a right triangle and watch the three squares balance.", category: "Geometry", Component: PythagorasLab },
  { id: "triangle-lab", title: "Triangle Lab", blurb: "Pull a triangle into new shapes and classify it by its sides and angles.", category: "Geometry", Component: TriangleLab },
  { id: "circle-measure", title: "Circle Measure", blurb: "Grow a circle and chase the ratio that never seems to change.", category: "Geometry", Component: CircleMeasure },
  { id: "angle-builder", title: "Angle Builder", blurb: "Swing the ray around a full turn and name the angle you made.", category: "Geometry", Component: AngleBuilder },
  { id: "vector-arrow", title: "Vector Arrow", blurb: "Pull the arrow tip and watch its size and direction answer back.", category: "Geometry", Component: VectorArrow },
  // Functions
  { id: "linear-explorer", title: "Linear Explorer", blurb: "Drag the line's steepness and height, then read the equation it writes back.", category: "Functions", Component: LinearExplorer },
  { id: "function-grapher", title: "Function Grapher", blurb: "Grab the curve and its sliders — lines and parabolas, live.", category: "Functions", Component: FunctionGrapher },
  { id: "algebra-balance", title: "Algebra Balance", blurb: "Add tiles to both pans and keep the equation balancing while you simplify.", category: "Functions", Component: AlgebraBalance },
  { id: "rate-secant", title: "Rate of Change", blurb: "Slide the second point closer and closer — watch a secant lean into a tangent.", category: "Functions", Component: RateSecant },
  // Data (Anita Desai, Wave C)
  { id: "spinner", title: "Spinner Lab", blurb: "Spin, tally, and watch luck settle into a steady percentage.", category: "Data", Component: SpinnerLab },
  { id: "bar-chart", title: "Bar Chart Builder", blurb: "Raise the bars yourself and see how the mean chases the tallest one.", category: "Data", Component: BarChartBuilder },
  { id: "box-plot", title: "Box Plot Explorer", blurb: "Stretch the five-number summary and find where the middle half lives.", category: "Data", Component: BoxPlotExplorer },
];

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
        {CATEGORIES.map((cat) => (
          <a key={cat.id} className="ml-jump-chip" href={`#mathlab-${cat.id}`}>
            {cat.label}
          </a>
        ))}
      </nav>

      {CATEGORIES.map((cat) => {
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
                    <Widget />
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
