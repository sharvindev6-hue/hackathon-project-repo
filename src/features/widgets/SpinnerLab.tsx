/**
 * SpinnerLab — Anita's spinner widget (VISUAL-MATH §1 spinner, §4 aha).
 *
 * An equal-sector wheel numbered 1..N (the numbers are the primary
 * channel, so sector identity never rides on colour alone: even sectors
 * are solid teal, odd sectors are hatched paper). One spin animates the
 * wheel to the result; Spin 10× / 100× are instant tally loops. Both
 * columns — experimental % (count + percent) vs theoretical % — update
 * live so the convergence gap visibly shrinks with trials (§4 aha).
 *
 * Reduced motion: the matchMedia check (Lesson.tsx precedent) disables
 * the rotation transition, so the wheel jump-cuts to its result.
 */
import { useId, useState, type CSSProperties } from "react";
import { WidgetShell } from "./WidgetShell";
import { ReadoutLine } from "./primitives";
import { fmtNum } from "../../lib/widgetkit";
import {
  experimentalPercent,
  spinOutcomes,
  theoreticalPercent,
} from "../../lib/data-widgets";

export interface SpinnerLabProps {
  onComplete?: (success: boolean) => void;
  topicId?: string;
}

const VIEW_W = 360;
const VIEW_H = 280;
const CX = 176;
const CY = 138;
const R = 104;
const INITIAL_SECTORS = 4;
const MIN_SECTORS = 2;
const MAX_SECTORS = 8;

const INK = "var(--ink, #1C2321)";
const INK_2 = "var(--ink-2, #5B6561)";
const PAPER = "var(--bg, #FBFAF7)";
const TEAL = "var(--primary, #0E6B5E)";
const TEAL_TINT = "var(--primary-tint, #E3F0ED)";

function polar(cx: number, cy: number, r: number, angleDeg: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function sectorPath(index: number, sectors: number): string {
  const step = 360 / sectors;
  const start = -90 + index * step;
  const end = start + step;
  const p1 = polar(CX, CY, R, start);
  const p2 = polar(CX, CY, R, end);
  const largeArc = step > 180 ? 1 : 0;
  return `M ${CX} ${CY} L ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${R} ${R} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} Z`;
}

function spinnerSentence(
  sectors: number,
  tally: readonly number[],
  lastResult: number | null,
  lastBatch: number | null,
): string {
  const total = tally.reduce((a, b) => a + b, 0);
  const theoretical = theoreticalPercent(sectors);
  if (total === 0) {
    return `No spins yet. With ${sectors} equal sectors, each sector's theoretical chance is ${fmtNum(theoretical)}%. Spin to see how the experimental percentages compare.`;
  }
  const sector2Count = tally[1] ?? 0;
  const sector2Exp = experimentalPercent(sector2Count, total);
  let intro = "";
  if (lastResult !== null) {
    intro = `Last spin landed on ${lastResult}. `;
  } else if (lastBatch !== null) {
    intro = `Just spun ${lastBatch} more times. `;
  }
  const convergence =
    total >= 100
      ? " With this many trials the experimental percentages are closing in on the theoretical ones."
      : "";
  return `${intro}After ${total} spin${total === 1 ? "" : "s"}, sector 2 has landed ${sector2Count} time${sector2Count === 1 ? "" : "s"} — ${fmtNum(sector2Exp)}% experimental vs ${fmtNum(theoretical)}% theoretical.${convergence}`;
}

const LABEL_STYLE: CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 17,
  fontWeight: 700,
};

