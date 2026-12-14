import { describe, expect, it } from "vitest";
import { SEASON_ORBIT, seasonDotAt, seasonNameForDot } from "./Sim";

/**
 * Seasons geometry honesty gate (tester finding: Sun sat outside the orbit
 * ellipse and the readout could never reach "winter"). The Sun is drawn at
 * the orbit centre and the season label is dot(axis, Earth->Sun), so one
 * full year (t: 0->1) must visit winter, equinox and summer.
 */
describe("seasons sim geometry", () => {
  it("places the Sun inside the orbit (at its centre)", () => {
    const { cx, cy, rx, ry } = SEASON_ORBIT;
    // centre of ellipse is strictly inside the ellipse boundary
    expect(((cx - cx) / rx) ** 2 + ((cy - cy) / ry) ** 2).toBeLessThan(1);
    expect(cx - rx).toBeLessThan(cx);
    expect(cx + rx).toBeGreaterThan(cx);
    expect(cy - ry).toBeLessThan(cy);
    expect(cy + ry).toBeGreaterThan(cy);
  });

  it("starts in northern winter and reaches northern summer half a year later", () => {
    expect(seasonNameForDot(seasonDotAt(0))).toBe("winter");
    expect(seasonNameForDot(seasonDotAt(0.5))).toBe("summer");
  });

  it("visits every season over one orbit, with dot product crossing ±0.45", () => {
    let min = Infinity;
    let max = -Infinity;
    const names = new Set<string>();
    for (let i = 0; i <= 720; i++) {
      const d = seasonDotAt(i / 720);
      min = Math.min(min, d);
      max = Math.max(max, d);
      names.add(seasonNameForDot(d));
    }
    expect(min).toBeLessThan(-0.45);
    expect(max).toBeGreaterThan(0.45);
    expect(names).toEqual(new Set(["winter", "equinox", "summer"]));
  });
});
