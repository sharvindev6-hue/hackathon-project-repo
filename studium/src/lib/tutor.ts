import { QUESTIONS, TOPICS, searchTopics } from "../data/curriculum";
import type { Topic } from "../types";
import { evaluateExpression, extractExpression, solveLinearEquation } from "./mathEval";

export type TutorIntent =
  | "greeting"
  | "define"
  | "explain"
  | "math"
  | "quiz"
  | "summarize"
  | "fallback";

export interface TutorReply {
  text: string;
  intent: TutorIntent;
  quiz?: { question: string; answer: string; topicTitle: string; attempts?: number };
}

// ---------------------------------------------------------------------------
// Small shared helpers
// ---------------------------------------------------------------------------

const SEARCH_STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "what", "who", "when", "where", "why", "how",
  "do", "does", "did", "can", "could", "i", "me", "my", "you", "your", "please", "tell",
  "about", "explain", "define", "meaning", "of", "help", "teach", "learn", "understand",
  "in", "on", "at", "to", "for", "with", "and", "or", "it", "this", "that",
]);

function stemWord(w: string): string {
  if (w.length > 4 && w.endsWith("ies")) return `${w.slice(0, -3)}y`;
  if (w.length > 3 && w.endsWith("ses")) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

function queryContentTokens(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.toLowerCase().match(/[a-z0-9]+/g) ?? []) {
    if (!SEARCH_STOPWORDS.has(raw)) out.push(stemWord(raw));
  }
  return out;
}

function formatNum4(v: number): string {
  if (Object.is(v, -0)) return "0";
  if (!Number.isFinite(v)) return String(v);
  return String(parseFloat(v.toFixed(4)));
}

function splitSentences(text: string): string[] {
  const matches = text.match(/[^.!?]+(?:[.!?]+|$)/g) ?? [];
  return matches.map((s) => s.trim()).filter((s) => s.length > 0);
}

