/**
 * FunctionGrapher — Lena's function-grapher widget (VISUAL-MATH §1, §4).
 *
 * One grapher, two families, switched by the mode toggle:
 * - Linear: y = mx + b (m -3..3 step 0.5, b -5..5)
 * - Quadratic: y = ax² + bx + c (a -2..2 step 0.5, b -4..4, c -4..4)
 *
 * The teal curve is sampled and clipped to the -6..6 axes. The amber
 * draggable point is constrained ON the curve — only its x is state, y is
 * always re-derived — and every slider/toggle lives beside the check, so
 * the student can explore the fresh question's shape before answering.
 *
 * Marco's integrator rules: the shell grades only its own answers, so the
 * check is a self-contained numeric question (fresh numbers, bare ASCII
 * answer, "type just the number"). Each family gets its OWN shell, and
 * both stay mounted (the inactive one hidden): switching family flips
 * visibility only, so neither family's predict/check state is ever
 * discarded — a prediction made in Linear survives a trip to Quadratic
 * and back (Victor defect #2). The mode toggle is rendered inside each
 * shell, so the shell's predict-lock (inert + disabled fieldset) governs
 * it exactly like every other control.
 */
import { useId, useState } from "react";
import { WidgetShell } from "./WidgetShell";
import { DraggablePoint, ReadoutLine, SliderRow, SvgAxes } from "./primitives";
import { clamp, fmtNum, pxToX, pxToY, snap, xToPx, yToPx } from "../../lib/widgetkit";
import {
  evalLinear,
  evalQuadratic,
  linearXIntercept,
  quadraticIntercepts,
  vertexOf,
} from "../../lib/functions-widgets";

export type FunctionGrapherMode = "linear" | "quadratic";

export interface FunctionGrapherProps {
  /** Forwarded to WidgetShell: fired once with true on the first correct check. */
  onComplete?: (success: boolean) => void;
  /** Analytics/context only; never branches curriculum logic. */
  topicId?: string;
  /** Family shown first. Defaults to "linear". */
  initialMode?: FunctionGrapherMode;
}

const VIEW_W = 480;
const VIEW_H = 400;
const OFFSET_X = 36;
const OFFSET_Y = 20;
const PLOT_W = 432;
const PLOT_H = 360;
const X_MIN = -6;
const X_MAX = 6;
const Y_MIN = -6;
const Y_MAX = 6;
const POINT_STEP = 0.5;

const INITIAL_LINEAR = { m: 1, b: 1 };
const INITIAL_QUADRATIC = { a: 1, b: -2, c: 1 };
const INITIAL_POINT_X = 2;

const TEAL = "var(--primary, #0E6B5E)";
const INK = "var(--ink, #1C2321)";

const toSvgPoint = (x: number, y: number) => ({
  x: OFFSET_X + xToPx(x, X_MIN, X_MAX, PLOT_W),
  y: OFFSET_Y + yToPx(y, Y_MIN, Y_MAX, PLOT_H),
});

const fromSvgPoint = (svgX: number, svgY: number) => ({
  x: pxToX(svgX - OFFSET_X, X_MIN, X_MAX, PLOT_W),
  y: pxToY(svgY - OFFSET_Y, Y_MIN, Y_MAX, PLOT_H),
});

/** Display number: fmtNum with a true minus sign. */
function num(value: number): string {
  return fmtNum(value).replace("-", "−");
}

function pointText(x: number, y: number): string {
  return `(${num(x)}, ${num(y)})`;
}

/** Clean half-or-integer values only (the sliders' own grain). */
function isClean(value: number): boolean {
  return Number.isFinite(value) && Math.abs(value * 2 - Math.round(value * 2)) < 1e-9;
}

function formatLinear(m: number, b: number): string {
  if (m === 0) return `y = ${num(b)}`;
  const mTerm = m === 1 ? "x" : m === -1 ? "−x" : `${num(m)}x`;
  if (b === 0) return `y = ${mTerm}`;
  return b > 0 ? `y = ${mTerm} + ${fmtNum(b)}` : `y = ${mTerm} − ${fmtNum(Math.abs(b))}`;
}

