/**
 * PercentBar — Marco's percent widget (VISUAL-MATH §1, §4).
 *
 * A 0–100 bar over a stated whole: the shaded teal segment is the
 * percent *as a length of the whole*, read out in dollars ($80 sweater,
 * 25% off → $20 off, $60 to pay) or as a plain share of 100 via the
 * context toggle. The amber handle is draggable on the canvas and
 * mirrored by the Percent shaded slider.
 */
import { useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { WidgetShell } from "./WidgetShell";
import { DraggablePoint, ReadoutLine, SliderRow } from "./primitives";
import { clamp, fmtNum, pxToX, snap, xToPx } from "../../lib/widgetkit";
import { percentOf } from "../../lib/numbers-widgets";

export interface PercentBarProps {
  onComplete?: (success: boolean) => void;
  topicId?: string;
}

type BarContext = "dollars" | "plain";

const VIEW_W = 360;
const VIEW_H = 138;
const BAR_X = 28;
const BAR_W = 304;
const BAR_Y = 42;
const BAR_H = 46;
const SWEATER_PRICE = 80;
const PERCENT_STEP = 5;

const TEAL = "var(--primary, #0E6B5E)";
const INK = "var(--ink, #1C2321)";
const INK_2 = "var(--ink-2, #5B6561)";
const PAPER = "var(--bg, #FBFAF7)";
const REMAINDER_FILL = "var(--surface-2, #F2EEE5)";

const TOP_LABEL: CSSProperties = {
  fontFamily: "'Instrument Sans', system-ui, sans-serif",
  fontSize: 12,
  fill: INK,
};
const GRID_LABEL: CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 10,
  fill: INK_2,
};

const toSvgPoint = (x: number, _y: number) => ({
  x: BAR_X + xToPx(x, 0, 100, BAR_W),
  y: BAR_Y + BAR_H / 2,
});
const fromSvgPoint = (svgX: number, _svgY: number) => ({
  x: pxToX(svgX - BAR_X, 0, 100, BAR_W),
  y: 0,
});

const FRACTION_WORDS: Record<number, string> = {
  10: "one tenth",
  20: "one fifth",
  25: "one quarter",
  50: "half",
  75: "three quarters",
  90: "nine tenths",
};

function readoutSentence(context: BarContext, pct: number, whole: number): string {
  const part = percentOf(pct, whole);
  const rest = whole - part;
  const word = FRACTION_WORDS[pct];
  const share = word ? ` The shaded part is ${word} of the whole bar.` : "";
  if (context === "dollars") {
    return `${pct}% of $${whole} is $${fmtNum(part)} off, so you pay $${fmtNum(rest)}.${share}`;
  }
  return `${pct}% shaded means ${pct} out of every 100 are shaded, and ${100 - pct} are not.${share}`;
}

