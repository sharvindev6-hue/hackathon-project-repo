import { useEffect, useMemo, useRef, useState } from "react";
import { useStudium, uid } from "../store";
import { replyOffline, type TutorReply } from "../lib/tutor";
import { searchTopics } from "../data/curriculum";
import { todayDateOnly } from "../lib/dates";
import { isDueCard } from "../lib/sm2";
import { isSafeApiBaseUrl } from "../lib/urlSecurity";
import type { TutorMessage } from "../types";
import { IconSend } from "../components/icons";

const SUGGESTIONS: { label: string; send?: string; fill?: string }[] = [
  { label: "Explain photosynthesis simply", send: "Explain photosynthesis simply" },
  { label: "Why is the sky blue?", send: "Explain why the sky is blue" },
  { label: "Solve 3x + 5 = 20 step by step", send: "Solve 3x + 5 = 20 step by step" },
  { label: "What is 15% of 240?", send: "What is 15% of 240?" },
  { label: "Quiz me", send: "Quiz me" },
  {
    label: "Summarize a paragraph…",
    fill: "Summarize this: The water cycle is the continuous movement of water through evaporation, condensation, and precipitation. The sun heats rivers and lakes, turning water into vapour. This vapour rises, cools, and condenses into clouds. When droplets grow heavy, water falls back as rain or snow, collecting in oceans, soil, and groundwater, and the cycle begins again.",
  },
];

const SYSTEM_PROMPT = `You are Studium, a Socratic tutor for school students (grades 6-12).
Rules: Never give the final answer on the first turn when a student is working on homework — guide with questions and one hint at a time. Use the worked-example -> faded-example -> solo-problem pattern. Name misconceptions kindly. Explain why, not just what. Praise specific reasoning steps, never empty "great job!". End explanations with ONE practice question. If a local topic context is provided, ground your answer in it; if unsure, say so — never invent facts. Plain text with simple line breaks only, no markdown tables, keep replies under ~200 words. Respond in the student's language level; if ELI5 mode is on, use short sentences and everyday analogies.`;