function stripCommandPrefix(text: string): string {
  let out = text.trim().replace(/[?\s]+$/, "");
  const patterns = [
    /^can\s+you\s+(?:please\s+)?/i,
    /^(?:please\s+)?(?:what\s+is|what's)\b[\s:]*/i,
    /^please\b[\s:]*/i,
    /^(?:help\s+me\s+(?:to\s+)?)?(?:calculate|compute|solve|evaluate|find\s+out|find)\b[\s:]*/i,
  ];
  let changed = true;
  while (changed) {
    changed = false;
    for (const re of patterns) {
      const next = out.replace(re, "").trim();
      if (next !== out) {
        out = next;
        changed = true;
      }
    }
  }
  return out.replace(/\s+please$/i, "").trim();
}

const PERCENT_OF = /(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)/i;

function percentOf(text: string): { percent: number; of: number; result: number } | null {
  const m = PERCENT_OF.exec(text);
  if (!m) return null;
  const percent = parseFloat(m[1]);
  const of = parseFloat(m[2]);
  return { percent, of, result: (percent / 100) * of };
}

type EquationSolution = Extract<ReturnType<typeof solveLinearEquation>, { ok: true }>;

function findEquation(text: string): EquationSolution | null {
  // The word-slice search below is quadratic; equations are short, so
  // refuse oversized inputs instead of burning CPU on pasted blobs.
  if (!text || text.length > 5000) return null;
  const clean = stripCommandPrefix(text);
  const direct = solveLinearEquation(clean);
  if (direct.ok) return direct;
  const words = clean.split(/\s+/).filter(Boolean);
  const trimEdge = (s: string) =>
    s.replace(/^[?!,.:;'"]+/, "").replace(/[?!,.;:'"]+$/, "").trim();
  for (let len = words.length; len >= 1; len--) {
    for (let start = 0; start + len <= words.length; start++) {
      const candidate = trimEdge(words.slice(start, start + len).join(" "));
      if (!candidate.includes("=")) continue;
      const res = solveLinearEquation(candidate);
      if (res.ok) return res;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Intent classification
// ---------------------------------------------------------------------------

export function classifyIntent(text: string): TutorIntent {
  const trimmed = text.trim();
  if (trimmed === "") return "fallback";
  const lower = trimmed.toLowerCase();
  const words = lower.match(/[a-z']+/g) ?? [];

  // greeting: <= 3 words containing hi/hey/hello
  if (words.length <= 3 && words.some((w) => w === "hi" || w === "hey" || w === "hello")) {
    return "greeting";
  }

  // summarize — explicit command only. Long prose used to be auto-summarized,
  // which swallowed essay answers that should have been graded as writing.
  if (/\bsummar/.test(lower)) return "summarize";

  // quiz
  if (/\b(quiz me|test me|ask me)\b/.test(lower)) return "quiz";

  // math
  if (percentOf(trimmed) !== null) return "math";
  if (extractExpression(trimmed) !== null) return "math";
  if (findEquation(trimmed) !== null) return "math";
  if (solveLinearEquation(trimmed).ok) return "math";

  // define
  const definitionText = lower.replace(/^(hi|hey|hello)\b[\s,!]*/, "");
  if (
    /^(what\s+(is|does|was|were)\b|define\b|meaning\s+of\b|who\s+(is|was)\b|when\s+did\b)/.test(
      definitionText,
    )
  ) {
    return "define";
  }

  // explain
  if (
    /\b(explain|how|why|teach|learn)\b/.test(lower) ||
    lower.includes("help me understand") ||
    /\bhelp me\b/.test(lower)
  ) {
    return "explain";
  }

  return "fallback";
}

// ---------------------------------------------------------------------------
// Extractive summarization
// ---------------------------------------------------------------------------

const SUMMARY_STOPWORDS = new Set([
  "a", "about", "above", "after", "again", "all", "am", "an", "and", "any", "are", "as", "at",
  "be", "because", "been", "before", "being", "below", "between", "both", "but", "by",
  "can", "could", "did", "do", "does", "doing", "down", "during", "each", "few", "for",
  "from", "further", "had", "has", "have", "having", "he", "her", "here", "hers", "himself",
  "his", "how", "i", "if", "in", "into", "is", "it", "its", "itself", "let", "me", "more",
  "most", "my", "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other", "our",
  "ours", "out", "over", "own", "same", "she", "should", "so", "some", "such", "than",
  "that", "the", "their", "theirs", "them", "themselves", "then", "there", "these", "they",
  "this", "those", "through", "to", "too", "under", "until", "up", "very", "was", "we",
  "were", "what", "when", "where", "which", "while", "who", "whom", "why", "with", "you",
  "your", "yours", "yourself",
]);

export function summarizeText(text: string): string {
  const capped = (text ?? "").slice(0, 10000);
  const sentences = splitSentences(capped);
  if (sentences.length < 3) {
    return "That text is too short to summarize - it needs at least 3 sentences. Paste a longer paragraph and I will pick out the key sentences.";
  }

  const freq = new Map<string, number>();
  for (const raw of capped.toLowerCase().match(/[a-z0-9']+/g) ?? []) {
    if (raw.length < 3 || SUMMARY_STOPWORDS.has(raw)) continue;
    freq.set(raw, (freq.get(raw) ?? 0) + 1);
  }
  const maxFreq = Math.max(1, ...freq.values());

  const scored = sentences.map((sentence, index) => {
    const tokens = (sentence.toLowerCase().match(/[a-z0-9']+/g) ?? []).filter(
      (w) => w.length >= 3 && !SUMMARY_STOPWORDS.has(w),
    );
    const lexical =
      tokens.length === 0
        ? 0
        : tokens.reduce((sum, w) => sum + (freq.get(w) ?? 0) / maxFreq, 0) / tokens.length;
    let bonus = 0.15 * (1 - index / Math.max(1, sentences.length - 1));
    if (index === 0) bonus += 0.2;
    if (index === sentences.length - 1) bonus += 0.1;
    return { index, sentence, score: lexical + bonus };
  });

  const count =
    sentences.length <= 5 ? sentences.length : sentences.length <= 10 ? 4 : 5;
  const chosen = [...scored]
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .sort((a, b) => a.index - b.index);

  return chosen.map((c) => c.sentence).join(" ");
}

// ---------------------------------------------------------------------------
// Answer grading
// ---------------------------------------------------------------------------

const GRADE_STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "of", "to", "in", "on", "for", "and", "or",
  "it", "its", "this", "that", "as", "by", "at", "from", "with",
]);

function normalizeAnswer(s: string): string {
  let out = (s ?? "").toLowerCase().trim();
  out = out.replace(/(-?\d+)\.0+\b/g, "$1");
  out = out.replace(/[^a-z0-9\s-]/g, " ");
  return out.replace(/\s+/g, " ").trim();
}

function parseWholeNumber(norm: string): number | null {
  if (!/^-?\d+(?:\.\d+)?$/.test(norm)) return null;
  const v = parseFloat(norm);
  return Number.isFinite(v) ? v : null;
}

export function gradeAnswer(user: string, expected: string): boolean {
  const userNorm = normalizeAnswer(user);
  // Stored keys often embed their justification ("x because y") — grade
  // against the core claim only, or correct short answers lose points.
  let expectedNorm = normalizeAnswer(expected);
  const becauseAt = expectedNorm.indexOf(" because ");
  if (becauseAt > 0) expectedNorm = expectedNorm.slice(0, becauseAt).trim();
  if (userNorm === "" || expectedNorm === "") return false;

  const userNum = parseWholeNumber(userNorm);
  const expectedNum = parseWholeNumber(expectedNorm);
  if (userNum !== null && expectedNum !== null) {
    return Math.abs(userNum - expectedNum) <= 1e-6;
  }
  // A number hiding inside a longer answer must still be the right number.
  if (expectedNum !== null) {
    const nums = userNorm.match(/-?\d+(?:\.\d+)?/g) ?? [];
    return nums.some((n) => Math.abs(parseFloat(n) - expectedNum) <= 1e-6);
  }

  // Negation flips meaning: "not the powerhouse" must never pass.
  const userWords = new Set(userNorm.split(/\s+/));
  const expWords = new Set(expectedNorm.split(/\s+/));
  const neg = (s: Set<string>) => s.has("not") || s.has("never") || s.has("no");
  if (neg(userWords) && !neg(expWords)) return false;

  if (userNorm === expectedNorm) return true;

  // Stem both sides so "cells" matches "cell" (was: 21% of own keys failed).
  const stemSet = (s: string) =>
    new Set(s.split(/\s+/).filter((t) => t !== "" && !GRADE_STOPWORDS.has(t)).map(stemWord));
  const expectedTokens = stemSet(expectedNorm);
  if (expectedTokens.size === 0) return false;
  const userTokenSet = stemSet(userNorm);
  let matched = 0;
  for (const tok of expectedTokens) {
    if (userTokenSet.has(tok)) matched++;
  }
  return matched / expectedTokens.size >= 0.6;
}

/** Rubric-lite feedback for a pasted paragraph/essay against a topic: checks
 *  structure signals and says plainly that a teacher judges quality. */
export function gradeWritten(text: string, topicTitle: string, keywords: string[]): string {
  const lower = text.toLowerCase();
  const sentences = splitSentences(text).length;
  const hit = keywords.filter((k) => lower.includes(k.toLowerCase()));
  const hasEvidence = /because|for example|for instance|since|therefore|evidence|quote/i.test(text);
  const hasThesis = /i (believe|argue|think)|this (essay|paragraph) (argues|shows|explains)|in (my|this) (opinion|view)/i.test(text);
  const lines = [
    `Writing check for "${topicTitle}" (structure signals only - a teacher would judge quality):`,
    `- Sentences: ${sentences} ${sentences >= 4 ? "OK" : "- aim for 4+ connected sentences"}`,
    `- Key ideas mentioned: ${hit.length}/${keywords.length}${hit.length ? " (" + hit.join(", ") + ")" : ""}`,
    `- Evidence/reasoning words (because, for example...): ${hasEvidence ? "OK" : "missing - add a reason or example"}`,
    `- Clear thesis/opening claim: ${hasThesis ? "OK" : "not spotted - open by stating your point"}`,
  ];
  if (hit.length < Math.ceil(keywords.length / 2)) lines.push("Next step: work in the missing key ideas above, then resend.");
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Offline Socratic tutor
// ---------------------------------------------------------------------------

function missText(input: string): string {
  const hits = searchTopics(input);
  const suggestions = (hits.length > 0 ? hits : TOPICS)
    .slice(0, 5)
    .map((t) => t.title);
  return [
    "I don't have that offline yet, so I can't answer that reliably - I don't want to invent facts.",
    `Topics I do know include: ${suggestions.join(", ")}.`,
    "Try searching for one of those topic names, for example 'explain photosynthesis' or 'what is a fraction?'.",
  ].join("\n");
}

function isStrongMatch(topic: Topic, input: string): boolean {
  const queryTokens = queryContentTokens(input);
  if (queryTokens.length === 0) return false;
  const querySet = new Set(queryTokens);
  const titleTokens = new Set(
    (topic.title.toLowerCase().match(/[a-z0-9]+/g) ?? []).map(stemWord),
  );
  const titleHit = [...titleTokens].some((t) => querySet.has(t));

  const topicTokens = new Set<string>();
  for (const source of [topic.title, topic.blurb, ...topic.aliases, ...topic.keywords]) {
    for (const raw of source.toLowerCase().match(/[a-z0-9]+/g) ?? []) {
      topicTokens.add(stemWord(raw));
    }
  }
  const matched = queryTokens.filter((t) => topicTokens.has(t)).length;
  const ratio = matched / queryTokens.length;
  return titleHit || ratio >= 0.5;
}

function firstSentence(text: string): string {
  const parts = splitSentences(text);
  return parts.length > 0 ? parts[0] : text;
}

export function replyOffline(
  input: string,
  ctx: {
    eli5: boolean;
    dueCards: { front: string; back: string }[];
    pendingQuiz?: { question: string; answer: string; topicTitle: string; attempts?: number } | null;
    quizCount?: number;
  },
): TutorReply {
  const trimmed = (input ?? "").trim();

  // Grade a pending quiz answer, unless the student issued a new command.
  if (ctx.pendingQuiz && trimmed !== "") {
    const intent = classifyIntent(trimmed);
    if (intent === "fallback") {
      const pending = ctx.pendingQuiz;
      if (gradeAnswer(trimmed, pending.answer)) {
        return {
          text: `Correct - well done on ${pending.topicTitle}! The answer is: ${pending.answer}. Say 'quiz me' when you want another question.`,
          intent: "quiz",
        };
      }
      const topic = TOPICS.find((t) => t.title === pending.topicTitle);
      const related =
        QUESTIONS.find((q) => q.prompt === pending.question && q.topicId === topic?.id) ??
        QUESTIONS.find((q) => q.prompt === pending.question);
      const why = related?.explanation ?? (topic ? firstSentence(topic.example) : "");
      const attempts = (pending.attempts ?? 0) + 1;
      if (attempts < 2) {
        return {
          text: `Not quite - good try, no answer yet. Hint: ${why || "think about what the question is asking, then try again."} Type another answer.`,
          intent: "quiz",
          quiz: { ...pending, attempts },
        };
      }
      return {
        text: `Not quite - the correct answer is: ${pending.answer}.${why ? ` Why: ${why}` : ""} Say 'quiz me' for a new question.`,
        intent: "quiz",
      };
    }
  }

  if (trimmed === "") {
    return {
      text: "Type a question and I will help - for example 'explain photosynthesis', 'what is 12 * (3 + 4)?', or 'quiz me'.",
      intent: "fallback",
      quiz: ctx.pendingQuiz ?? undefined,
    };
  }

  const intent = classifyIntent(trimmed);

  switch (intent) {
    case "greeting":
      return {
        text: [
          "Hi! I can help you learn, all offline. Try one of these:",
          "- Explain a topic: 'explain photosynthesis'",
          "- Define something: 'what is a fraction?'",
          "- Maths: 'what is 12 * (3 + 4)?' or 'solve 3x + 5 = 20'",
          "- Practise: 'quiz me'",
          "- Summarize a paragraph with at least three sentences: 'summarize: ...'",
        ].join("\n"),
        intent,
      };

    case "math": {
      const pct = percentOf(trimmed);
      if (pct) {
        return {
          text: `Let's work it out step by step:\nStep 1: ${formatNum4(pct.percent)}% of ${formatNum4(pct.of)} means ${formatNum4(pct.percent)}/100 × ${formatNum4(pct.of)} (percent means "out of 100").\nStep 2: ${formatNum4(pct.percent)} ÷ 100 = ${formatNum4(pct.percent / 100)}\nStep 3 (yours): ${formatNum4(pct.percent / 100)} × ${formatNum4(pct.of)} = ? Type the number.`,
          intent,
          quiz: { question: `What is ${formatNum4(pct.percent)}% of ${formatNum4(pct.of)}?`, answer: String(pct.result), topicTitle: "Percent of a number" },
        };
      }
      const equation = findEquation(trimmed);
      if (equation) {
        const stepsText = equation.steps
          .map((s, i) => `Step ${i + 1}: ${s}`)
          .join("\n");
        return {
          text: `Let's solve it step by step:\n${stepsText}\nCheck by substituting back - what is ${equation.variable}? Type it like '${equation.variable} = <your answer>'.`,
          intent,
          quiz: { question: `Solve for ${equation.variable}`, answer: String(equation.solution), topicTitle: "Solving equations" },
        };
      }
      const expr = extractExpression(trimmed);
      if (expr) {
        const ev = evaluateExpression(expr);
        if (ev.ok) {
          const shownSteps = ev.steps.length > 0 ? ev.steps : [`Calculate ${ev.normalized}`];
          const lastQ = shownSteps[shownSteps.length - 1].split(" = ")[0];
          const stepsText = shownSteps.map((s, i) =>
            i === shownSteps.length - 1 ? `Step ${i + 1}: ${lastQ} = ?` : `Step ${i + 1}: ${s}`,
          ).join("\n");
          return {
            text: `Let's work it out step by step:\n${stepsText}\nType the final number and I'll check it.`,
            intent,
            quiz: { question: expr, answer: String(ev.value), topicTitle: "Calculator" },
          };
        }
        return {
          text: `I found "${expr}" but could not calculate it: ${ev.error}. Try a simpler expression, for example 'what is 12 * (3 + 4)?'.`,
          intent,
        };
      }
      return {
        text: "I could not read that as maths. Try 'what is 12 * (3 + 4)?' or 'solve 3x + 5 = 20'.",
        intent,
      };
    }

    case "define": {
      const hits = searchTopics(trimmed);
      if (hits.length === 0) return { text: missText(trimmed), intent };
      const topic = hits[0];
      return {
        text: `${topic.title}\n\n${ctx.eli5 ? topic.eli5 : topic.definition}\n\nExample: ${topic.example}\n\nSay 'explain ${topic.title.toLowerCase()}' for the steps, or 'quiz me' to practise.`,
        intent,
      };
    }

    case "explain": {
      const hits = searchTopics(trimmed);
      if (hits.length === 0) return { text: missText(trimmed), intent };
      const topic = hits[0];
      const stepsText = topic.steps
        .map((s, i) => `Step ${i + 1}: ${s}`)
        .join("\n");
      return {
        text: `${topic.title}\n\n${ctx.eli5 ? topic.eli5 : topic.definition}\n\nSteps:\n${stepsText}\n\nExample: ${topic.example}\n\nYour turn: ${topic.practice.q}\nType your answer and I'll check it.`,
        intent,
        quiz: {
          question: topic.practice.q,
          answer: topic.practice.a,
          topicTitle: topic.title,
        },
      };
    }

    case "quiz": {
      if (ctx.dueCards && ctx.dueCards.length > 0) {
        const card = ctx.dueCards[0];
        return {
          text: `Let's review one of your due cards:\n${card.front}\nType your answer and I'll check it.`,
          intent,
          quiz: { question: card.front, answer: card.back, topicTitle: "Due review card" },
        };
      }
      const startIdx = (((ctx.quizCount ?? 0) * 7 + 13) % TOPICS.length + TOPICS.length) % TOPICS.length;
      const topic = TOPICS[startIdx];
      return {
        text: `Quiz time - ${topic.title}:\n${topic.practice.q}\nType your answer and I'll check it.`,
        intent,
        quiz: {
          question: topic.practice.q,
          answer: topic.practice.a,
          topicTitle: topic.title,
        },
      };
    }

    case "summarize": {
      const cleaned = trimmed
        .replace(/^\s*(please\s+)?summar(?:ize|ise|y)\b[\s:]*/i, "")
        .trim();
      return { text: summarizeText(cleaned === "" ? trimmed : cleaned), intent };
    }

    case "fallback":
    default: {
      if (trimmed.length > 280) {
        const whits = searchTopics(trimmed);
        const wtopic = whits[0];
        if (wtopic) {
          const kws = [...new Set([...queryContentTokens(wtopic.title), ...queryContentTokens(wtopic.definition)])].slice(0, 6);
          return { text: gradeWritten(trimmed, wtopic.title, kws), intent };
        }
      }
      const hits = searchTopics(trimmed);
      if (hits.length > 0 && isStrongMatch(hits[0], trimmed)) {
        const topic = hits[0];
        return {
          text: `${topic.title}\n\n${ctx.eli5 ? topic.eli5 : topic.definition}\n\nExample: ${topic.example}\n\nSay 'explain ${topic.title.toLowerCase()}' for the full steps and a practice question.`,
          intent,
        };
      }
      const suggestions = (hits.length > 0 ? hits : TOPICS)
        .slice(0, 5)
        .map((t) => t.title)
        .join(", ");
      return {
        text: [
          "I can help with that if it is in my offline notes - try searching a topic name.",
          "Things I can do:",
          "- 'explain photosynthesis' for steps and a worked example",
          "- 'what is a fraction?' for a definition",
          "- 'what is 12 * (3 + 4)?' or 'solve 3x + 5 = 20' for maths",
          "- 'quiz me' for a practice question",
          "- 'summarize: ...' with a paragraph of at least three sentences",
          `Topics I know include: ${suggestions}. Try one of those names.`,
        ].join("\n"),
        intent,
      };
    }
  }
}
