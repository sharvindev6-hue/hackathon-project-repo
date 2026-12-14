/**
 * QuestionFigure — compact SVG drawn from the question's own numbers
 * (Practice v2). Specs come from `figureForQuestion` (lib/practice.ts);
 * the figure is a thinking aid beside the prompt, not the answer key:
 * annotations (rise triangle, vertex label, computed amount) appear
 * only after the question is answered (`revealed`).
 */
import { figureCaption, type FigureSpec } from "../lib/practice";
import "./question-figure.css";

const W = 260;
const H = 150;
const PLOT = { x0: 34, x1: 248, y0: 10, y1: 122 }; // y0 top, y1 bottom

function scale(xMin: number, xMax: number, yMin: number, yMax: number) {
  const sx = (x: number) => PLOT.x0 + ((x - xMin) / (xMax - xMin)) * (PLOT.x1 - PLOT.x0);
  const sy = (y: number) => PLOT.y1 - ((y - yMin) / (yMax - yMin)) * (PLOT.y1 - PLOT.y0);
  return { sx, sy };
}

function tickStep(range: number): number {
  for (const s of [1, 2, 5, 10, 20, 50]) if (range / s <= 8) return s;
  return 100;
}

function ticks(min: number, max: number): number[] {
  const step = tickStep(max - min);
  const start = Math.ceil(min / step) * step;
  const out: number[] = [];
  for (let v = start; v <= max + 1e-9; v += step) out.push(Math.round(v * 100) / 100);
  return out;
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
}

function Axes({ xMin, xMax, yMin, yMax, sx, sy }: {
  xMin: number; xMax: number; yMin: number; yMax: number;
  sx: (x: number) => number; sy: (y: number) => number;
}) {
  return (
    <g className="qf-axes">
      {ticks(yMin, yMax).map((y) => (
        <line key={`y${y}`} x1={PLOT.x0} x2={PLOT.x1} y1={sy(y)} y2={sy(y)} className="qf-grid" />
      ))}
      {ticks(xMin, xMax).map((x) => (
        <line key={`x${x}`} x1={sx(x)} x2={sx(x)} y1={PLOT.y0} y2={PLOT.y1} className="qf-grid" />
      ))}
      {0 >= xMin && 0 <= xMax && <line x1={sx(0)} x2={sx(0)} y1={PLOT.y0} y2={PLOT.y1} className="qf-axis" />}
      {0 >= yMin && 0 <= yMax && <line x1={PLOT.x0} x2={PLOT.x1} y1={sy(0)} y2={sy(0)} className="qf-axis" />}
      {ticks(xMin, xMax).map((x) => (
        <text key={`tx${x}`} x={sx(x)} y={PLOT.y1 + 14} className="qf-tick" textAnchor="middle">{fmt(x)}</text>
      ))}
      {ticks(yMin, yMax).map((y) => (
        <text key={`ty${y}`} x={PLOT.x0 - 5} y={sy(y) + 3} className="qf-tick" textAnchor="end">{fmt(y)}</text>
      ))}
    </g>
  );
}

function LineFigure({ spec, revealed }: { spec: Extract<FigureSpec, { kind: "linear" }>; revealed: boolean }) {
  const { m, b, pointX } = spec;
  let xMin = -2;
  let xMax = Math.max(4, pointX !== undefined ? pointX + 1 : 4);
  if (Math.abs(m) > 3) xMax = Math.min(xMax, 4);
  let yMin = Math.min(0, m * xMin + b, m * xMax + b) - 1;
  let yMax = Math.max(0, m * xMin + b, m * xMax + b) + 1;
  if (pointX !== undefined) {
    yMin = Math.min(yMin, m * pointX + b - 1);
    yMax = Math.max(yMax, m * pointX + b + 1);
  }
  if (yMax - yMin < 4) { yMin -= 1; yMax += 1; }
  if (xMax - xMin < 4) xMax = xMin + 4;
  const { sx, sy } = scale(xMin, xMax, yMin, yMax);
  const riseShown = revealed && xMax >= 1 && 0 >= xMin;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="qf-svg" role="img">
      <title>{`Line y = ${fmt(m)}x ${b >= 0 ? "+" : "−"} ${fmt(Math.abs(b))}`}</title>
      <Axes xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} sx={sx} sy={sy} />
      <line x1={sx(xMin)} y1={sy(m * xMin + b)} x2={sx(xMax)} y2={sy(m * xMax + b)} className="qf-line" />
      <circle cx={sx(0)} cy={sy(b)} r={3.5} className="qf-point" />
      {pointX !== undefined && (
        <circle cx={sx(pointX)} cy={sy(m * pointX + b)} r={4} className="qf-point qf-point--amber" />
      )}
      {riseShown && (
        <g className="qf-annotate">
          <path d={`M ${sx(0)} ${sy(b)} L ${sx(1)} ${sy(b)} L ${sx(1)} ${sy(b + m)}`} fill="none" />
          <text x={sx(0.5)} y={sy(b) - 5} textAnchor="middle">1</text>
          <text x={sx(1) + 5} y={sy(b + m / 2) + 3}>{fmt(m)}</text>
        </g>
      )}
    </svg>
  );
}