async function callByok(
  baseUrl: string, model: string, apiKey: string,
  history: TutorMessage[], userText: string, eli5: boolean,
): Promise<string> {
  // Never send the API key to a plaintext-HTTP or credentialed URL — the
  // caller catches this and falls back to the built-in tutor.
  if (!isSafeApiBaseUrl(baseUrl)) throw new Error("Unsafe AI provider URL");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const hit = searchTopics(userText)[0];
    const context = hit
      ? `Local topic context (${hit.title}): ${hit.definition} Steps: ${hit.steps.join(" | ")}`
      : "No local topic context found.";
    const res = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model, temperature: 0.4,
        messages: [
          { role: "system", content: `${SYSTEM_PROMPT}\n${context}\nELI5 mode: ${eli5 ? "ON — simple words, short sentences, everyday analogies." : "off"}` },
          ...history.slice(-8).map((m) => ({ role: m.role, content: m.content })),
          { role: "user", content: userText },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Provider returned ${res.status}`);
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("Empty reply from provider");
    return text;
  } finally {
    clearTimeout(timer);
  }
}

export function Tutor({ seedPrompt, seedNonce }: { seedPrompt?: string; seedNonce?: number } = {}) {
  const messages = useStudium((s) => s.tutorMessages);
  const setTutorMessages = useStudium((s) => s.setTutorMessages);
  const profile = useStudium((s) => s.profile);
  const updateProfile = useStudium((s) => s.updateProfile);
  const cards = useStudium((s) => s.cards);
  const ai = useStudium((s) => s.ai);
  const pendingQuiz = useStudium((s) => s.tutorPendingQuiz);
  const setTutorPendingQuiz = useStudium((s) => s.setTutorPendingQuiz);

  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const sendingRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const dueCards = useMemo(() => {
    const today = todayDateOnly();
    return cards.filter((c) => isDueCard(c, today)).map((c) => ({ front: c.front, back: c.back }));
  }, [cards]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  const send = async (raw: string) => {
    // Bound message size (matches summarizeText's own cap): a pasted
    // blob must not become unbounded state / parser work.
    const text = raw.trim().slice(0, 10000);
    if (!text || sendingRef.current) return;
    sendingRef.current = true;
    const state = useStudium.getState();
    const isNewCommand = /^(quiz me|test me|explain|what is|define|summarize|solve|calculate|how does|why\b)/i.test(text);
    const activePending = isNewCommand ? null : state.tutorPendingQuiz;
    if (isNewCommand && state.tutorPendingQuiz) state.setTutorPendingQuiz(null);

    const userMsg: TutorMessage = { id: uid(), role: "user", content: text, createdAt: new Date().toISOString() };
    setTutorMessages([...state.tutorMessages, userMsg]);
    setDraft("");
    if (inputRef.current) inputRef.current.style.height = "auto";
    setTyping(true);

    try {
      let content: string;
      let intent: string | undefined;
      let source: "offline" | "byok" = "offline";
      const offlineReply = (): TutorReply =>
        replyOffline(text, { eli5: state.profile.eli5, dueCards, pendingQuiz: activePending, quizCount: state.tutorMessages.length });

      if (state.ai.mode === "byok" && state.ai.apiKey && !activePending) {
        try {
          content = await callByok(state.ai.baseUrl, state.ai.model, state.ai.apiKey, state.tutorMessages, text, state.profile.eli5);
          source = "byok";
          intent = "byok";
          state.setTutorPendingQuiz(null);
        } catch {
          const reply = offlineReply();
          content = reply.text; intent = reply.intent;
          state.setTutorPendingQuiz(reply.quiz ?? null);
        }
      } else {
        const reply = offlineReply();
        content = reply.text; intent = reply.intent;
        state.setTutorPendingQuiz(reply.quiz ?? null);
      }

      await new Promise((r) => setTimeout(r, 350));
      // Append from the freshest store state so nothing sent/cleared meanwhile is lost.
      const fresh = useStudium.getState();
      fresh.setTutorMessages([...fresh.tutorMessages, {
        id: uid(), role: "assistant", content, intent, source, createdAt: new Date().toISOString(),
      }]);
    } catch {
      const fresh = useStudium.getState();
      fresh.setTutorMessages([...fresh.tutorMessages, {
        id: uid(), role: "assistant",
        content: "Something hiccuped on my side — your message is saved above. Please try asking again.",
        intent: "fallback", source: "offline", createdAt: new Date().toISOString(),
      }]);
    } finally {
      sendingRef.current = false;
      setTyping(false);
      inputRef.current?.focus();
    }
  };

  // Planner "Learn" blocks land here with a topic prompt.
  const lastSeedRef = useRef(0);
  useEffect(() => {
    if (seedPrompt && seedNonce && seedNonce !== lastSeedRef.current) {
      lastSeedRef.current = seedNonce;
      void send(seedPrompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedNonce]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void send(draft);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send(draft);
    }
  };

  const autoresize = () => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  };

  return (
    <div className="chat-col">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", justifyContent: "space-between", paddingBottom: 8 }}>
        <p className="small">
          {ai.mode === "byok" && ai.apiKey
            ? <>Connected to your AI provider (<span className="mono">{ai.model}</span>). If it fails, Studium falls back to the built-in tutor.</>
            : <>Built-in tutor — no key needed, never invents facts it doesn't know.</>}
        </p>
        <span className="toggle-row" style={{ minHeight: 36 }}>
          <span className="small" style={{ fontWeight: 600 }}>Explain simply (ELI5)</span>
          <button
            className="toggle" role="switch" aria-checked={profile.eli5}
            aria-label="Toggle simple explanations"
            onClick={() => updateProfile({ eli5: !profile.eli5 })}
          />
        </span>
      </div>

      <div className="chat-scroll" ref={scrollRef} aria-live="polite">
        {messages.length === 0 && (
          <div className="msg-ai-wrap">
            <div className="msg-ai-avatar">S</div>
            <div>
              <p className="msg-ai">
                Hi{profile.name ? ` ${profile.name.split(/\s+/)[0]}` : ""} — I'm Studium, your tutor. I won't just hand you answers;
                we'll work through the idea until you can prove you've got it.
                {"\n\n"}Try one of these, or ask anything:
              </p>
            </div>
          </div>
        )}
        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="msg-row user">
              <div className="msg-bubble-user">{m.content}</div>
            </div>
          ) : (
            <div key={m.id} className="msg-ai-wrap">
              <div className="msg-ai-avatar">S</div>
              <div style={{ minWidth: 0 }}>
                <p className="msg-ai">{m.content}</p>
                <p className="msg-meta">{m.source === "byok" ? `your AI · ${ai.model}` : "built-in tutor"}{m.intent ? ` · ${m.intent}` : ""}</p>
              </div>
            </div>
          ),
        )}
        {typing && (
          <div className="msg-ai-wrap" role="status" aria-label="Tutor is thinking">
            <div className="msg-ai-avatar">S</div>
            <span className="typing"><span /><span /><span /></span>
          </div>
        )}
      </div>

      <div className="chat-dock">
        <div className="chip-row" style={{ marginBottom: 10 }}>
          {SUGGESTIONS.map((s) => (
            <button
              key={s.label} className="chip" disabled={typing}
              onClick={() => (s.send ? void send(s.send) : (setDraft(s.fill ?? ""), requestAnimationFrame(autoresize), inputRef.current?.focus()))}
            >
              {s.label}
            </button>
          ))}
          {messages.length > 0 && (
            <button className="chip" disabled={typing} onClick={() => { setTutorMessages([]); setTutorPendingQuiz(null); }}>Clear conversation</button>
          )}
        </div>
        <form className="chat-input-row" onSubmit={onSubmit}>
          <textarea
            ref={inputRef}
            value={draft}
            onChange={(e) => { setDraft(e.target.value); autoresize(); }}
            onKeyDown={onKeyDown}
            placeholder={pendingQuiz ? "Type your answer…" : "Ask me to explain something, solve a problem, or say “quiz me”…"}
            rows={1}
            aria-label="Message your tutor"
          />
          <button type="submit" className="send-btn" disabled={!draft.trim() || typing} aria-label="Send message">
            <IconSend />
          </button>
        </form>
        <p className="small" style={{ textAlign: "center", marginTop: 8 }}>
          <span className="mono">Enter</span> to send · Shift+Enter for a new line
        </p>
      </div>
    </div>
  );
}
