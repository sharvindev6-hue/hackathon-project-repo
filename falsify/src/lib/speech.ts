/** Tiny wrapper around the browser's built-in text-to-speech (free, offline voices on most systems). */

export function speechAvailable(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speak(text: string, rate: number, onEnd?: () => void): boolean {
  if (!speechAvailable()) return false;
  window.speechSynthesis.cancel();
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return false;
  const utter = new SpeechSynthesisUtterance(clean);
  utter.rate = Math.min(1.3, Math.max(0.7, rate));
  utter.onend = () => onEnd?.();
  utter.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utter);
  return true;
}

export function stopSpeaking(): void {
  if (speechAvailable()) window.speechSynthesis.cancel();
}