function TwoPointsFigure({ spec, revealed }: { spec: Extract<FigureSpec, { kind: "two-points" }>; revealed: boolean }) {
  const { x1, y1, x2, y2 } = spec;
  const padX = Math.max(1, Math.abs(x2 - x1) * 0.25);
  const padY = Math.max(1, Math.abs(y2 - y1) * 0.25);
  const xMin = Math.min(0, x1, x2) - padX;
  const xMax = Math.max(0, x1, x2) + padX;
  const yMin = Math.min(0, y1, y2) - padY;
  const yMax = Math.max(0, y1, y2) + padY;
  const { sx, sy } = scale(xMin, xMax, yMin, yMax);
  const [lx, hx] = x1 < x2 ? [x1, x2] : [x2, x1];
  const ly = x1 < x2 ? y1 : y2;
  const hy = x1 < x2 ? y2 : y1;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="qf-svg" role="img">
      <title>{`Line through (${fmt(x1)}, ${fmt(y1)}) and (${fmt(x2)}, ${fmt(y2)})`}</title>
      <Axes xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} sx={sx} sy={sy} />
      <line x1={sx(xMin)} y1={sy(ly + ((hy - ly) / (hx - lx)) * (xMin - lx))} x2={sx(xMax)} y2={sy(ly + ((hy - ly) / (hx - lx)) * (xMax - lx))} className="qf-line" />
      <circle cx={sx(x1)} cy={sy(y1)} r={4} className="qf-point qf-point--amber" />
      <circle cx={sx(x2)} cy={sy(y2)} r={4} className="qf-point qf-point--amber" />
      <text x={sx(x1)} y={sy(y1) - 8} textAnchor="middle" className="qf-label">({fmt(x1)}, {fmt(y1)})</text>
      <text x={sx(x2)} y={sy(y2) - 8} textAnchor="middle" className="qf-label">({fmt(x2)}, {fmt(y2)})</text>
      {revealed && (
        <g className="qf-annotate">
          <path d={`M ${sx(lx)} ${sy(ly)} L ${sx(hx)} ${sy(ly)} L ${sx(hx)} ${sy(hy)}`} fill="none" />
          <text x={sx((lx + hx) / 2)} y={sy(ly) - 5} textAnchor="middle">run {fmt(hx - lx)}</text>
          <text x={sx(hx) + 5} y={sy((ly + hy) / 2) + 3}>rise {fmt(hy - ly)}</text>
        </g>
      )}
    </svg>
  );
}

