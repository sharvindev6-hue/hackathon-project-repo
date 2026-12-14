import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Probe } from "../types";
import { useFalsify } from "../store";
import { speak, stopSpeaking } from "../lib/speech";
import { IconListen, IconStop, IconCheck, IconX } from "./icons";

export function ListenButton({ text, label = "Listen" }: { text: string; label?: string }) {
  const ttsEnabled = useFalsify((s) => s.settings.tts);
  const rate = useFalsify((s) => s.settings.ttsRate);
  const [speaking, setSpeaking] = useState(false);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      stopSpeaking();
    };
  }, []);

  if (!ttsEnabled) return null;

  const [unavailable, setUnavailable] = useState(false);
  const toggle = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const ok = speak(text, rate, () => {
      if (alive.current) setSpeaking(false);
    });
    setSpeaking(ok);
    if (!ok) setUnavailable(true);
  };

  return (
    <>
      <button type="button" className={`btn btn-ghost btn-sm listen-btn${speaking ? " speaking" : ""}`} onClick={toggle} aria-pressed={speaking}>
        {speaking ? <IconStop width={16} height={16} /> : <IconListen width={16} height={16} />}
        {speaking ? "Stop" : label}
      </button>
      {unavailable && (
        <span className="small" role="status"> Read-aloud voice is unavailable on this device — the text stays right here to read.</span>
      )}
    </>
  );
}

export function confidenceWord(c: number): string {
  if (c < 40) return "just guessing";
  if (c < 60) return "unsure";
  if (c < 80) return "fairly sure";
  if (c < 100) return "very sure";
  return "absolutely certain";
}

export function ConfidenceSlider({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="conf-wrap">
      <div className="conf-head">
        <label htmlFor="conf-slider">How sure are you?</label>
        <span className="conf-val" aria-live="polite">
          {value}% · {confidenceWord(value)}
        </span>
      </div>
      <input
        id="conf-slider"
        type="range"
        min={0}
        max={100}
        step={5}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="conf-slider"
        aria-valuetext={`${value} percent sure — ${confidenceWord(value)}`}
      />
      <div className="conf-scale" aria-hidden="true">
        <span>0% no idea</span>
        <span>100% certain</span>
      </div>
    </div>
  );
}

interface OptionRowsProps {
  probe: Probe;
  selected: string | null;
  onSelect: (id: string) => void;
  disabled?: boolean;
  /** when set, rows show right/wrong states */
  revealCorrectId?: string | null;
}

export function OptionRows({ probe, selected, onSelect, disabled, revealCorrectId }: OptionRowsProps) {
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const selIdx = probe.options.findIndex((o) => o.id === selected);

  // Radiogroup keyboard pattern: arrows move + select with roving tabindex.
  const onKeyDown = (e: KeyboardEvent) => {
    if (disabled) return;
    const n = probe.options.length;
    const cur = selIdx >= 0 ? selIdx : 0;
    let next: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (cur + 1) % n;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (cur - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    if (next === null) return;
    e.preventDefault();
    onSelect(probe.options[next]!.id);
    btnRefs.current[next]?.focus();
  };

  return (
    <div className="option-list" role="radiogroup" aria-label="Answer choices" onKeyDown={onKeyDown}>
      {probe.options.map((o, i) => {
        const isSel = selected === o.id;
        const reveal = revealCorrectId != null;
        const isCorrect = revealCorrectId === o.id;
        const isWrongSel = reveal && isSel && !isCorrect;
        return (
          <button
            key={o.id}
            ref={(elm) => { btnRefs.current[i] = elm; }}
            tabIndex={disabled ? -1 : selIdx >= 0 ? (isSel ? 0 : -1) : i === 0 ? 0 : -1}
            type="button"
            role="radio"
            aria-checked={isSel}
            disabled={disabled}
            className={`option-row${isSel ? " selected" : ""}${reveal && isCorrect ? " opt-correct" : ""}${isWrongSel ? " opt-wrong" : ""}`}
            onClick={() => onSelect(o.id)}
          >
            <span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + i)}</span>
            <span className="option-text">{o.label}</span>
            {reveal && isCorrect && <IconCheck width={18} height={18} className="option-mark" />}
            {isWrongSel && <IconX width={18} height={18} className="option-mark" />}
          </button>
        );
      })}
    </div>
  );
}
