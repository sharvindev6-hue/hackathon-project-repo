import { describe, expect, it } from "vitest";
import {
  clampFiveNumber,
  experimentalPercent,
  iqr,
  isOutlier,
  meanOf,
  medianOf,
  modeOf,
  setFiveNumberValue,
  spinOutcomes,
  theoreticalPercent,
  type FiveNumber,
} from "./data-widgets";

/** Deterministic seeded rng (mulberry32) so tally assertions are stable. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("theoreticalPercent", () => {
  it("splits 100% equally across sectors", () => {
    expect(theoreticalPercent(4)).toBe(25);
    expect(theoreticalPercent(2)).toBe(50);
    expect(theoreticalPercent(8)).toBe(12.5);
    expect(theoreticalPercent(1)).toBe(100);
    expect(theoreticalPercent(3)).toBeCloseTo(100 / 3, 12);
  });

  it("returns 0 for an invalid sector count", () => {
    expect(theoreticalPercent(0)).toBe(0);
    expect(theoreticalPercent(-4)).toBe(0);
    expect(theoreticalPercent(Number.NaN)).toBe(0);
  });
});

describe("experimentalPercent", () => {
  it("computes count out of total as a percent", () => {
    expect(experimentalPercent(1, 4)).toBe(25);
    expect(experimentalPercent(3, 10)).toBe(30);
    expect(experimentalPercent(0, 100)).toBe(0);
    expect(experimentalPercent(7, 7)).toBe(100);
  });

  it("returns 0 when there are no spins yet", () => {
    expect(experimentalPercent(0, 0)).toBe(0);
    expect(experimentalPercent(5, 0)).toBe(0);
    expect(experimentalPercent(5, -10)).toBe(0);
  });
});

describe("spinOutcomes", () => {
  it("tallies sum to the spin count and stay in bounds (seeded rng)", () => {
    const tally = spinOutcomes(mulberry32(42), 100, 4);
    expect(tally).toHaveLength(4);
    expect(tally.reduce((a, b) => a + b, 0)).toBe(100);
    for (const c of tally) {
      expect(Number.isInteger(c)).toBe(true);
      expect(c).toBeGreaterThanOrEqual(0);
      expect(c).toBeLessThanOrEqual(100);
    }
  });

  it("is deterministic for the same seed", () => {
    expect(spinOutcomes(mulberry32(7), 50, 3)).toEqual(
      spinOutcomes(mulberry32(7), 50, 3),
    );
  });

  it("maps draws with floor(rng * sectors): boundaries open the next sector", () => {
    const draws = [0, 0.24, 0.25, 0.99];
    let i = 0;
    const tally = spinOutcomes(() => draws[i++], 4, 4);
    // 0 -> sector 1, 0.24 -> sector 1, 0.25 -> sector 2, 0.99 -> sector 4.
    expect(tally).toEqual([2, 1, 0, 1]);
  });

  it("clamps out-of-range draws into the nearest sector", () => {
    const draws = [1, 1.5, -0.2, Number.NaN];
    let i = 0;
    const tally = spinOutcomes(() => draws[i++], 4, 4);
    // 1 and 1.5 -> last sector; negative and NaN -> first sector.
    expect(tally).toEqual([2, 0, 0, 2]);
  });

  it("handles zero spins and invalid sector counts", () => {
    expect(spinOutcomes(mulberry32(1), 0, 4)).toEqual([0, 0, 0, 0]);
    expect(spinOutcomes(mulberry32(1), -5, 4)).toEqual([0, 0, 0, 0]);
    expect(spinOutcomes(mulberry32(1), 10, 0)).toEqual([]);
    expect(spinOutcomes(mulberry32(1), 10, -2)).toEqual([]);
  });
});

describe("meanOf / medianOf / modeOf", () => {
  it("computes the mean of fixed sets", () => {
    expect(meanOf([2, 4, 4, 6])).toBe(4);
    expect(meanOf([3, 5])).toBe(4);
    expect(meanOf([-2, 2])).toBe(0);
    expect(meanOf([2, 2, 4, 10])).toBe(4.5);
    expect(meanOf([7])).toBe(7);
  });

  it("computes the median for odd and even counts, without mutating input", () => {
    const odd = [3, 1, 2];
    expect(medianOf(odd)).toBe(2);
    expect(odd).toEqual([3, 1, 2]);
    expect(medianOf([1, 2, 3, 4])).toBe(2.5);
    expect(medianOf([10, 2, 4, 2])).toBe(3);
    expect(medianOf([7])).toBe(7);
  });

  it("computes the mode, breaking ties toward the smallest value", () => {
    expect(modeOf([2, 4, 4, 6])).toBe(4);
    // 4 and 6 both appear twice: the smaller (4) wins the tie.
    expect(modeOf([6, 6, 4, 4, 2])).toBe(4);
    // All values unique: every value is tied at frequency 1, smallest wins.
    expect(modeOf([9, 2, 5])).toBe(2);
    expect(modeOf([7, 7, 7])).toBe(7);
    expect(modeOf([-1, -1, 3])).toBe(-1);
  });

  it("returns NaN for an empty set", () => {
    expect(meanOf([])).toBeNaN();
    expect(medianOf([])).toBeNaN();
    expect(modeOf([])).toBeNaN();
  });
});

describe("iqr / isOutlier", () => {
  it("computes Q3 - Q1", () => {
    expect(iqr(20, 60)).toBe(40);
    expect(iqr(50, 50)).toBe(0);
    expect(iqr(2.5, 7.5)).toBe(5);
  });

  it("flags values strictly beyond 1.5xIQR, never exactly on the fence", () => {
    // Q1 = 20, Q3 = 60, IQR = 40: fences at 20 - 60 = -40 and 60 + 60 = 120.
    expect(isOutlier(120, 20, 60)).toBe(false); // exactly at upper fence
    expect(isOutlier(121, 20, 60)).toBe(true);
    expect(isOutlier(-40, 20, 60)).toBe(false); // exactly at lower fence
    expect(isOutlier(-41, 20, 60)).toBe(true);
    expect(isOutlier(40, 20, 60)).toBe(false);
    expect(isOutlier(20, 20, 60)).toBe(false);
    expect(isOutlier(60, 20, 60)).toBe(false);
  });

  it("with IQR 0, anything strictly outside Q1=Q3 is an outlier", () => {
    expect(isOutlier(50, 50, 50)).toBe(false);
    expect(isOutlier(51, 50, 50)).toBe(true);
    expect(isOutlier(49, 50, 50)).toBe(true);
  });
});

describe("clampFiveNumber / setFiveNumberValue", () => {
  const ordered: FiveNumber = { min: 10, q1: 30, median: 50, q3: 70, max: 90 };

  it("leaves an ordered summary unchanged", () => {
    expect(clampFiveNumber(ordered)).toEqual(ordered);
    expect(clampFiveNumber({ ...ordered })).toEqual(ordered);
  });

  it("repairs crossed handles by forward sweep, preserving identity", () => {
    // q1/median/q3 all sit below min=50: each is pulled up to its predecessor.
    expect(clampFiveNumber({ min: 50, q1: 20, median: 30, q3: 10, max: 90 })).toEqual({
      min: 50,
      q1: 50,
      median: 50,
      q3: 50,
      max: 90,
    });
    // A crossed median is pulled up to q1, not swapped into q1's role.
    expect(clampFiveNumber({ min: 10, q1: 50, median: 30, q3: 60, max: 90 })).toEqual({
      min: 10,
      q1: 50,
      median: 50,
      q3: 60,
      max: 90,
    });
  });

  it("clamps values into the domain and does not mutate its input", () => {
    const crossed: FiveNumber = { min: -5, q1: 20, median: 50, q3: 80, max: 120 };
    expect(clampFiveNumber(crossed)).toEqual({
      min: 0,
      q1: 20,
      median: 50,
      q3: 80,
      max: 100,
    });
    expect(crossed.min).toBe(-5);
  });

  it("setFiveNumberValue clamps a dragged handle between its neighbours", () => {
    // Median dragged past Q3 stops AT Q3; dragged past Q1 stops at Q1.
    expect(setFiveNumberValue(ordered, "median", 90).median).toBe(70);
    expect(setFiveNumberValue(ordered, "median", 5).median).toBe(30);
    // Ends clamp against their only neighbour and the domain, not beyond.
    expect(setFiveNumberValue(ordered, "min", 80).min).toBe(30);
    expect(setFiveNumberValue(ordered, "min", -40).min).toBe(0);
    expect(setFiveNumberValue(ordered, "max", 10).max).toBe(70);
    expect(setFiveNumberValue(ordered, "max", 400).max).toBe(100);
    // Ordinary moves land exactly where asked.
    expect(setFiveNumberValue(ordered, "q1", 40)).toEqual({ ...ordered, q1: 40 });
    expect(ordered.median).toBe(50); // input untouched
  });
});