function ParabolaFigure({ spec, revealed }: { spec: Extract<FigureSpec, { kind: "parabola" }>; revealed: boolean }) {
  const { a, h, k } = spec;
  const span = Math.max(2.5, Math.min(6, 3 / Math.sqrt(Math.abs(a)) + 1.5));
  const xMin = h - span;
  const xMax = h + span;
  const yAt = (x: number) => a * (x - h) ** 2 + k;
  const ends = [yAt(xMin), yAt(xMax)];
  let yMin = Math.min(k, ...ends) - 1;
  let yMax = Math.max(k, ...ends) + 1;
  if (yMax - yMin < 4) { yMin -= 1; yMax += 1; }
  const { sx, sy } = scale(xMin, xMax, yMin, yMax);
  const pts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const x = xMin + ((xMax - xMin) * i) / 40;
    pts.push(`${sx(x).toFixed(1)},${sy(yAt(x)).toFixed(1)}`);
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="qf-svg" role="img">
      <title>{`Parabola with vertex at x = ${fmt(h)}, y = ${fmt(k)}`}</title>
      <Axes xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} sx={sx} sy={sy} />
      <polyline points={pts.join(" ")} className="qf-line" fill="none" />
      <circle cx={sx(h)} cy={sy(k)} r={4} className="qf-point qf-point--amber" />
      {revealed && (
        <text x={sx(h)} y={sy(k) - 9} textAnchor="middle" className="qf-label">
          vertex ({fmt(h)}, {fmt(k)})
        </text>
      )}
    </svg>
  );
}

function PercentFigure({ spec, revealed }: { spec: Extract<FigureSpec, { kind: "percent-of" }>; revealed: boolean }) {
  const { pct, of } = spec;
  const x0 = 12, x1 = 248, y = 58, h = 34;
  const shadedW = ((x1 - x0) * pct) / 100;
  const result = Math.round(((of * pct) / 100) * 100) / 100;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="qf-svg" role="img">
      <title>{`${fmt(pct)} percent of ${fmt(of)}`}</title>
      <rect x={x0} y={y} width={x1 - x0} height={h} rx={8} className="qf-bar-bg" />
      {pct > 0 && <rect x={x0} y={y} width={Math.max(shadedW, 2)} height={h} rx={8} className="qf-bar-fill" />}
      <line x1={x0 + shadedW} x2={x0 + shadedW} y1={y - 8} y2={y + h + 8} className="qf-axis" />
      <text x={x0} y={y + h + 22} className="qf-label">0%</text>
      <text x={x0 + shadedW} y={y - 14} textAnchor="middle" className="qf-label qf-label--strong">{fmt(pct)}%</text>
      <text x={x1} y={y + h + 22} textAnchor="end" className="qf-label">100% · {fmt(of)}</text>
      {revealed && (
        <text x={x0} y={34} className="qf-label qf-label--strong">
          Shaded together: {fmt(pct)}% of {fmt(of)} = {fmt(result)}
        </text>
      )}
    </svg>
  );
}

function FractionFigure({ spec, revealed }: { spec: Extract<FigureSpec, { kind: "fraction" }>; revealed: boolean }) {
  const { num, den } = spec;
  const x0 = 12, x1 = 248, y = 52, h = 40;
  const segW = (x1 - x0) / den;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="qf-svg" role="img">
      <title>{`Fraction bar: ${num} of ${den} parts shaded`}</title>
      {Array.from({ length: den }, (_, i) => (
        <rect
          key={i}
          x={x0 + i * segW + 1}
          y={y}
          width={Math.max(segW - 2, 1)}
          height={h}
          rx={4}
          className={i < num ? "qf-bar-fill" : "qf-bar-bg"}
        />
      ))}
      <text x={x0} y={y - 14} className="qf-label qf-label--strong">{num}/{den}</text>
      {revealed && (
        <text x={x1} y={y - 14} textAnchor="end" className="qf-label">
          {num} shaded of {den} equal parts
        </text>
      )}
      <text x={x0} y={y + h + 24} className="qf-label">0</text>
      <text x={x1} y={y + h + 24} textAnchor="end" className="qf-label">1 whole</text>
    </svg>
  );
}

export function QuestionFigure({ spec, revealed = false }: { spec: FigureSpec; revealed?: boolean }) {
  const caption = figureCaption(spec, revealed);
  return (
    <figure className="qf-card">
      {spec.kind === "linear" && <LineFigure spec={spec} revealed={revealed} />}
      {spec.kind === "two-points" && <TwoPointsFigure spec={spec} revealed={revealed} />}
      {spec.kind === "parabola" && <ParabolaFigure spec={spec} revealed={revealed} />}
      {spec.kind === "percent-of" && <PercentFigure spec={spec} revealed={revealed} />}
      {spec.kind === "fraction" && <FractionFigure spec={spec} revealed={revealed} />}
      <figcaption className="qf-caption">{caption}</figcaption>
    </figure>
  );
}
