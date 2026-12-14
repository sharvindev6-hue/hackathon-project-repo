import { useEffect, useRef } from "react";
import type { SimKind } from "../types";

const W = 800;
const H = 460;
const MINT = "#2EE6A8";
const AMBER = "#FFB224";
const CORAL = "#FF5C5C";
const INK = "#E9EFF4";
const MUTED = "#8A97A5";
const FAINT = "#5B6875";
const LINE = "rgba(233,239,244,0.14)";

const DURATIONS: Record<SimKind, number> = {
  gravity: 3400,
  fractions: 3600,
  multiply: 3400,
  seasons: 4600,
  tree: 4600,
  coin: 4600,
  impetus: 4600,
};

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInQuad = (t: number) => t * t;

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, size = 14, align: CanvasTextAlign = "center", weight = 600) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "IBM Plex Mono", monospace`;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
}

function bigNum(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, size = 40) {
  ctx.fillStyle = color;
  ctx.font = `700 ${size}px "Space Grotesk", sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText(text, x, y);
}

/* ---------------- gravity ---------------- */
function drawGravity(ctx: CanvasRenderingContext2D, t: number) {
  const floorY = 392;
  const topY = 92;
  const landT = 0.8;
  const fall = easeInQuad(clamp01(t / landT));
  const y = topY + (floorY - 34 - topY) * fall;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(60, floorY);
  ctx.lineTo(740, floorY);
  ctx.stroke();
  ctx.strokeStyle = "rgba(233,239,244,0.08)";
  for (let x = 84; x < 740; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, floorY);
    ctx.lineTo(x - 10, floorY + 12);
    ctx.stroke();
  }
  // Honest clock: a 1.6 m drop under lunar gravity (1.62 m/s²) takes ~1.4 s.
  const secs = (clamp01(t / landT) * 1.4).toFixed(1);
  const landed = t >= landT;

  const drawHammer = (x: number, yy: number, alpha: number) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, yy);
    ctx.rotate(-0.5);
    ctx.fillStyle = "#C7D2DC";
    ctx.fillRect(-7, -4, 14, 58);
    ctx.fillStyle = AMBER;
    rr(ctx, -30, -30, 60, 26, 5);
    ctx.fill();
    ctx.restore();
  };
  const drawFeather = (x: number, yy: number, alpha: number) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, yy);
    ctx.rotate(0.45);
    ctx.strokeStyle = MINT;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.lineTo(0, -34);
    ctx.stroke();
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const yy2 = -26 + i * 9;
      const len = 20 - Math.abs(i - 3) * 3;
      ctx.beginPath();
      ctx.moveTo(0, yy2);
      ctx.lineTo(-len, yy2 + 8);
      ctx.moveTo(0, yy2);
      ctx.lineTo(len, yy2 + 8);
      ctx.stroke();
    }
    ctx.restore();
  };

  label(ctx, "DROP 1.6 m · MOON", 64, 46, MUTED, 13, "left");
  const objects: { x: number; name: string; color: string; draw: (x: number, y: number, a: number) => void }[] = [
    { x: 250, name: "HAMMER · 1 kg", color: AMBER, draw: drawHammer },
    { x: 550, name: "FEATHER · a few grams", color: MINT, draw: drawFeather },
  ];
  for (const o of objects) {
    // shadow
    const prox = clamp01(1 - (floorY - y) / 320);
    ctx.fillStyle = `rgba(0,0,0,${0.18 + prox * 0.3})`;
    ctx.beginPath();
    ctx.ellipse(o.x, floorY + 6, 16 + prox * 26, 5 + prox * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    // trail
    for (let k = 1; k <= 5; k++) {
      const tt = t - k * 0.03;
      if (tt <= 0) continue;
      const gy = topY + (floorY - 34 - topY) * easeInQuad(clamp01(tt / landT));
      o.draw(o.x, gy, 0.16 - k * 0.022);
    }
    o.draw(o.x, y, 1);
    label(ctx, o.name, o.x, 46, o.color, 15);
    bigNum(ctx, secs + "s", o.x, 84, landed ? MINT : INK, 30);
    if (landed) label(ctx, "LANDED ✓", o.x, floorY + 34, MINT, 13);
  }
  // dust rings after landing
  if (landed) {
    const p = clamp01((t - landT) / 0.2);
    for (const o of objects) {
      ctx.strokeStyle = `rgba(233,239,244,${0.5 * (1 - p)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(o.x, floorY + 4, 14 + p * 52, 5 + p * 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    label(ctx, "TIE — mass never entered the race", 400, 448, INK, 15);
  }
}

/* ---------------- fractions ---------------- */
function drawFractions(ctx: CanvasRenderingContext2D, t: number) {
  const x0 = 150;
  const w = 540;
  const rows = [
    { y: 118, parts: 3, color: AMBER, name: "1/3", pct: 33 },
    { y: 258, parts: 4, color: MUTED, name: "1/4", pct: 25 },
  ];
  for (const r of rows) {
    const sliceW = w / r.parts;
    label(ctx, r.name, x0 - 34, r.y + 40, r.color, 30);
    ctx.font = '700 30px "Space Grotesk", sans-serif';
    // whole bar outline + slice dividers
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.5;
    rr(ctx, x0, r.y, w, 58, 8);
    ctx.stroke();
    for (let i = 1; i < r.parts; i++) {
      ctx.beginPath();
      ctx.moveTo(x0 + i * sliceW, r.y + 6);
      ctx.lineTo(x0 + i * sliceW, r.y + 52);
      ctx.stroke();
    }
    // first slice fills, then remaining slices pop in
    const fillP = clamp01((t - 0.08) / 0.45);
    ctx.fillStyle = r.color;
    ctx.globalAlpha = 0.85;
    rr(ctx, x0 + 2, r.y + 2, (sliceW - 4) * easeOutCubic(fillP), 54, 6);
    ctx.fill();
    ctx.globalAlpha = 1;
    for (let i = 1; i < r.parts; i++) {
      const pop = clamp01((t - 0.5 - i * 0.09) / 0.12);
      if (pop <= 0) continue;
      ctx.fillStyle = r.color;
      ctx.globalAlpha = 0.22 * pop;
      rr(ctx, x0 + i * sliceW + 2, r.y + 2, sliceW - 4, 54, 6);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (fillP > 0.5) {
      const shown = Math.round(r.pct * easeOutCubic(fillP));
      ctx.fillStyle = "#0A0C10";
      ctx.font = '700 24px "Space Grotesk", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(shown + "%", x0 + sliceW / 2, r.y + 38);
      label(ctx, "one slice", x0 + sliceW / 2, r.y + 82, MUTED, 12);
    }
    // dimension bracket under first slice
    const bw = clamp01((t - 0.62) / 0.25) * sliceW;
    if (bw > 4) {
      ctx.strokeStyle = r.parts === 3 ? MINT : FAINT;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0, r.y + 92);
      ctx.lineTo(x0 + bw, r.y + 92);
      ctx.moveTo(x0, r.y + 88);
      ctx.lineTo(x0, r.y + 96);
      ctx.moveTo(x0 + bw, r.y + 88);
      ctx.lineTo(x0 + bw, r.y + 96);
      ctx.stroke();
    }
  }
  if (t > 0.85) {
    label(ctx, "MORE CUTS → SMALLER SLICES", 420, 428, MINT, 16);
  }
  label(ctx, "same pizza · different knives", 420, 52, MUTED, 14);
}

/* ---------------- multiply ---------------- */
function drawMultiply(ctx: CanvasRenderingContext2D, t: number) {
  const x0 = 120;
  const unit = 70;
  const y = 205;
  const h = 58;
  const scale = 1 - 0.5 * easeOutCubic(clamp01((t - 0.18) / 0.55));
  const curVal = 8 * scale;
  // pill: × 0.5
  ctx.fillStyle = AMBER;
  rr(ctx, 336, 84, 128, 42, 21);
  ctx.fill();
  ctx.fillStyle = "#0A0C10";
  ctx.font = '700 24px "Space Grotesk", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("× 0.5", 400, 113);
  // arrow compressing
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(400, 140);
  ctx.lineTo(400, 168);
  ctx.moveTo(388, 156);
  ctx.lineTo(400, 170);
  ctx.lineTo(412, 156);
  ctx.stroke();
  // ghost full-length outline
  ctx.strokeStyle = "rgba(233,239,244,0.25)";
  ctx.setLineDash([6, 6]);
  rr(ctx, x0, y, unit * 8, h, 8);
  ctx.stroke();
  ctx.setLineDash([]);
  // live bar
  const bw = unit * 8 * scale;
  const grad = ctx.createLinearGradient(x0, y, x0 + bw, y);
  grad.addColorStop(0, "#2EE6A8");
  grad.addColorStop(1, "#1DB98A");
  ctx.fillStyle = grad;
  rr(ctx, x0, y, Math.max(bw, 2), h, 8);
  ctx.fill();
  // unit ticks + numbers (fade as bar passes them)
  for (let i = 1; i <= 8; i++) {
    const ux = x0 + i * unit;
    const inside = ux <= x0 + bw;
    ctx.strokeStyle = inside ? "rgba(10,12,16,0.55)" : "rgba(233,239,244,0.18)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ux, y + 8);
    ctx.lineTo(ux, y + h - 8);
    ctx.stroke();
    label(ctx, String(i), ux - unit / 2, y + h + 30, inside ? INK : FAINT, 15);
  }
  bigNum(ctx, curVal.toFixed(1), 400, 352, INK, 54);
  label(ctx, "8 × 0.5", 400, 382, MUTED, 15);
  if (t > 0.8) {
    label(ctx, "×0.5 = HALF OF — SMALLER THAN 8", 400, 428, MINT, 16);
  }
}

/* ---------------- seasons ---------------- */
/**
 * Textbook geometry, drawn honestly: the Sun sits at the centre of Earth's
 * orbit and the axis keeps pointing one way in space (23.5° tilt). The
 * season readout is dot(axis, direction-to-Sun), so letting t run 0→1
 * visits winter → equinox → summer → equinox like a real year.
 */
export const SEASON_ORBIT = { cx: 470, cy: 235, rx: 252, ry: 126 };
const POLE = { x: -0.399, y: -0.917 }; // unit vector (screen y is down)

export function seasonDotAt(t: number): number {
  const { cx, cy, rx, ry } = SEASON_ORBIT;
  const th = -Math.PI / 2 + t * Math.PI * 2;
  const ex = cx + rx * Math.cos(th);
  const ey = cy + ry * Math.sin(th);
  const dx = cx - ex;
  const dy = cy - ey; // Earth -> Sun (Sun at orbit centre)
  const len = Math.hypot(dx, dy) || 1;
  return (POLE.x * dx + POLE.y * dy) / len;
}

export function seasonNameForDot(dot: number): "summer" | "winter" | "equinox" {
  return dot > 0.45 ? "summer" : dot < -0.45 ? "winter" : "equinox";
}

function drawSeasons(ctx: CanvasRenderingContext2D, t: number) {
  const { cx, cy, rx, ry } = SEASON_ORBIT;
  const th = -Math.PI / 2 + t * Math.PI * 2;
  const ex = cx + rx * Math.cos(th);
  const ey = cy + ry * Math.sin(th);

  // orbit
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 7]);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // sun at the centre, with short radial rays
  ctx.strokeStyle = "rgba(255,178,36,0.4)";
  ctx.lineWidth = 2;
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40);
    ctx.lineTo(cx + Math.cos(a) * 58, cy + Math.sin(a) * 58);
    ctx.stroke();
  }
  const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 110);
  glow.addColorStop(0, "rgba(255,178,36,0.5)");
  glow.addColorStop(1, "rgba(255,178,36,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = AMBER;
  ctx.beginPath();
  ctx.arc(cx, cy, 32, 0, Math.PI * 2);
  ctx.fill();
  label(ctx, "SUN", cx, cy + 56, AMBER, 14);

  // trail behind Earth
  ctx.strokeStyle = "rgba(46,230,168,0.4)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let k = 0; k <= 24; k++) {
    const a = th - (k / 24) * 1.1;
    const px = cx + rx * Math.cos(a);
    const py = cy + ry * Math.sin(a);
    if (k === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Earth, lit on the side facing the Sun (the centre)
  const er = 30;
  const sdx = cx - ex;
  const sdy = cy - ey;
  const slen = Math.hypot(sdx, sdy) || 1;
  const sunDir = { x: sdx / slen, y: sdy / slen };
  const earthGrad = ctx.createLinearGradient(ex + sunDir.x * er, ey + sunDir.y * er, ex - sunDir.x * er, ey - sunDir.y * er);
  earthGrad.addColorStop(0, "#7DD8F0");
  earthGrad.addColorStop(0.45, "#3E7FA6");
  earthGrad.addColorStop(0.72, "#16232E");
  earthGrad.addColorStop(1, "#0D141B");
  ctx.fillStyle = earthGrad;
  ctx.beginPath();
  ctx.arc(ex, ey, er, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(233,239,244,0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // axis — fixed direction in space all year
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(ex - POLE.x * (er + 12), ey - POLE.y * (er + 12));
  ctx.lineTo(ex + POLE.x * (er + 12), ey + POLE.y * (er + 12));
  ctx.stroke();
  ctx.fillStyle = MINT;
  ctx.beginPath();
  ctx.arc(ex + POLE.x * er, ey + POLE.y * er, 5, 0, Math.PI * 2);
  ctx.fill();
  label(ctx, "N ↑", ex + POLE.x * (er + 20), ey + POLE.y * (er + 24) + 5, MINT, 13);

  // season readout from the actual geometry
  const dot = seasonDotAt(t);
  const season = seasonNameForDot(dot);
  const seasonText =
    season === "summer"
      ? "NORTH: SUMMER — leaning toward the Sun"
      : season === "winter"
        ? "NORTH: WINTER — leaning away"
        : "NORTH: spring / autumn — sideways";
  const seasonColor = season === "summer" ? MINT : season === "winter" ? "#7DD8F0" : INK;
  label(ctx, seasonText, 430, 66, seasonColor, 16);
  label(ctx, "axis tilted 23.5° — always pointing the same way in space", 430, 96, FAINT, 13);
  label(ctx, "DISTANCE ≈ THE SAME ALL YEAR — THE TILT DOES THE WORK", 430, 432, MUTED, 14);
}

/* ---------------- tree ---------------- */
function drawTree(ctx: CanvasRenderingContext2D, t: number) {
  const groundY = 356;
  const s = easeOutCubic(t);
  const year = Math.round(t * 5);
  // ground
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(50, groundY);
  ctx.lineTo(750, groundY);
  ctx.stroke();
  // soil pot + scale
  const potX = 150;
  ctx.fillStyle = "rgba(255,178,36,0.14)";
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(potX - 52, groundY);
  ctx.lineTo(potX - 38, groundY + 46);
  ctx.lineTo(potX + 38, groundY + 46);
  ctx.lineTo(potX + 52, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  label(ctx, "SOIL", potX, groundY + 72, AMBER, 13);
  label(ctx, "−57 g", potX, groundY + 94, AMBER, 17);
  // sapling inside pot is tiny the whole time (the point): draw small sprout in pot separately
  ctx.strokeStyle = MINT;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(potX, groundY);
  ctx.lineTo(potX, groundY - 14);
  ctx.stroke();
  // main tree grows center-right
  const tx = 420;
  const trunkH = 24 + s * 168;
  const canopyR = 20 + s * 74;
  ctx.strokeStyle = "#C7D2DC";
  ctx.lineWidth = 10 * (0.5 + s * 0.7);
  ctx.beginPath();
  ctx.moveTo(tx, groundY);
  ctx.quadraticCurveTo(tx - 14 * s, groundY - trunkH * 0.55, tx, groundY - trunkH);
  ctx.stroke();
  ctx.lineWidth = 5 * (0.5 + s * 0.6);
  ctx.beginPath();
  ctx.moveTo(tx, groundY - trunkH * 0.62);
  ctx.lineTo(tx - canopyR * 0.55, groundY - trunkH - canopyR * 0.2);
  ctx.moveTo(tx, groundY - trunkH * 0.72);
  ctx.lineTo(tx + canopyR * 0.55, groundY - trunkH - canopyR * 0.28);
  ctx.stroke();
  const canopyY = groundY - trunkH - canopyR * 0.35;
  const rnd = mulberry32(7);
  for (let i = 0; i < 46; i++) {
    const a = rnd() * Math.PI * 2;
    const r = rnd() * canopyR;
    const lx = tx + Math.cos(a) * r;
    const ly = canopyY + Math.sin(a) * r * 0.78;
    const lr = 3.5 + rnd() * 6;
    ctx.fillStyle = `rgba(46,230,168,${0.35 + rnd() * 0.5})`;
    ctx.beginPath();
    ctx.arc(lx, ly, lr * (0.35 + 0.65 * s), 0, Math.PI * 2);
    ctx.fill();
  }
  // CO2 particles streaming into canopy
  const prand = mulberry32(11);
  for (let i = 0; i < 16; i++) {
    const phase = prand();
    const p = (t * 1.6 + phase) % 1;
    const sx = 640 + prand() * 110;
    const sy = 70 + prand() * 130;
    const px = sx + (tx + 30 - sx) * easeOutCubic(p);
    const py = sy + (canopyY - sy) * easeOutCubic(p);
    ctx.fillStyle = `rgba(233,239,244,${0.75 * (1 - p * 0.6)})`;
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.textAlign = "center";
    ctx.fillText("CO₂", px, py);
  }
  label(ctx, "CO₂ from the air →", 690, 64, INK, 13);
  bigNum(ctx, "YEAR " + year, 400, 58, INK, 26);
  // honest same-scale bars
  const barX = 60;
  const barMax = 520;
  label(ctx, "TREE MASS GAINED", barX, 396, MINT, 13, "left");
  ctx.fillStyle = "rgba(46,230,168,0.25)";
  rr(ctx, barX, 404, barMax, 12, 6);
  ctx.fill();
  ctx.fillStyle = MINT;
  rr(ctx, barX, 404, Math.max(barMax * s, 2), 12, 6);
  ctx.fill();
  label(ctx, "+" + Math.round(75000 * s).toLocaleString() + " g", barX + barMax + 14, 415, MINT, 14, "left");
  label(ctx, "SOIL MASS LOST (drawn to scale — 57 g ≈ 0.4 px here)", barX, 432, AMBER, 13, "left");
  ctx.fillStyle = AMBER;
  rr(ctx, barX, 440, 3, 12, 2);
  ctx.fill();
  label(ctx, "−57 g after 5 years — yes, really that small", barX + 14, 451, AMBER, 13, "left");
}

/* ---------------- coin ---------------- */
const COIN_FLIPS: boolean[] = (() => {
  const rnd = mulberry32(42);
  return Array.from({ length: 120 }, () => rnd() > 0.5);
})();

function drawCoin(ctx: CanvasRenderingContext2D, t: number) {
  const flipsDone = Math.max(1, Math.floor(t * 120));
  const heads = COIN_FLIPS.slice(0, flipsDone).filter(Boolean).length;
  const pct = (heads / flipsDone) * 100;
  // coin
  const cx = 400;
  const cy = 128;
  const r = 52;
  const rot = Math.abs(Math.cos(t * Math.PI * 2 * 6));
  const wScale = 0.18 + 0.82 * (t >= 1 ? 1 : rot);
  // The spinning coin shows the face of the flip currently being counted,
  // so the letter, streak callout and chart always agree.
  const isHeads = COIN_FLIPS[Math.min(119, flipsDone - 1)];
  const grad = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
  grad.addColorStop(0, "#8A5A12");
  grad.addColorStop(0.5, "#FFC94D");
  grad.addColorStop(1, "#8A5A12");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * wScale, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,201,77,0.7)";
  ctx.lineWidth = 2;
  ctx.stroke();
  if (wScale > 0.45) {
    ctx.fillStyle = "#0A0C10";
    ctx.font = '700 34px "Space Grotesk", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(isHeads ? "H" : "T", cx, cy + 12);
  }
  // streak callout
  let streak = 0;
  for (let i = flipsDone - 1; i >= 0; i--) {
    if (COIN_FLIPS[i] === COIN_FLIPS[flipsDone - 1]) streak++;
    else break;
  }
  if (streak >= 4 && t < 1) {
    ctx.fillStyle = CORAL;
    rr(ctx, cx - 190, 196, 380, 30, 15);
    ctx.fill();
    ctx.fillStyle = "#0A0C10";
    ctx.font = '600 14px "IBM Plex Mono", monospace';
    ctx.textAlign = "center";
    const ch = COIN_FLIPS[flipsDone - 1] ? "HEADS" : "TAILS";
    ctx.fillText(`${streak} ${ch} IN A ROW — THE COIN DOESN'T REMEMBER`, cx, 216);
  }
  // chart
  const chartX = 90;
  const chartW = 620;
  const chartTop = 268;
  const chartH = 118;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1;
  rr(ctx, chartX, chartTop, chartW, chartH, 8);
  ctx.stroke();
  const yFor = (p: number) => chartTop + chartH - ((p - 30) / 40) * chartH;
  // 50% dashed
  ctx.strokeStyle = MINT;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(chartX, yFor(50));
  ctx.lineTo(chartX + chartW, yFor(50));
  ctx.stroke();
  ctx.setLineDash([]);
  label(ctx, "50%", chartX + chartW - 34, yFor(50) - 8, MINT, 12);
  // running % line
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  let runH = 0;
  for (let i = 0; i < flipsDone; i++) {
    if (COIN_FLIPS[i]) runH++;
    const x = chartX + (i / 119) * chartW;
    const y = yFor((runH / (i + 1)) * 100);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  label(ctx, `RUNNING HEADS % — ${flipsDone} FLIPS`, chartX + 8, chartTop - 12, MUTED, 13, "left");
  bigNum(ctx, pct.toFixed(0) + "%", 400, 432, INK, 30);
  label(ctx, `HEADS: ${heads} OF ${flipsDone}`, 400, 454, MUTED, 12);
}


/* ---------------- impetus (push-to-move misconception) ---------------- */
function drawImpetus(ctx: CanvasRenderingContext2D, t: number) {
  const x0 = 120;
  const v0 = 6; // m/s, set by the push
  const lanes = [
    { y: 158, name: "ROUGH FLOOR", sub: "friction drains the speed", rough: true, color: CORAL },
    { y: 322, name: "FRICTIONLESS ICE", sub: "nothing drains the speed", rough: false, color: MINT },
  ];
  label(ctx, "SAME PUSH, TWO FLOORS", 400, 52, INK, 16);
  for (const lane of lanes) {
    label(ctx, lane.name, 64, lane.y - 52, lane.color, 14, "left");
    label(ctx, lane.sub, 64, lane.y - 34, MUTED, 12, "left");
    // ground
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(48, lane.y + 26);
    ctx.lineTo(760, lane.y + 26);
    ctx.stroke();
    if (lane.rough) {
      ctx.strokeStyle = "rgba(233,239,244,0.16)";
      ctx.lineWidth = 1.5;
      for (let x = 64; x < 760; x += 18) {
        ctx.beginPath();
        ctx.moveTo(x, lane.y + 26);
        ctx.lineTo(x - 8, lane.y + 38);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = "rgba(125,216,240,0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(48, lane.y + 32);
      ctx.lineTo(760, lane.y + 32);
      ctx.stroke();
    }
    // motion: rough decays exponentially; ice keeps v0 forever
    const speed = lane.rough ? v0 * Math.exp(-3.4 * t) : v0;
    const distPx = lane.rough ? 470 * (1 - Math.exp(-3.4 * t)) : 596 * t;
    const bx = x0 + distPx;
    // push arrow, only at the very start
    if (t < 0.16) {
      const pa = clamp01(1 - t / 0.16);
      ctx.save();
      ctx.globalAlpha = pa;
      ctx.strokeStyle = AMBER;
      ctx.fillStyle = AMBER;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx - 74, lane.y);
      ctx.lineTo(bx - 34, lane.y);
      ctx.moveTo(bx - 46, lane.y - 8);
      ctx.lineTo(bx - 32, lane.y);
      ctx.lineTo(bx - 46, lane.y + 8);
      ctx.stroke();
      ctx.restore();
      label(ctx, "ONE PUSH", bx - 54, lane.y - 34, AMBER, 12);
    }
    // box
    ctx.fillStyle = lane.color;
    rr(ctx, bx - 24, lane.y - 24, 48, 48, 6);
    ctx.fill();
    ctx.fillStyle = "#0A0C10";
    ctx.font = '700 13px "IBM Plex Mono", monospace';
    ctx.textAlign = "center";
    ctx.fillText("BOX", bx, lane.y + 5);
    // speed readout
    bigNum(ctx, speed.toFixed(1) + " m/s", 688, lane.y - 40, speed < 0.4 ? CORAL : INK, 26);
    if (t > 0.55) {
      label(
        ctx,
        lane.rough ? "STOPPED — friction ate the motion" : "STILL MOVING — the push never ran out",
        400, lane.y + 64, lane.color, 14,
      );
    }
  }
}

const DRAWERS: Record<SimKind, (ctx: CanvasRenderingContext2D, t: number) => void> = {
  gravity: drawGravity,
  fractions: drawFractions,
  multiply: drawMultiply,
  seasons: drawSeasons,
  tree: drawTree,
  coin: drawCoin,
  impetus: drawImpetus,
};

interface SimProps {
  kind: SimKind;
  running: boolean;
  resetKey: string | number;
  onDone?: () => void;
}

export default function Sim({ kind, running, resetKey, onDone }: SimProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const tRef = useRef(0);
  const doneRef = useRef(false);
  const rafRef = useRef<number>(0);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const draw = (t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    const scale = canvas.width / W;
    ctx.scale(scale, scale);
    DRAWERS[kind](ctx, t);
    ctx.restore();
  };

  // sizing + initial draw
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const resize = () => {
      const cw = wrap.clientWidth;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(((cw * H) / W) * dpr);
      draw(tRef.current);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  // reset on lab change
  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    tRef.current = 0;
    doneRef.current = false;
    draw(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey, kind]);

  // run loop
  useEffect(() => {
    if (!running) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      tRef.current = 1;
      draw(1);
      if (!doneRef.current) {
        doneRef.current = true;
        onDoneRef.current?.();
      }
      return;
    }
    const dur = DURATIONS[kind];
    const start = performance.now() - tRef.current * dur;
    const step = (now: number) => {
      const t = clamp01((now - start) / dur);
      tRef.current = t;
      draw(t);
      if (t >= 1) {
        if (!doneRef.current) {
          doneRef.current = true;
          onDoneRef.current?.();
        }
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, kind, resetKey]);

  return (
    <div ref={wrapRef} className="sim-wrap" role="img" aria-label={`Interactive experiment animation: ${kind}`}>
      <canvas ref={canvasRef} className="sim-canvas" />
    </div>
  );
}