function formatQuadratic(a: number, b: number, c: number): string {
  const terms: { negative: boolean; text: string }[] = [];
  if (a !== 0) {
    terms.push({ negative: a < 0, text: Math.abs(a) === 1 ? "x²" : `${fmtNum(Math.abs(a))}x²` });
  }
  if (b !== 0) {
    terms.push({ negative: b < 0, text: Math.abs(b) === 1 ? "x" : `${fmtNum(Math.abs(b))}x` });
  }
  if (c !== 0 || terms.length === 0) {
    terms.push({ negative: c < 0, text: fmtNum(Math.abs(c)) });
  }
  const body = terms
    .map((term, i) => {
      if (i === 0) return term.negative ? `−${term.text}` : term.text;
      return term.negative ? ` − ${term.text}` : ` + ${term.text}`;
    })
    .join("");
  return `y = ${body}`;
}

/** Sampled polyline in SVG coords for the quadratic (x from -6 to 6, step 0.25). */
function quadraticPath(a: number, b: number, c: number): string {
  const parts: string[] = [];
  for (let x = X_MIN; x <= X_MAX + 1e-9; x += 0.25) {
    const p = toSvgPoint(x, evalQuadratic(a, b, c, x));
    parts.push(`${parts.length === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`);
  }
  return parts.join(" ");
}

