/**
 * BoxPlotExplorer — Anita's box-plot widget (VISUAL-MATH §1 box-plot).
 *
 * A five-number summary (min, Q1, median, Q3, max) on a 0–100 number
 * line. Each handle is a draggable amber point AND a stepper; moving a
 * handle clamps it between its neighbours via setFiveNumberValue, so the
 * order can never cross. The IQR is the box width, bracketed under the
 * box; ends lying more than 1.5×IQR beyond the quartiles get hollow
 * "possible outlier" dots (shape + word, never colour alone).
 */
import { useState, type CSSProperties } from "react";
import { WidgetShell } from "./WidgetShell";
import { DraggablePoint, ReadoutLine } from "./primitives";
import { fmtNum, pxToX, xToPx } from "../../lib/widgetkit";
import {
  clampFiveNumber,
  iqr,
  isOutlier,
  setFiveNumberValue,
  type FiveNumber,
  type FiveNumberKey,
} from "../../lib/data-widgets";

export interface BoxPlotExplorerProps {
  onComplete?: (success: boolean) => void;
  topicId?: string;
}

const VIEW_W = 360;
const VIEW_H = 196;
const PLOT_X = 28;
const PLOT_W = 304;
const DOMAIN_MIN = 0;
const DOMAIN_MAX = 100;
const HANDLE_STEP = 5;

const BOX_TOP = 50;
const BOX_H = 48;
const BOX_CY = BOX_TOP + BOX_H / 2; // 74
const BRACKET_Y = 114;
const AXIS_Y = 150;

const INITIAL: FiveNumber = { min: 10, q1: 30, median: 50, q3: 70, max: 90 };

const PRESETS: { name: string; five: FiveNumber }[] = [
  { name: "Starting box", five: INITIAL },
  { name: "Tight box, far maximum", five: { min: 20, q1: 40, median: 55, q3: 60, max: 100 } },
  { name: "Wide box", five: { min: 0, q1: 25, median: 50, q3: 75, max: 100 } },
];

const KEYS: { key: FiveNumberKey; name: string; short: string }[] = [
  { key: "min", name: "Minimum", short: "min" },
  { key: "q1", name: "Q1", short: "Q1" },
  { key: "median", name: "Median", short: "median" },
  { key: "q3", name: "Q3", short: "Q3" },
  { key: "max", name: "Maximum", short: "max" },
];

const INK = "var(--ink, #1C2321)";
const INK_2 = "var(--ink-2, #5B6561)";
const TEAL_TINT = "var(--primary-tint, #E3F0ED)";
const TEAL_DARK = "var(--primary-hover, #0A554B)";
const PAPER = "var(--bg, #FBFAF7)";

const px = (v: number) => PLOT_X + xToPx(v, DOMAIN_MIN, DOMAIN_MAX, PLOT_W);

const toSvgPoint = (x: number, _y: number) => ({ x: px(x), y: AXIS_Y });
const fromSvgPoint = (svgX: number, _svgY: number) => ({
  x: pxToX(svgX - PLOT_X, DOMAIN_MIN, DOMAIN_MAX, PLOT_W),
  y: 0,
});

function sameFive(a: FiveNumber, b: FiveNumber): boolean {
  return KEYS.every(({ key }) => a[key] === b[key]);
}

