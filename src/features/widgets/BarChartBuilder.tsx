/**
 * BarChartBuilder — Anita's bar-chart widget (VISUAL-MATH §1
 * bar-chart-builder, 8 topics). Four bars (A–D), each driven by a stepper
 * AND a SliderRow mirror. The mean (solid ink line across the bars,
 * labelled in words + mono number) pulls toward a growing bar while the
 * median stays with the middle values — the skewed preset makes that
 * mean-vs-median gap unmissable.
 */
import { useState, type CSSProperties } from "react";
import { WidgetShell } from "./WidgetShell";
import { ReadoutLine, SliderRow } from "./primitives";
import { clamp, fmtNum } from "../../lib/widgetkit";
import { meanOf, medianOf, modeOf } from "../../lib/data-widgets";

export interface BarChartBuilderProps {
  onComplete?: (success: boolean) => void;
  topicId?: string;
}

const VIEW_W = 360;
const VIEW_H = 252;
const PLOT_X = 38;
const PLOT_W = 306;
const PLOT_TOP = 26;
const PLOT_H = 168;
const AXIS_Y = PLOT_TOP + PLOT_H; // 194
const BAR_W = 52;
const SLOT_W = PLOT_W / 4;
const CATEGORIES = ["A", "B", "C", "D"] as const;
const BAR_MIN = 0;
const BAR_MAX = 10;

const INITIAL: readonly number[] = [3, 5, 6, 4];

const PRESETS: { name: string; values: readonly number[] }[] = [
  { name: "Starting data", values: INITIAL },
  { name: "Skewed: one big bar", values: [2, 2, 4, 10] },
  { name: "Paired bars", values: [7, 7, 3, 3] },
];

const TEAL = "var(--primary, #0E6B5E)";
const INK = "var(--ink, #1C2321)";
const INK_2 = "var(--ink-2, #5B6561)";
const GRID = "#E7E2D6";

const AXIS_LABEL: CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 11,
  fill: INK_2,
};
const VALUE_LABEL: CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 13,
  fontWeight: 700,
  fill: INK,
};

const py = (value: number) => AXIS_Y - (value / BAR_MAX) * PLOT_H;
const barX = (i: number) => PLOT_X + i * SLOT_W + (SLOT_W - BAR_W) / 2;