export function FunctionGrapher({ onComplete, initialMode = "linear" }: FunctionGrapherProps) {
  const [mode, setMode] = useState<FunctionGrapherMode>(initialMode);
  const [lin, setLin] = useState(INITIAL_LINEAR);
  const [quad, setQuad] = useState(INITIAL_QUADRATIC);
  const [pointX, setPointX] = useState(INITIAL_POINT_X);

  const rawId = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const isLinear = mode === "linear";

  const handlePointChange = (next: { x: number; y: number }) => {
    // next.y is intentionally ignored: the point lives ON the curve, so
    // moving x alone (drag sideways, ←/→, or the Marked x slider) re-derives y.
    setPointX(clamp(snap(next.x, POINT_STEP), X_MIN, X_MAX));
  };

  const resetFamily = (family: FunctionGrapherMode) => {
    if (family === "linear") setLin({ ...INITIAL_LINEAR });
    else setQuad({ ...INITIAL_QUADRATIC });
    setPointX(INITIAL_POINT_X);
  };

  // Rendered inside EACH family's shell (graphChildren below), so the
  // shell's predict-lock — inert wrapper + disabled fieldset — disables
  // it exactly like the sliders beside it (disabled attr + the standard
  // :disabled visual state come from the shell, not from here). The same
  // element in both shells is fine: React elements are immutable
  // descriptions and render as independent instances.
  const modeToggle = (
    <div
      role="group"
      aria-label="Choose the function family"
      style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10 }}
    >
      <button
        type="button"
        className="studium-widget__option"
        aria-pressed={isLinear}
        onClick={() => setMode("linear")}
      >
        Linear — y = mx + b
      </button>
      <button
        type="button"
        className="studium-widget__option"
        aria-pressed={!isLinear}
        onClick={() => setMode("quadratic")}
      >
        Quadratic — y = ax² + bx + c
      </button>
    </div>
  );

  /** Canvas + controls for one family, rendered inside that family's shell. */
  const graphChildren = (family: FunctionGrapherMode) => {
    const linear = family === "linear";
    const clipId = `studium-function-clip-${family}-${rawId}`;
    const equation = linear ? formatLinear(lin.m, lin.b) : formatQuadratic(quad.a, quad.b, quad.c);
    const famPointY = linear
      ? evalLinear(lin.m, lin.b, pointX)
      : evalQuadratic(quad.a, quad.b, quad.c, pointX);

    // Vertex (quadratic only) and intercept facts for the readout sentence.
    const vertex = linear ? null : vertexOf(quad.a, quad.b, quad.c);
    const vertexInView =
      vertex !== null &&
      vertex.x >= X_MIN &&
      vertex.x <= X_MAX &&
      vertex.y >= Y_MIN &&
      vertex.y <= Y_MAX;
    const vertexSvg = vertex ? toSvgPoint(vertex.x, vertex.y) : null;

    const xIntercepts = linear
      ? (() => {
          const root = linearXIntercept(lin.m, lin.b);
          return root !== null && isClean(root) ? [root] : [];
        })()
      : quadraticIntercepts(quad.a, quad.b, quad.c).filter(isClean);
    const yIntercept = linear ? lin.b : quad.c;

    const vertexSentence = linear
      ? ""
      : vertex === null
        ? "With a = 0 this is really a line, so there is no vertex. "
        : `Vertex is ${pointText(vertex.x, vertex.y)}, the ${quad.a > 0 ? "lowest" : "highest"} point of the parabola. `;
    const interceptSentence =
      xIntercepts.length === 0
        ? `It crosses the y-axis at ${pointText(0, yIntercept)}. `
        : xIntercepts.length === 1
          ? `It crosses the axes at ${pointText(xIntercepts[0], 0)} and ${pointText(0, yIntercept)}. `
          : `It crosses the x-axis at ${xIntercepts.map((r) => pointText(r, 0)).join(" and ")} and the y-axis at ${pointText(0, yIntercept)}. `;
    const offPlot = famPointY < Y_MIN || famPointY > Y_MAX;
    const readout = `${equation}. ${vertexSentence}${interceptSentence}Marked point on the curve: (${num(pointX)}, ${num(famPointY)})${offPlot ? " — off the axes shown, slide Marked x back in" : ""}.`;

    return (
      <>
        <svg
          className="studium-canvas"
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          role="group"
          aria-label={`Graph of ${equation} on axes from -6 to 6. ${vertex ? `Vertex at ${pointText(vertex.x, vertex.y)}. ` : ""}Marked point at x = ${fmtNum(pointX)}, y = ${fmtNum(famPointY)}.`}
        >
          <defs>
            <clipPath id={clipId}>
              <rect x={OFFSET_X} y={OFFSET_Y} width={PLOT_W} height={PLOT_H} />
            </clipPath>
          </defs>
          <SvgAxes
            xMin={X_MIN}
            xMax={X_MAX}
            yMin={Y_MIN}
            yMax={Y_MAX}
            width={PLOT_W}
            height={PLOT_H}
            offsetX={OFFSET_X}
            offsetY={OFFSET_Y}
            tickStep={1}
          />
          <g clipPath={`url(#${clipId})`}>
            {linear ? (
              <line
                className="studium-graph-line"
                x1={OFFSET_X}
                y1={OFFSET_Y + yToPx(evalLinear(lin.m, lin.b, X_MIN), Y_MIN, Y_MAX, PLOT_H)}
                x2={OFFSET_X + PLOT_W}
                y2={OFFSET_Y + yToPx(evalLinear(lin.m, lin.b, X_MAX), Y_MIN, Y_MAX, PLOT_H)}
              />
            ) : (
              <path className="studium-graph-line" d={quadraticPath(quad.a, quad.b, quad.c)} />
            )}
          </g>

          {/* Vertex marker: teal disc + ink ring + words, never colour alone. */}
          {!linear && vertexInView && vertexSvg && (
            <g aria-hidden="true">
              <line
                x1={vertexSvg.x}
                y1={OFFSET_Y}
                x2={vertexSvg.x}
                y2={OFFSET_Y + PLOT_H}
                stroke={INK}
                strokeWidth={1}
                strokeDasharray="3 4"
                opacity={0.45}
              />
              <circle cx={vertexSvg.x} cy={vertexSvg.y} r={6} fill={TEAL} stroke={INK} strokeWidth={2} />
              <text
                x={vertexSvg.x > OFFSET_X + PLOT_W - 140 ? vertexSvg.x - 10 : vertexSvg.x + 10}
                y={vertexSvg.y - 10}
                textAnchor={vertexSvg.x > OFFSET_X + PLOT_W - 140 ? "end" : "start"}
                style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fontWeight: 700, fill: INK }}
              >
                vertex {pointText(vertex.x, vertex.y)}
              </text>
            </g>
          )}

          <DraggablePoint
            x={pointX}
            y={famPointY}
            onChange={handlePointChange}
            min={X_MIN}
            max={X_MAX}
            step={POINT_STEP}
            label="Marked point on the curve — drag sideways"
            ariaValueText={`Marked point x = ${fmtNum(pointX)}, y = ${fmtNum(famPointY)}`}
            toSvgPoint={toSvgPoint}
            fromSvgPoint={fromSvgPoint}
          />
          <text
            x={OFFSET_X + xToPx(pointX, X_MIN, X_MAX, PLOT_W)}
            y={OFFSET_Y + yToPx(famPointY, Y_MIN, Y_MAX, PLOT_H) - 18}
            textAnchor="middle"
            style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fontWeight: 700, fill: INK }}
            pointerEvents="none"
          >
            ({num(pointX)}, {num(famPointY)})
          </text>
        </svg>

        {modeToggle}

        <div className="studium-control-row">
          {linear ? (
            <>
              <SliderRow label="Slope m" value={lin.m} min={-3} max={3} step={0.5} onChange={(v) => setLin((s) => ({ ...s, m: v }))} />
              <SliderRow label="Intercept b" value={lin.b} min={-5} max={5} step={1} onChange={(v) => setLin((s) => ({ ...s, b: v }))} />
            </>
          ) : (
            <>
              <SliderRow label="a (opens up / down)" value={quad.a} min={-2} max={2} step={0.5} onChange={(v) => setQuad((s) => ({ ...s, a: v }))} />
              <SliderRow label="b" value={quad.b} min={-4} max={4} step={1} onChange={(v) => setQuad((s) => ({ ...s, b: v }))} />
              <SliderRow label="c" value={quad.c} min={-4} max={4} step={1} onChange={(v) => setQuad((s) => ({ ...s, c: v }))} />
            </>
          )}
          <SliderRow label="Marked x" value={pointX} min={X_MIN} max={X_MAX} step={POINT_STEP} onChange={(v) => setPointX(v)} />
        </div>

        <div style={{ marginTop: 12 }}>
          <button type="button" className="studium-widget__btn studium-widget__btn--secondary" onClick={() => resetFamily(family)}>
            Reset {linear ? "line" : "parabola"}
          </button>
        </div>

        <ReadoutLine text={readout} />
      </>
    );
  };

  // Both families' shells stay mounted; `mode` only flips which one is
  // visible. Remounting via key={mode} (the old shape) discarded the
  // outgoing shell's prediction/check state on every switch.
  return (
    <>
      <div hidden={!isLinear}>
        <WidgetShell
          title="Explore: slope and intercept"
          predictPrompt="If m doubles (and b stays fixed), what happens to the line?"
          predictOptions={["It gets steeper", "It gets shallower", "It stays the same"]}
          check={{
            question: "Check: what is y when x = 2 on the line y = 3x − 1? (Type just the number.)",
            answer: "5",
            explanation: "Substitute x = 2 into y = 3x − 1: y = 3(2) − 1 = 5.",
          }}
          onComplete={onComplete}
        >
          {graphChildren("linear")}
        </WidgetShell>
      </div>
      <div hidden={isLinear}>
        <WidgetShell
          title="Explore: parabolas and their vertex"
          predictPrompt="What happens to the parabola when a goes negative?"
          predictOptions={["It opens downward", "It opens upward", "Nothing changes"]}
          check={{
            question:
              "Check: what is y when x = 2 on the parabola y = x² + 2x + 3? (Type just the number.)",
            answer: "11",
            explanation: "Substitute x = 2: y = 4 + 4 + 3 = 11.",
          }}
          onComplete={onComplete}
        >
          {graphChildren("quadratic")}
        </WidgetShell>
      </div>
    </>
  );
}