export function SpinnerLab({ onComplete }: SpinnerLabProps) {
  const [sectors, setSectors] = useState(INITIAL_SECTORS);
  const [tally, setTally] = useState<number[]>(() =>
    Array.from({ length: INITIAL_SECTORS }, () => 0),
  );
  const [lastResult, setLastResult] = useState<number | null>(null);
  const [lastBatch, setLastBatch] = useState<number | null>(null);
  const [rotation, setRotation] = useState(0);
  const [reducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const rawId = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const hatchId = `studium-spinner-hatch-${rawId}`;

  const total = tally.reduce((a, b) => a + b, 0);
  const theoretical = theoreticalPercent(sectors);
  const stepDeg = 360 / sectors;

  const changeSectors = (next: number) => {
    const n = Math.min(MAX_SECTORS, Math.max(MIN_SECTORS, Math.trunc(next)));
    if (n === sectors) return;
    setSectors(n);
    setTally(Array.from({ length: n }, () => 0));
    setLastResult(null);
    setLastBatch(null);
    setRotation(0);
  };

  const spinOnce = () => {
    // One draw through the shared helper; the single 1 in its tally is the hit sector.
    const draw = spinOutcomes(Math.random, 1, sectors);
    let sectorIndex = draw.indexOf(1);
    if (sectorIndex < 0) {
      sectorIndex = Math.min(sectors - 1, Math.floor(Math.random() * sectors));
    }
    setTally((prev) => prev.map((c, i) => (i === sectorIndex ? c + 1 : c)));
    setLastResult(sectorIndex + 1);
    setLastBatch(null);
    setRotation((prev) => {
      const targetBase = -(((sectorIndex + 0.5) * 360) / sectors);
      const delta = ((targetBase - prev) % 360) + 360;
      const forward = delta % 360;
      return prev + (reducedMotion ? forward : 720 + forward);
    });
  };

  const spinBatch = (count: number) => {
    const add = spinOutcomes(Math.random, count, sectors);
    setTally((prev) => prev.map((c, i) => c + (add[i] ?? 0)));
    setLastResult(null);
    setLastBatch(count);
  };

  const resetTally = () => {
    setTally(Array.from({ length: sectors }, () => 0));
    setLastResult(null);
    setLastBatch(null);
    setRotation(0);
  };

  const wheelStyle: CSSProperties = {
    transform: `rotate(${rotation}deg)`,
    transformBox: "fill-box",
    transformOrigin: "center",
    transition: reducedMotion ? "none" : "transform 700ms ease-out",
  };

  const tableCell: CSSProperties = {
    padding: "6px 7px",
    borderTop: "1px solid var(--border, #E4DED2)",
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 15,
    textAlign: "right",
    whiteSpace: "nowrap",
  };
  const tableHead: CSSProperties = {
    ...tableCell,
    whiteSpace: "normal", // headers may wrap at 360px; numeric cells stay nowrap
    lineHeight: 1.25,
    borderTop: "none",
    fontFamily: "'Instrument Sans', system-ui, sans-serif",
    fontSize: 13.5,
    fontWeight: 700,
    textAlign: "right",
    color: INK,
  };

  const ariaText =
    `Spinner with ${sectors} equal sectors numbered 1 to ${sectors}. ` +
    (total === 0
      ? "No spins yet."
      : `${total} spins so far${lastResult !== null ? `, last spin landed on ${lastResult}` : ""}.`) +
    ` Theoretical chance for each sector is ${fmtNum(theoretical)}%.`;

  return (
    <WidgetShell
      title="Spinner: equal shares, growing trials"
      predictPrompt="Spinner with 4 equal sectors: after many spins, about what % land on 2?"
      predictOptions={["25%", "50%", "10%"]}
      check={{
        question: "With 4 sectors, theoretical % for one sector? Type just the number.",
        answer: "25",
        explanation:
          "Each of the 4 equal sectors is 1/4 of the wheel, and 1/4 = 25%. After many spins, sector 2 — like every single sector — should land about 25% of the time.",
      }}
      onComplete={onComplete}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          alignItems: "flex-start",
          marginTop: 8,
        }}
      >
        <div style={{ flex: "1 1 240px", maxWidth: 300, minWidth: 0 }}>
          <svg
            className="studium-canvas"
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            role="img"
            aria-label={ariaText}
          >
            <defs>
              <pattern
                id={hatchId}
                width={8}
                height={8}
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect width={8} height={8} fill={PAPER} />
                <line x1={0} y1={0} x2={0} y2={8} stroke={INK_2} strokeWidth={2} opacity={0.45} />
              </pattern>
            </defs>

            {/* pointer at the top (shape + word, never colour alone) */}
            <g aria-hidden="true">
              <polygon
                points={`${CX - 11},${CY - R - 20} ${CX + 11},${CY - R - 20} ${CX},${CY - R - 3}`}
                fill={INK}
              />
              <text
                x={CX + 16}
                y={CY - R - 9}
                style={{
                  fontFamily: "'Instrument Sans', system-ui, sans-serif",
                  fontSize: 12,
                  fontWeight: 700,
                  fill: INK_2,
                }}
              >
                pointer
              </text>
            </g>

            <g style={wheelStyle}>
              {Array.from({ length: sectors }, (_, i) => {
                const mid = -90 + (i + 0.5) * stepDeg;
                const labelPos = polar(CX, CY, R * 0.68, mid);
                const even = i % 2 === 0;
                return (
                  <g key={i}>
                    <path
                      d={sectorPath(i, sectors)}
                      fill={even ? TEAL : `url(#${hatchId})`}
                      stroke={INK}
                      strokeWidth={2}
                      strokeLinejoin="round"
                    />
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      pointerEvents="none"
                      style={{ ...LABEL_STYLE, fill: even ? "#FFFFFF" : INK }}
                    >
                      {i + 1}
                    </text>
                  </g>
                );
              })}
              <circle cx={CX} cy={CY} r={17} fill={PAPER} stroke={INK} strokeWidth={2} pointerEvents="none" />
              <circle cx={CX} cy={CY} r={5} fill={INK} pointerEvents="none" />
            </g>

            <text
              x={16}
              y={VIEW_H - 12}
              style={{
                fontFamily: "'Instrument Sans', system-ui, sans-serif",
                fontSize: 12,
                fill: INK_2,
              }}
            >
              Numbers 1–{sectors} label every sector — teal and hatched alternate as a second cue.
            </text>
          </svg>
        </div>

        <div style={{ flex: "1 1 230px", minWidth: 0 }}>
          <table
            aria-label={`Tally for sectors 1 to ${sectors}: count, experimental percent, theoretical percent`}
            style={{ borderCollapse: "collapse", width: "100%" }}
          >
            <caption
              style={{
                textAlign: "left",
                fontSize: 15,
                fontWeight: 700,
                padding: "0 0 8px",
                color: INK,
              }}
            >
              Tally after {total} spin{total === 1 ? "" : "s"}
            </caption>
            <thead>
              <tr>
                <th scope="col" style={{ ...tableHead, textAlign: "left" }}>Sector</th>
                <th scope="col" style={tableHead}>Count</th>
                <th scope="col" style={tableHead}>Experimental %</th>
                <th scope="col" style={tableHead}>Theoretical %</th>
              </tr>
            </thead>
            <tbody>
              {tally.map((count, i) => {
                const isLast = lastResult === i + 1;
                return (
                  <tr
                    key={i}
                    style={{
                      background: isLast ? TEAL_TINT : undefined,
                      fontWeight: isLast ? 700 : 400,
                    }}
                  >
                    <td style={{ ...tableCell, textAlign: "left" }}>
                      {i + 1}
                      {isLast ? " (last)" : ""}
                    </td>
                    <td style={tableCell}>{count}</td>
                    <td style={tableCell}>
                      {total === 0 ? "—" : fmtNum(experimentalPercent(count, total))}
                    </td>
                    <td style={tableCell}>{fmtNum(theoretical)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p style={{ margin: "10px 0 0", fontSize: 13.5, color: INK_2 }}>
            Watch the Experimental % column creep toward Theoretical % as spins pile up — one
            spin proves nothing, many spins converge.
          </p>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 10,
          alignItems: "center",
          marginTop: 14,
        }}
      >
        <div className="studium-stepper">
          <span className="studium-stepper__label">Sectors</span>
          <button
            type="button"
            className="studium-stepper__btn"
            aria-label={`One fewer sector (${sectors} now)`}
            disabled={sectors <= MIN_SECTORS}
            onClick={() => changeSectors(sectors - 1)}
          >
            −
          </button>
          <span className="studium-stepper__value" aria-live="off">{sectors}</span>
          <button
            type="button"
            className="studium-stepper__btn"
            aria-label={`One more sector (${sectors} now)`}
            disabled={sectors >= MAX_SECTORS}
            onClick={() => changeSectors(sectors + 1)}
          >
            +
          </button>
        </div>
        <button type="button" className="studium-widget__btn" onClick={spinOnce}>
          Spin
        </button>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => spinBatch(10)}
        >
          Spin 10×
        </button>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => spinBatch(100)}
        >
          Spin 100×
        </button>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={resetTally}
        >
          Reset tally
        </button>
      </div>

      <ReadoutLine
        text={spinnerSentence(sectors, tally, lastResult, lastBatch)}
      />
    </WidgetShell>
  );
}
