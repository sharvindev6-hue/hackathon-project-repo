import { describe, expect, it } from "vitest";
import {
  cancelledPairs,
  chipSum,
  fractionEquals,
  fractionValue,
  percentOf,
  placeExpanded,
  simplifyFraction,
} from "./numbers-widgets";

describe("simplifyFraction", () => {
  it("reduces to lowest terms (6/8 -> 3/4)", () => {
    expect(simplifyFraction(6, 8)).toEqual([3, 4]);
    expect(simplifyFraction(9, 12)).toEqual([3, 4]);
    expect(simplifyFraction(12, 8)).toEqual([3, 2]);
  });

  it("leaves already-reduced and whole fractions alone", () => {
    expect(simplifyFraction(3, 4)).toEqual([3, 4]);
    expect(simplifyFraction(5, 1)).toEqual([5, 1]);
    expect(simplifyFraction(4, 4)).toEqual([1, 1]);
    expect(simplifyFraction(7, 3)).toEqual([7, 3]);
  });

  it("normalises zero and signs", () => {
    expect(simplifyFraction(0, 5)).toEqual([0, 1]);
    expect(simplifyFraction(0, 12)).toEqual([0, 1]);
    expect(simplifyFraction(3, -6)).toEqual([-1, 2]);
    expect(simplifyFraction(-3, -6)).toEqual([1, 2]);
    expect(simplifyFraction(-6, 8)).toEqual([-3, 4]);
  });

  it("guards a zero denominator by preserving it (never divides by it)", () => {
    expect(simplifyFraction(3, 0)).toEqual([3, 0]);
    expect(simplifyFraction(-2, 0)).toEqual([-2, 0]);
    expect(simplifyFraction(0, 0)).toEqual([0, 0]);
  });

  it("truncates non-integer inputs toward zero", () => {
    expect(simplifyFraction(6.9, 8.2)).toEqual([3, 4]);
    expect(simplifyFraction(-6.9, 8.2)).toEqual([-3, 4]);
  });
});

describe("fractionEquals", () => {
  it("recognises equivalent fractions", () => {
    expect(fractionEquals(3, 4, 6, 8)).toBe(true);
    expect(fractionEquals(3, 4, 9, 12)).toBe(true);
    expect(fractionEquals(1, 2, 5, 10)).toBe(true);
    expect(fractionEquals(0, 5, 0, 9)).toBe(true);
    expect(fractionEquals(-1, 2, 1, -2)).toBe(true);
  });

  it("rejects non-equivalent fractions", () => {
    expect(fractionEquals(3, 4, 5, 8)).toBe(false);
    expect(fractionEquals(1, 3, 2, 3)).toBe(false);
    expect(fractionEquals(2, 3, 3, 2)).toBe(false);
  });

  it("never treats a zero denominator as equal to anything", () => {
    expect(fractionEquals(1, 0, 1, 0)).toBe(false);
    expect(fractionEquals(1, 0, 1, 1)).toBe(false);
    expect(fractionEquals(1, 1, 1, 0)).toBe(false);
  });
});

describe("fractionValue", () => {
  it("gives the decimal value", () => {
    expect(fractionValue(3, 4)).toBe(0.75);
    expect(fractionValue(5, 8)).toBe(0.625);
    expect(fractionValue(-1, 2)).toBe(-0.5);
    expect(fractionValue(0, 7)).toBe(0);
  });

  it("returns NaN for a zero denominator", () => {
    expect(fractionValue(1, 0)).toBeNaN();
    expect(fractionValue(0, 0)).toBeNaN();
  });
});

describe("percentOf", () => {
  it("computes whole-number percents of an amount", () => {
    expect(percentOf(25, 80)).toBe(20);
    expect(percentOf(15, 60)).toBe(9);
    expect(percentOf(50, 50)).toBe(25);
    expect(percentOf(10, 200)).toBe(20);
  });

  it("handles decimal percents and amounts", () => {
    expect(percentOf(12.5, 80)).toBe(10);
    expect(percentOf(33.3, 60)).toBeCloseTo(19.98, 10);
    expect(percentOf(7.5, 40)).toBe(3);
    expect(percentOf(2.5, 90)).toBe(2.25);
  });

  it("handles the edges", () => {
    expect(percentOf(0, 80)).toBe(0);
    expect(percentOf(100, 80)).toBe(80);
    expect(percentOf(25, 0)).toBe(0);
    expect(percentOf(150, 40)).toBe(60);
  });
});

describe("chipSum / cancelledPairs", () => {
  it("adds positives and negatives", () => {
    expect(chipSum(3, 5)).toBe(-2);
    expect(chipSum(7, 4)).toBe(3);
    expect(chipSum(5, 3)).toBe(2);
    expect(chipSum(0, 4)).toBe(-4);
    expect(chipSum(4, 0)).toBe(4);
  });

  it("counts fully cancelling stacks as zero", () => {
    expect(chipSum(4, 4)).toBe(0);
    expect(chipSum(0, 0)).toBe(0);
  });

  it("counts cancelled pairs as the smaller stack", () => {
    expect(cancelledPairs(3, 5)).toBe(3);
    expect(cancelledPairs(5, 3)).toBe(3);
    expect(cancelledPairs(7, 4)).toBe(4);
    expect(cancelledPairs(4, 4)).toBe(4);
    expect(cancelledPairs(0, 6)).toBe(0);
    expect(cancelledPairs(6, 0)).toBe(0);
  });

  it("clamps negative counts at zero instead of inventing chips", () => {
    expect(chipSum(-3, 2)).toBe(-2);
    expect(cancelledPairs(-3, 2)).toBe(0);
  });
});

describe("placeExpanded", () => {
  it("splits a three-digit number into digits and terms (347)", () => {
    expect(placeExpanded(347)).toEqual({
      thousands: 0,
      hundreds: 3,
      tens: 4,
      ones: 7,
      total: 347,
      expanded: "300 + 40 + 7",
    });
  });

  it("handles 1000 with a thousands term", () => {
    expect(placeExpanded(1000)).toEqual({
      thousands: 1,
      hundreds: 0,
      tens: 0,
      ones: 0,
      total: 1000,
      expanded: "1000 + 0 + 0 + 0",
    });
    expect(placeExpanded(2782).expanded).toBe("2000 + 700 + 80 + 2");
  });

  it("handles 0", () => {
    expect(placeExpanded(0)).toEqual({
      thousands: 0,
      hundreds: 0,
      tens: 0,
      ones: 0,
      total: 0,
      expanded: "0 + 0 + 0",
    });
  });

  it("keeps zero-place terms visible (305, 42, 999)", () => {
    expect(placeExpanded(305).expanded).toBe("300 + 0 + 5");
    expect(placeExpanded(42).expanded).toBe("0 + 40 + 2");
    expect(placeExpanded(999)).toEqual({
      thousands: 0,
      hundreds: 9,
      tens: 9,
      ones: 9,
      total: 999,
      expanded: "900 + 90 + 9",
    });
  });

  it("truncates fractions and zeroes invalid input", () => {
    expect(placeExpanded(347.9).total).toBe(347);
    expect(placeExpanded(-12).total).toBe(0);
    expect(placeExpanded(Number.NaN).expanded).toBe("0 + 0 + 0");
  });
});