function boxSentence(five: FiveNumber): string {
  const spread = iqr(five.q1, five.q3);
  const lowerFence = five.q1 - 1.5 * spread;
  const upperFence = five.q3 + 1.5 * spread;
  const minOut = isOutlier(five.min, five.q1, five.q3);
  const maxOut = isOutlier(five.max, five.q1, five.q3);
  let outliers: string;
  if (minOut && maxOut) {
    outliers = ` Both ends (hollow dots) lie more than 1.5 × IQR beyond the box — fences are ${fmtNum(lowerFence)} and ${fmtNum(upperFence)} — so both are possible outliers.`;
  } else if (minOut) {
    outliers = ` The minimum is below the lower fence (Q1 − 1.5 × IQR = ${fmtNum(lowerFence)}), so it is a possible outlier (hollow dot).`;
  } else if (maxOut) {
    outliers = ` The maximum is above the upper fence (Q3 + 1.5 × IQR = ${fmtNum(upperFence)}), so it is a possible outlier (hollow dot).`;
  } else {
    outliers = ` Neither end lies more than 1.5 × IQR beyond the box (fences ${fmtNum(lowerFence)} and ${fmtNum(upperFence)}), so there are no possible outliers.`;
  }
  return `Minimum ${fmtNum(five.min)}, Q1 ${fmtNum(five.q1)}, median ${fmtNum(five.median)}, Q3 ${fmtNum(five.q3)}, maximum ${fmtNum(five.max)}. IQR = Q3 − Q1 = ${fmtNum(five.q3)} − ${fmtNum(five.q1)} = ${fmtNum(spread)}.${outliers}`;
}

const FEATURE_LABEL: CSSProperties = {
  fontFamily: "'Instrument Sans', system-ui, sans-serif",
  fontSize: 11.5,
  fontWeight: 700,
  fill: INK,
};
const SMALL_LABEL: CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 11,
  fill: INK_2,
};

function OutlierDot({ x, side }: { x: number; side: "left" | "right" }) {
  return (
    <g aria-hidden="true">
      <circle cx={x} cy={BOX_CY} r={8} fill={PAPER} stroke={INK} strokeWidth={2} strokeDasharray="3 2" />
      <line x1={x - 4} y1={BOX_CY - 4} x2={x + 4} y2={BOX_CY + 4} stroke={INK} strokeWidth={1.75} />
      <line x1={x + 4} y1={BOX_CY - 4} x2={x - 4} y2={BOX_CY + 4} stroke={INK} strokeWidth={1.75} />
      <text
        x={side === "left" ? x : x}
        y={BOX_CY - 16}
        textAnchor={side === "left" ? "start" : "end"}
        style={{ ...FEATURE_LABEL, fontSize: 11 }}
      >
        possible outlier
      </text>
    </g>
  );
}