export function PercentBar({ onComplete }: PercentBarProps) {
  const [pct, setPct] = useState(25);
  const [context, setContext] = useState<BarContext>("dollars");
  const dragRef = useRef<number | null>(null);

  const whole = context === "dollars" ? SWEATER_PRICE : 100;
  const part = percentOf(pct, whole);
  const rest = whole - part;
  const edgeX = BAR_X + (BAR_W * pct) / 100;
  const gridlinePcts: number[] = [];
  for (let g = 10; g < 100; g += 10) gridlinePcts.push(g);

  const setPercent = (next: number) => setPct(clamp(snap(next, PERCENT_STEP), 0, 100));

  const handlePointChange = (next: { x: number; y: number }) => setPercent(next.x);

  const pctFromClientX = (rect: DOMRect, clientX: number) => {
    const frac = clamp((clientX - rect.left) / rect.width, 0, 1);
    return frac * 100;
  };
  const handleBarDown = (e: ReactPointerEvent<SVGRectElement>) => {
    const el = e.currentTarget;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* pointer capture is best-effort */
    }
    dragRef.current = e.pointerId;
    setPercent(pctFromClientX(el.getBoundingClientRect(), e.clientX));
  };
  const handleBarMove = (e: ReactPointerEvent<SVGRectElement>) => {
    if (dragRef.current !== e.pointerId) return;
    setPercent(pctFromClientX(e.currentTarget.getBoundingClientRect(), e.clientX));
  };
  const endDrag = (e: ReactPointerEvent<SVGRectElement>) => {
    if (dragRef.current === e.pointerId) dragRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
  };

  const showShadedLabel = pct >= 8;
  const showShadedAmount = context === "dollars" && pct >= 18;
  const showRestLabel = 100 - pct >= 8;
  const showRestAmount = context === "dollars" && 100 - pct >= 18;

  return (
    <WidgetShell
      title="Percent bar: a share of the whole"
      predictPrompt="Estimate first: 25% of $80 is closest to 8, 20, or 40?"
      predictOptions={["$8", "$20", "$40"]}
      check={{
        question: "Check: 15% of $60 is how many dollars? (Type just the number.)",
        answer: "9",
        explanation:
          "15% of $60 = 0.15 × 60 = $9 off, so you would pay $51. Percent is always a share of the whole amount.",
      }}
      onComplete={onComplete}
    >
      <svg
        className="studium-canvas"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="group"
        aria-label={
          context === "dollars"
            ? `Percent bar for an $${SWEATER_PRICE} sweater. ${pct}% shaded is $${fmtNum(part)} off, leaving $${fmtNum(rest)} to pay.`
            : `Percent bar out of 100. ${pct}% shaded, ${100 - pct}% not shaded.`
        }
      >
        <text x={BAR_X} y={18} style={{ ...TOP_LABEL, fontWeight: 700 }}>
          {context === "dollars" ? `$${SWEATER_PRICE} sweater — whole price bar` : "Out of 100 — whole bar"}
        </text>
        <text
          x={BAR_X + BAR_W}
          y={18}
          textAnchor="end"
          style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fill: INK }}
        >
          {pct}% of {context === "dollars" ? `$${whole}` : "100"}
        </text>

        {/* bar segments */}
        <rect x={BAR_X} y={BAR_Y} width={BAR_W} height={BAR_H} fill={REMAINDER_FILL} />
        {pct > 0 && (
          <rect x={BAR_X} y={BAR_Y} width={(BAR_W * pct) / 100} height={BAR_H} fill={TEAL} />
        )}

        {/* 10% gridlines */}
        <g aria-hidden="true">
          {gridlinePcts.map((g) => (
            <line
              key={g}
              x1={BAR_X + (BAR_W * g) / 100}
              y1={BAR_Y}
              x2={BAR_X + (BAR_W * g) / 100}
              y2={BAR_Y + BAR_H}
              stroke={PAPER}
              strokeWidth={1.5}
              opacity={0.85}
            />
          ))}
          <rect x={BAR_X} y={BAR_Y} width={BAR_W} height={BAR_H} fill="none" stroke={INK} strokeWidth={1.5} />
          {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((g) => {
            const x = BAR_X + (BAR_W * g) / 100;
            return (
              <text
                key={g}
                x={x}
                y={BAR_Y + BAR_H + 20}
                textAnchor={g === 0 ? "start" : g === 100 ? "end" : "middle"}
                style={GRID_LABEL}
              >
                {g}%
              </text>
            );
          })}
        </g>

        {/* drag surface over the bar (handle + slider are the other paths in) */}
        <rect
          x={BAR_X}
          y={BAR_Y}
          width={BAR_W}
          height={BAR_H}
          fill="#000000"
          fillOpacity={0}
          style={{ cursor: "grab", touchAction: "none" }}
          onPointerDown={handleBarDown}
          onPointerMove={handleBarMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          aria-hidden="true"
        />

        {/* shaded-edge line + drag glyph (shape/word cue, not colour alone) */}
        {pct > 0 && pct < 100 && (
          <g aria-hidden="true">
            <line x1={edgeX} y1={BAR_Y - 4} x2={edgeX} y2={BAR_Y + BAR_H + 4} stroke={INK} strokeWidth={2} />
            <text x={edgeX} y={BAR_Y - 9} textAnchor="middle" style={{ fontSize: 13, fill: INK }} pointerEvents="none">
              ↔
            </text>
          </g>
        )}

        {/* segment labels (only where the segment is wide enough to hold them) */}
        {showShadedLabel && (
          <text
            x={BAR_X + (BAR_W * pct) / 200}
            y={BAR_Y + BAR_H / 2}
            textAnchor="middle"
            dominantBaseline="middle"
            pointerEvents="none"
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 13,
              fontWeight: 700,
              fill: "#FFFFFF",
            }}
          >
            <tspan x={BAR_X + (BAR_W * pct) / 200} dy={showShadedAmount ? -7 : 0}>
              {pct}%
            </tspan>
            {showShadedAmount && (
              <tspan x={BAR_X + (BAR_W * pct) / 200} dy={15} style={{ fontSize: 11, fontWeight: 400 }}>
                ${fmtNum(part)} off
              </tspan>
            )}
          </text>
        )}
        {showRestLabel && (
          <text
            x={BAR_X + (BAR_W * pct) / 100 + (BAR_W * (100 - pct)) / 200}
            y={BAR_Y + BAR_H / 2}
            textAnchor="middle"
            dominantBaseline="middle"
            pointerEvents="none"
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 13,
              fontWeight: 700,
              fill: INK,
            }}
          >
            <tspan
              x={BAR_X + (BAR_W * pct) / 100 + (BAR_W * (100 - pct)) / 200}
              dy={showRestAmount ? -7 : 0}
            >
              {100 - pct}%
            </tspan>
            {showRestAmount && (
              <tspan
                x={BAR_X + (BAR_W * pct) / 100 + (BAR_W * (100 - pct)) / 200}
                dy={15}
                style={{ fontSize: 11, fontWeight: 400 }}
              >
                ${fmtNum(rest)} you pay
              </tspan>
            )}
          </text>
        )}

        <DraggablePoint
          x={pct}
          y={0}
          onChange={handlePointChange}
          min={0}
          max={100}
          step={PERCENT_STEP}
          label="Percent handle"
          ariaValueText={`Percent shaded ${fmtNum(pct)}%`}
          toSvgPoint={toSvgPoint}
          fromSvgPoint={fromSvgPoint}
        />
        <text x={BAR_X + BAR_W} y={BAR_Y + BAR_H + 38} textAnchor="end" style={{ ...GRID_LABEL, fontSize: 11 }}>
          ↔ drag the amber handle
        </text>
      </svg>

      <div className="studium-control-row">
        <SliderRow
          label="Percent shaded"
          value={pct}
          min={0}
          max={100}
          step={PERCENT_STEP}
          format={(v) => `${fmtNum(v)}%`}
          onChange={setPercent}
        />
      </div>

      <div
        role="group"
        aria-label="Choose what the bar shows"
        style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10 }}
      >
        <button
          type="button"
          className="studium-widget__option"
          aria-pressed={context === "dollars"}
          onClick={() => setContext("dollars")}
        >
          Dollars — $80 sweater
        </button>
        <button
          type="button"
          className="studium-widget__option"
          aria-pressed={context === "plain"}
          onClick={() => setContext("plain")}
        >
          Out of 100
        </button>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => {
            setPct(25);
            setContext("dollars");
          }}
        >
          Reset to 25% of $80
        </button>
      </div>

      <ReadoutLine text={readoutSentence(context, pct, whole)} />
    </WidgetShell>
  );
}

