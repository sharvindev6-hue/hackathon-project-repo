/**
 * PlaceValue — Marco's place-value widget (VISUAL-MATH §1).
 *
 * Hundreds/tens/ones columns with per-place steppers (0–9). Each column
 * shows that many labelled blocks (100 flats, 10 rods, 1 cubes), so a
 * digit's count and its worth are both visible: the tens digit 4 is
 * four rods worth 40, inside 300 + 40 + 7 = 347.
 */
import { useState, type CSSProperties } from "react";
import { WidgetShell } from "./WidgetShell";
import { ReadoutLine } from "./primitives";
import { placeExpanded } from "../../lib/numbers-widgets";

export interface PlaceValueProps {
  onComplete?: (success: boolean) => void;
  topicId?: string;
}

type PlaceKey = "hundreds" | "tens" | "ones";

interface PlaceConfig {
  key: PlaceKey;
  label: string;
  singular: string;
  plural: string;
  value: number;
  blockText: string;
}

const PLACES: PlaceConfig[] = [
  { key: "hundreds", label: "Hundreds", singular: "hundred", plural: "hundreds", value: 100, blockText: "100" },
  { key: "tens", label: "Tens", singular: "ten", plural: "tens", value: 10, blockText: "10" },
  { key: "ones", label: "Ones", singular: "one", plural: "ones", value: 1, blockText: "1" },
];

const INITIAL = { hundreds: 3, tens: 4, ones: 7 };

function blockStyle(key: PlaceKey): CSSProperties {
  const base: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'IBM Plex Mono', monospace",
    fontWeight: 700,
    flexShrink: 0,
  };
  if (key === "hundreds") {
    return {
      ...base,
      width: 27,
      height: 27,
      fontSize: 9,
      borderRadius: 4,
      background: "var(--primary-tint, #E3F0ED)",
      border: "2px solid var(--primary, #0E6B5E)",
      color: "var(--ink, #1C2321)",
    };
  }
  if (key === "tens") {
    return {
      ...base,
      width: 36,
      height: 17,
      fontSize: 9,
      borderRadius: 3,
      background: "var(--accent-tint, #FEF3C7)",
      border: "2px solid var(--accent-ink, #8C5A08)",
      color: "var(--ink, #1C2321)",
    };
  }
  return {
    ...base,
    width: 21,
    height: 21,
    fontSize: 11,
    borderRadius: 3,
    background: "var(--bg, #FBFAF7)",
    border: "2px solid var(--ink, #1C2321)",
    color: "var(--ink, #1C2321)",
  };
}

function digitPhrase(digit: number, config: PlaceConfig): string {
  const name = digit === 1 ? config.singular : config.plural;
  const verb = digit === 1 ? "makes" : "make";
  return `${digit} ${name} ${verb} ${digit * config.value}`;
}

function placeSentence(total: number): string {
  const parts = placeExpanded(total);
  const digits: Record<PlaceKey, number> = {
    hundreds: parts.hundreds,
    tens: parts.tens,
    ones: parts.ones,
  };
  const clauses = PLACES.map((p) => digitPhrase(digits[p.key], p));
  return `${total}: ${clauses[0]}, ${clauses[1]}, and ${clauses[2]}. Added together: ${parts.expanded}.`;
}

export function PlaceValue({ onComplete }: PlaceValueProps) {
  const [digits, setDigits] = useState(INITIAL);
  const total = digits.hundreds * 100 + digits.tens * 10 + digits.ones;
  const parts = placeExpanded(total);

  const bump = (key: PlaceKey, delta: number) =>
    setDigits((d) => ({ ...d, [key]: Math.min(9, Math.max(0, d[key] + delta)) }));

  const stepperBtn: CSSProperties = {
    width: "100%",
    minHeight: 44,
    padding: "8px 8px",
    fontSize: 20,
  };

  return (
    <WidgetShell
      title="Place value: build a number"
      predictPrompt="Which digit is in the tens place in 4,782?"
      predictOptions={["7", "8", "4", "2"]}
      check={{
        question:
          "What number has 3 hundreds, 5 tens and 6 ones? Build it above, then type just the number.",
        answer: "356",
        explanation:
          "300 + 50 + 6 = 356. The 5 sits in the tens place, so it is worth 50 — five tens, not five.",
      }}
      onComplete={onComplete}
    >
      <p
        className="mono"
        style={{
          margin: "0 0 14px",
          textAlign: "center",
          fontSize: 20,
          fontWeight: 700,
          color: "var(--ink, #1C2321)",
        }}
      >
        {total} = {parts.expanded}
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: 10,
          alignItems: "stretch",
        }}
      >
        {PLACES.map((config) => {
          const digit = digits[config.key];
          return (
            <div
              key={config.key}
              style={{
                border: "1px solid var(--border, #E4DED2)",
                borderRadius: 12,
                background: "var(--bg, #FBFAF7)",
                padding: 10,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <span style={{ textAlign: "center", fontWeight: 700, fontSize: 15 }}>
                {config.label}
              </span>
              <span
                style={{
                  textAlign: "center",
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: 34,
                  fontWeight: 700,
                  lineHeight: 1.25,
                }}
              >
                {digit}
              </span>
              <span
                className="mono"
                style={{
                  textAlign: "center",
                  fontSize: 15,
                  fontWeight: 600,
                  color: "var(--ink-2, #5B6561)",
                }}
              >
                = {digit * config.value}
              </span>

              <div
                aria-hidden="true"
                style={{
                  minHeight: 126,
                  marginTop: 8,
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 5,
                  alignContent: "flex-start",
                  justifyContent: "center",
                }}
              >
                {digit === 0 ? (
                  <span style={{ paddingTop: 12, fontSize: 13, color: "var(--ink-2, #5B6561)" }}>
                    none
                  </span>
                ) : (
                  Array.from({ length: digit }, (_, i) => (
                    <span key={i} style={blockStyle(config.key)}>
                      {config.blockText}
                    </span>
                  ))
                )}
              </div>

              <span
                style={{
                  textAlign: "center",
                  fontSize: 12,
                  color: "var(--ink-2, #5B6561)",
                }}
              >
                each block = {config.value}
              </span>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  marginTop: "auto",
                  paddingTop: 10,
                }}
              >
                <button
                  type="button"
                  className="studium-widget__btn studium-widget__btn--secondary"
                  style={stepperBtn}
                  aria-label={`Add one ${config.value}-block to the ${config.key} column (${digit} ${config.plural} now, worth ${digit * config.value})`}
                  disabled={digit >= 9}
                  onClick={() => bump(config.key, 1)}
                >
                  +
                </button>
                <button
                  type="button"
                  className="studium-widget__btn studium-widget__btn--secondary"
                  style={stepperBtn}
                  aria-label={`Remove one ${config.value}-block from the ${config.key} column (${digit} ${config.plural} now, worth ${digit * config.value})`}
                  disabled={digit <= 0}
                  onClick={() => bump(config.key, -1)}
                >
                  −
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 12 }}>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => setDigits({ ...INITIAL })}
        >
          Reset to 347
        </button>
      </div>

      <ReadoutLine text={placeSentence(total)} />
    </WidgetShell>
  );
}