export function BoxPlotExplorer({ onComplete }: BoxPlotExplorerProps) {
  const [five, setFive] = useState<FiveNumber>({ ...INITIAL });

  const spread = iqr(five.q1, five.q3);
  const lowerFence = five.q1 - 1.5 * spread;
  const upperFence = five.q3 + 1.5 * spread;
  const minOutlier = isOutlier(five.min, five.q1, five.q3);
  const maxOutlier = isOutlier(five.max, five.q1, five.q3);
  const boxWidthPx = px(five.q3) - px(five.q1);
  const ticks: number[] = [];
  for (let t = DOMAIN_MIN; t <= DOMAIN_MAX; t += 20) ticks.push(t);

  const setHandle = (key: FiveNumberKey, value: number) =>
    setFive((prev) => setFiveNumberValue(prev, key, value, DOMAIN_MIN, DOMAIN_MAX));

  const neighbourBounds = (key: FiveNumberKey): { lo: number; hi: number } => {
    const index = KEYS.findIndex((k) => k.key === key);
    const ordered = clampFiveNumber(five, DOMAIN_MIN, DOMAIN_MAX);
    return {
      lo: index === 0 ? DOMAIN_MIN : ordered[KEYS[index - 1].key],
      hi: index === KEYS.length - 1 ? DOMAIN_MAX : ordered[KEYS[index + 1].key],
    };
  };

  return (
    <WidgetShell
      title="Box plot: five numbers, one box"
      predictPrompt="Which moves more if the maximum doubles: mean or median?"
      predictOptions={["Mean moves more", "Median moves more", "They move the same"]}
      check={{
        question: "Q1 = 20 and Q3 = 60. What is the IQR? Type just the number.",
        answer: "40",
        explanation:
          "IQR = Q3 − Q1 = 60 − 20 = 40. It is the width of the box — the middle 50% of the values spread over 40 units.",
      }}
      onComplete={onComplete}
    >
      <svg
        className="studium-canvas"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="group"
        aria-label={`Box plot on a 0 to 100 number line. Minimum ${fmtNum(five.min)}, Q1 ${fmtNum(five.q1)}, median ${fmtNum(five.median)}, Q3 ${fmtNum(five.q3)}, maximum ${fmtNum(five.max)}. IQR ${fmtNum(spread)}.${minOutlier ? " Minimum is a possible outlier." : ""}${maxOutlier ? " Maximum is a possible outlier." : ""} Drag the amber handles on the number line, or use their steppers.`}
      >
        {/* fences (dashed, labelled in the readout) */}
        <g aria-hidden="true">
          {lowerFence >= DOMAIN_MIN && lowerFence <= DOMAIN_MAX && (
            <line x1={px(lowerFence)} y1={BOX_TOP - 4} x2={px(lowerFence)} y2={AXIS_Y} stroke={INK_2} strokeWidth={1.5} strokeDasharray="4 3" />
          )}
          {upperFence >= DOMAIN_MIN && upperFence <= DOMAIN_MAX && (
            <line x1={px(upperFence)} y1={BOX_TOP - 4} x2={px(upperFence)} y2={AXIS_Y} stroke={INK_2} strokeWidth={1.5} strokeDasharray="4 3" />
          )}
        </g>

        {/* feature labels above the box, staggered so neighbours don't collide */}
        {KEYS.map(({ key, short }, i) => {
          const x = px(five[key]);
          const anchor = key === "min" ? "start" : key === "max" ? "end" : "middle";
          const clampedX = Math.min(VIEW_W - 4, Math.max(4, x));
          return (
            <text
              key={key}
              x={clampedX}
              y={i % 2 === 0 ? 20 : 38}
              textAnchor={anchor}
              style={FEATURE_LABEL}
            >
              {short} = {fmtNum(five[key])}
            </text>
          );
        })}

        {/* whiskers */}
        <g aria-hidden="true">
          <line x1={px(five.min)} y1={BOX_CY} x2={px(five.max)} y2={BOX_CY} stroke={INK} strokeWidth={2.5} />
          <line x1={px(five.min)} y1={BOX_CY - 13} x2={px(five.min)} y2={BOX_CY + 13} stroke={INK} strokeWidth={2.5} />
          <line x1={px(five.max)} y1={BOX_CY - 13} x2={px(five.max)} y2={BOX_CY + 13} stroke={INK} strokeWidth={2.5} />
        </g>

        {/* the box (Q1..Q3) + median line */}
        <rect
          x={px(five.q1)}
          y={BOX_TOP}
          width={Math.max(0, boxWidthPx)}
          height={BOX_H}
          fill={TEAL_TINT}
          stroke={INK}
          strokeWidth={2}
        />
        <line
          x1={px(five.median)}
          y1={BOX_TOP}
          x2={px(five.median)}
          y2={BOX_TOP + BOX_H}
          stroke={INK}
          strokeWidth={3}
        />
        {boxWidthPx > 88 && (
          <text
            x={(px(five.q1) + px(five.q3)) / 2}
            y={BOX_CY}
            textAnchor="middle"
            dominantBaseline="middle"
            style={{ fontFamily: "'Instrument Sans', system-ui, sans-serif", fontSize: 11.5, fontWeight: 700, fill: TEAL_DARK }}
            pointerEvents="none"
          >
            middle 50%
          </text>
        )}

        {minOutlier && <OutlierDot x={px(five.min)} side="left" />}
        {maxOutlier && <OutlierDot x={px(five.max)} side="right" />}

        {/* IQR bracket under the box */}
        <g aria-hidden="true">
          <line x1={px(five.q1)} y1={BRACKET_Y} x2={px(five.q3)} y2={BRACKET_Y} stroke={TEAL_DARK} strokeWidth={2.5} />
          <line x1={px(five.q1)} y1={BRACKET_Y - 5} x2={px(five.q1)} y2={BRACKET_Y + 5} stroke={TEAL_DARK} strokeWidth={2.5} />
          <line x1={px(five.q3)} y1={BRACKET_Y - 5} x2={px(five.q3)} y2={BRACKET_Y + 5} stroke={TEAL_DARK} strokeWidth={2.5} />
          <text
            x={Math.min(VIEW_W - 36, Math.max(36, (px(five.q1) + px(five.q3)) / 2))}
            y={BRACKET_Y + 17}
            textAnchor="middle"
            style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, fontWeight: 700, fill: TEAL_DARK }}
          >
            IQR = {fmtNum(spread)}
          </text>
        </g>

        {/* connector guides from features down to their handles */}
        <g aria-hidden="true">
          {KEYS.map(({ key }) => (
            <line
              key={key}
              x1={px(five[key])}
              y1={key === "min" || key === "max" ? BOX_CY + 13 : BOX_TOP + BOX_H + 4}
              x2={px(five[key])}
              y2={AXIS_Y}
              stroke={INK_2}
              strokeWidth={1.25}
              strokeDasharray="3 3"
              opacity={0.7}
            />
          ))}
        </g>

        {/* number line + ticks */}
        <g aria-hidden="true">
          <line x1={PLOT_X} y1={AXIS_Y} x2={PLOT_X + PLOT_W} y2={AXIS_Y} stroke={INK} strokeWidth={2} />
          {ticks.map((t) => (
            <g key={t}>
              <line x1={px(t)} y1={AXIS_Y} x2={px(t)} y2={AXIS_Y + 7} stroke={INK} strokeWidth={1.5} />
              <text x={px(t)} y={AXIS_Y + 21} textAnchor="middle" style={SMALL_LABEL}>
                {t}
              </text>
            </g>
          ))}
        </g>

        {/* draggable handles on the number line */}
        {KEYS.map(({ key, name }) => (
          <DraggablePoint
            key={key}
            x={five[key]}
            y={0}
            onChange={(next) => setHandle(key, next.x)}
            min={DOMAIN_MIN}
            max={DOMAIN_MAX}
            step={HANDLE_STEP}
            label={`${name} handle`}
            ariaValueText={`${name} = ${fmtNum(five[key])}`}
            toSvgPoint={toSvgPoint}
            fromSvgPoint={fromSvgPoint}
          />
        ))}

        <text x={PLOT_X} y={VIEW_H - 4} style={SMALL_LABEL}>
          ↔ drag an amber handle — it stops at its neighbour
        </text>
      </svg>

      <div style={{ display: "grid", gap: 6, marginTop: 12 }}>
        {KEYS.map(({ key, name }) => {
          const { lo, hi } = neighbourBounds(key);
          const value = five[key];
          return (
            <div key={key} className="studium-stepper">
              <span className="studium-stepper__label" style={{ minWidth: 76 }}>{name}</span>
              <button
                type="button"
                className="studium-stepper__btn"
                aria-label={`Decrease ${name} (now ${fmtNum(value)})`}
                disabled={value <= lo}
                onClick={() => setHandle(key, value - HANDLE_STEP)}
              >
                −
              </button>
              <span className="studium-stepper__value" aria-live="off">{fmtNum(value)}</span>
              <button
                type="button"
                className="studium-stepper__btn"
                aria-label={`Increase ${name} (now ${fmtNum(value)})`}
                disabled={value >= hi}
                onClick={() => setHandle(key, value + HANDLE_STEP)}
              >
                +
              </button>
            </div>
          );
        })}
      </div>

      <div
        role="group"
        aria-label="Box presets"
        style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}
      >
        {PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            className="studium-widget__option"
            aria-pressed={sameFive(five, preset.five)}
            onClick={() => setFive({ ...preset.five })}
          >
            {preset.name}
          </button>
        ))}
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => setFive({ ...INITIAL })}
        >
          Reset box
        </button>
      </div>
      <p style={{ margin: "10px 0 0", fontSize: 13.5, color: INK_2 }}>
        The median is the middle value: changing only the maximum never moves it. A mean would
        move, because it uses every value — the box plot shows why the median resists far-out
        ends.
      </p>

      <ReadoutLine text={boxSentence(five)} />
    </WidgetShell>
  );
}