function sameValues(a: readonly number[], b: readonly number[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function tiedModeNote(values: readonly number[]): string {
  const freq = new Map<number, number>();
  for (const v of values) freq.set(v, (freq.get(v) ?? 0) + 1);
  const maxFreq = Math.max(...freq.values());
  const tied = [...freq.entries()]
    .filter(([, c]) => c === maxFreq)
    .map(([v]) => v)
    .sort((a, b) => a - b);
  if (tied.length <= 1) return "";
  if (maxFreq === 1) {
    return ` Mode is ${fmtNum(modeOf(values))} by the smallest-value tie-break (no value repeats).`;
  }
  return ` Mode is ${fmtNum(modeOf(values))} — the smallest value tied for most frequent (${tied.join(" and ")}).`;
}

function barsSentence(values: readonly number[]): string {
  const mean = meanOf(values);
  const median = medianOf(values);
  const mode = modeOf(values);
  const diff = mean - median;
  let gap: string;
  if (Math.abs(diff) < 1e-9) {
    gap = "Mean and median agree here.";
  } else if (diff > 0) {
    gap = `Mean is ${fmtNum(diff)} higher than the median — the biggest bar pulls the mean up, but the median only cares about the middle values.`;
  } else {
    gap = `Mean is ${fmtNum(-diff)} lower than the median — the smallest bar pulls the mean down, but the median only cares about the middle values.`;
  }
  return `Bars A–D are ${values.join(", ")}. Mean = ${fmtNum(mean)}, median = ${fmtNum(median)}, mode = ${fmtNum(mode)}.${gap}${tiedModeNote(values)}`;
}

export function BarChartBuilder({ onComplete }: BarChartBuilderProps) {
  const [values, setValues] = useState<number[]>([...INITIAL]);

  const mean = meanOf(values);
  const median = medianOf(values);
  const mode = modeOf(values);
  const gridValues = [0, 2, 4, 6, 8, 10];

  const setBar = (index: number, next: number) => {
    const v = clamp(Math.round(next), BAR_MIN, BAR_MAX);
    setValues((prev) => prev.map((cur, i) => (i === index ? v : cur)));
  };

  const stats: { label: string; value: number }[] = [
    { label: "Mean", value: mean },
    { label: "Median", value: median },
    { label: "Mode", value: mode },
  ];

  return (
    <WidgetShell
      title="Bar chart: bars that move the mean"
      predictPrompt="If one bar grows, what happens to the mean?"
      predictOptions={["Mean goes up", "Mean goes down", "Mean stays the same"]}
      check={{
        question: "Data 2, 4, 4, 6 — what is the mean? Type just the number.",
        answer: "4",
        explanation:
          "(2 + 4 + 4 + 6) / 4 = 16 / 4 = 4. The mean adds every bar and shares the total equally — the repeated 4 matters for the mode, but the mean uses all four values.",
      }}
      onComplete={onComplete}
    >
      <svg
        className="studium-canvas"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-label={`Bar chart with bars A to D at ${values.join(", ")}. Mean ${fmtNum(mean)}, median ${fmtNum(median)}, mode ${fmtNum(mode)}. The solid labelled line is the mean.`}
      >
        {/* gridlines + y-axis labels (0..10) */}
        <g aria-hidden="true">
          {gridValues.map((g) => (
            <g key={g}>
              <line
                x1={PLOT_X}
                y1={py(g)}
                x2={PLOT_X + PLOT_W}
                y2={py(g)}
                stroke={g === 0 ? INK : GRID}
                strokeWidth={g === 0 ? 2 : 1}
              />
              <text x={PLOT_X - 7} y={py(g)} textAnchor="end" dominantBaseline="middle" style={AXIS_LABEL}>
                {g}
              </text>
            </g>
          ))}
        </g>

        {/* bars with value labels on top */}
        {values.map((v, i) => {
          const top = py(v);
          return (
            <g key={CATEGORIES[i]}>
              {v > 0 && (
                <rect
                  x={barX(i)}
                  y={top}
                  width={BAR_W}
                  height={AXIS_Y - top}
                  fill={TEAL}
                  stroke={INK}
                  strokeWidth={1.5}
                />
              )}
              <text
                x={barX(i) + BAR_W / 2}
                y={top - 7}
                textAnchor="middle"
                style={VALUE_LABEL}
              >
                {fmtNum(v)}
              </text>
              <text
                x={barX(i) + BAR_W / 2}
                y={AXIS_Y + 20}
                textAnchor="middle"
                style={{ ...AXIS_LABEL, fontSize: 12, fontWeight: 700, fill: INK }}
              >
                Bar {CATEGORIES[i]}
              </text>
            </g>
          );
        })}

        {/* mean line: solid ink + words + number (never colour alone) */}
        <g aria-hidden="true">
          <line
            x1={PLOT_X}
            y1={py(mean)}
            x2={PLOT_X + PLOT_W}
            y2={py(mean)}
            stroke={INK}
            strokeWidth={2.5}
          />
          <text
            x={PLOT_X + PLOT_W}
            y={py(mean) - 6}
            textAnchor="end"
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 11,
              fontWeight: 700,
              fill: INK,
              paintOrder: "stroke",
              stroke: "var(--bg, #FBFAF7)",
              strokeWidth: 3,
            }}
          >
            mean = {fmtNum(mean)}
          </text>
        </g>

        <text x={PLOT_X} y={VIEW_H - 6} style={AXIS_LABEL}>
          Bar height is the value (0–10). The solid line is the mean.
        </text>
      </svg>

      {/* live mono stat chips (the ReadoutLine sentence below is the aria-live twin) */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }} aria-hidden="true">
        {stats.map((s) => (
          <div
            key={s.label}
            style={{
              border: "1px solid var(--border, #E4DED2)",
              borderRadius: 10,
              padding: "6px 12px",
              background: "var(--bg, #FBFAF7)",
              minWidth: 92,
            }}
          >
            <div style={{ fontSize: 12.5, fontWeight: 700, color: INK_2 }}>{s.label}</div>
            <div
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 20,
                fontWeight: 700,
                color: INK,
              }}
            >
              {fmtNum(s.value)}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gap: 6, marginTop: 12 }}>
        {values.map((v, i) => (
          <div
            key={CATEGORIES[i]}
            style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}
          >
            <div className="studium-stepper">
              <span className="studium-stepper__label">Bar {CATEGORIES[i]}</span>
              <button
                type="button"
                className="studium-stepper__btn"
                aria-label={`Decrease Bar ${CATEGORIES[i]} (now ${fmtNum(v)})`}
                disabled={v <= BAR_MIN}
                onClick={() => setBar(i, v - 1)}
              >
                −
              </button>
              <span className="studium-stepper__value" aria-live="off">{fmtNum(v)}</span>
              <button
                type="button"
                className="studium-stepper__btn"
                aria-label={`Increase Bar ${CATEGORIES[i]} (now ${fmtNum(v)})`}
                disabled={v >= BAR_MAX}
                onClick={() => setBar(i, v + 1)}
              >
                +
              </button>
            </div>
            <div style={{ flex: "1 1 200px", minWidth: 0 }}>
              <SliderRow
                label={`Bar ${CATEGORIES[i]} height`}
                value={v}
                min={BAR_MIN}
                max={BAR_MAX}
                step={1}
                onChange={(next) => setBar(i, next)}
              />
            </div>
          </div>
        ))}
      </div>

      <div
        role="group"
        aria-label="Data presets"
        style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}
      >
        {PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            className="studium-widget__option"
            aria-pressed={sameValues(values, preset.values)}
            onClick={() => setValues([...preset.values])}
          >
            {preset.name}
          </button>
        ))}
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => setValues([...INITIAL])}
        >
          Reset bars
        </button>
      </div>
      <p style={{ margin: "10px 0 0", fontSize: 13.5, color: INK_2 }}>
        Try “Skewed: one big bar”: the mean line jumps toward the tall bar while the median —
        the average of the two middle bars — stays put.
      </p>

      <ReadoutLine text={barsSentence(values)} />
    </WidgetShell>
  );
}
