import { describe, expect, it } from "vitest";
import { evaluateExpression, extractExpression } from "./mathEval";

// Red-team battery for the arithmetic evaluator: hostile input must be
// rejected (never executed, never a hang/crash), legitimate maths must
// keep working. The evaluator is a tokenizer + parser — no eval/Function.
describe("evaluateExpression hostile input", () => {
  it("rejects code-injection attempts", () => {
    for (const bad of [
      "alert(1)",
      "1; alert(1)",
      "constructor",
      "__proto__",
      "sqrt.toString()",
      "1+1//comment",
      "`1+1`",
      "'1+1'",
      "globalThis.process",
      "1+1;process.exit()",
    ]) {
      const res = evaluateExpression(bad);
      expect(res.ok, bad).toBe(false);
    }
  });

  it("rejects resource-exhaustion shapes without hanging", () => {
    // Deep nesting beyond the depth cap (fits the 120-char cap)
    expect(evaluateExpression("(".repeat(50) + "1" + ")".repeat(50)).ok).toBe(false);
    // Over the 120-char input cap
    expect(evaluateExpression("1+".repeat(200) + "1").ok).toBe(false);
    // Overflow to Infinity is not a finite answer
    expect(evaluateExpression("9^9^9").ok).toBe(false);
    expect(evaluateExpression("999999999^9999").ok).toBe(false);
    // Long unary-minus / power chains
    expect(evaluateExpression("-".repeat(90) + "1").ok).toBe(false);
    expect(evaluateExpression("2^^^^^^^^^2").ok).toBe(false);
  });

  it("rejects non-finite/domain errors", () => {
    expect(evaluateExpression("1/0").ok).toBe(false);
    expect(evaluateExpression("5%0").ok).toBe(false);
    expect(evaluateExpression("sqrt(-1)").ok).toBe(false);
    expect(evaluateExpression("0^-1").ok).toBe(false);
  });

  it("still evaluates legitimate expressions", () => {
    expect(evaluateExpression("2*(3+4)")).toMatchObject({ ok: true, value: 14 });
    expect(evaluateExpression("2(3+4)")).toMatchObject({ ok: true, value: 14 });
    expect(evaluateExpression("sqrt(16)+abs(-2)")).toMatchObject({ ok: true, value: 6 });
    expect(evaluateExpression("6×7")).toMatchObject({ ok: true, value: 42 });
    expect(evaluateExpression("1+".repeat(30) + "1")).toMatchObject({ ok: true, value: 31 });
    const pi = evaluateExpression("pi");
    expect(pi.ok && Math.abs(pi.value - Math.PI) < 1e-9).toBe(true);
  });

  it("extractExpression refuses oversized blobs quickly", () => {
    expect(extractExpression("what is 2+2? " + "x".repeat(6000))).toBeNull();
    const found = extractExpression("what is 15% of 240?");
    expect(found).not.toBeNull();
    expect(evaluateExpression(found!)).toMatchObject({ ok: true, value: 36 });
  });
});
