/**
 * Safe arithmetic evaluator: tokenizer + recursive-descent parser.
 * No eval / Function anywhere. Rejects anything outside the allowed grammar.
 */

const MAX_INPUT_CHARS = 120;
const MAX_TOKENS = 64;
const MAX_DEPTH = 24;

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
  tau: Math.PI * 2,
};
const FUNCTION_NAMES = new Set(["sqrt", "abs", "round"]);

type Token =
  | { kind: "num"; value: number; text: string }
  | { kind: "op"; value: string; text: string }
  | { kind: "ident"; value: string; text: string }
  | { kind: "lparen"; text: "(" }
  | { kind: "rparen"; text: ")" };

export type EvalResult =
  | { ok: true; value: number; normalized: string; steps: string[] }
  | { ok: false; error: string };

function formatNum(v: number): string {
  if (Object.is(v, -0)) return "0";
  if (!Number.isFinite(v)) return String(v);
  if (Number.isInteger(v)) return String(v);
  // Tiny magnitudes must not round to a false "0" (0.0000004 + 0.0000003).
  if (Math.abs(v) < 0.0001) return String(v);
  return String(parseFloat(v.toFixed(6)));
}

function normalizeSymbols(input: string): string {
  return input
    .replace(/[×]/g, "*")
    .replace(/[÷]/g, "/")
    .replace(/[−–—]/g, "-")
    .replace(/π/g, " pi ");
}

function tokenize(rawInput: string): Token[] {
  const input = normalizeSymbols(rawInput);
  const tokens: Token[] = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      let dots = 0;
      while (j < input.length && /[0-9.]/.test(input[j])) {
        if (input[j] === ".") dots++;
        j++;
      }
      const text = input.slice(i, j);
      if (dots > 1 || text === ".") throw new Error(`Invalid number "${text}"`);
      const value = parseFloat(text);
      if (!Number.isFinite(value)) throw new Error(`Invalid number "${text}"`);
      tokens.push({ kind: "num", value, text: formatNum(value) });
      i = j;
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let j = i;
      while (j < input.length && /[a-zA-Z]/.test(input[j])) j++;
      const word = input.slice(i, j).toLowerCase();
      if (!(word in CONSTANTS) && !FUNCTION_NAMES.has(word)) {
        throw new Error(`Unknown name "${word}"`);
      }
      tokens.push({ kind: "ident", value: word, text: word });
      i = j;
      continue;
    }
    if (ch === "*" && input[i + 1] === "*") {
      tokens.push({ kind: "op", value: "^", text: "**" });
      i += 2;
      continue;
    }
    if ("+-*/%^".includes(ch)) {
      tokens.push({ kind: "op", value: ch, text: ch });
      i++;
      continue;
    }
    if (ch === "(") {
      tokens.push({ kind: "lparen", text: "(" });
      i++;
      continue;
    }
    if (ch === ")") {
      tokens.push({ kind: "rparen", text: ")" });
      i++;
      continue;
    }
    throw new Error(`Unexpected character "${ch}"`);
  }
  return tokens;
}

function buildNormalized(tokens: Token[]): string {
  let out = "";
  let prevText = "";
  for (const tok of tokens) {
    const text = tok.text;
    if (out === "") out = text;
    else if (text === "(" || text === ")" || prevText === "(") out += text;
    else out += ` ${text}`;
    prevText = text;
  }
  return out;
}

class Parser {
  private pos = 0;
  private depth = 0;
  readonly steps: string[] = [];
  private readonly tokens: Token[];

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private next(): Token | undefined {
    return this.tokens[this.pos++];
  }

  private enter(): void {
    this.depth++;
    if (this.depth > MAX_DEPTH) {
      throw new Error("Expression is nested too deeply");
    }
  }

  private exit(): void {
    this.depth--;
  }

  atEnd(): boolean {
    return this.pos >= this.tokens.length;
  }

  unexpected(): string {
    const tok = this.peek();
    return tok ? `Unexpected token "${tok.text}"` : "Unexpected end of expression";
  }

  parseExpression(): number {
    return this.parseAddSub();
  }

  private parseAddSub(): number {
    let left = this.parseMulDivMod();
    for (;;) {
      const tok = this.peek();
      if (!tok || tok.kind !== "op" || (tok.value !== "+" && tok.value !== "-")) break;
      this.next();
      const right = this.parseMulDivMod();
      const result = tok.value === "+" ? left + right : left - right;
      if (!Number.isFinite(result)) throw new Error("Result is not finite");
      this.steps.push(`${formatNum(left)} ${tok.value} ${formatNum(right)} = ${formatNum(result)}`);
      left = result;
    }
    return left;
  }

  private parseMulDivMod(): number {
    let left = this.parsePower();
    for (;;) {
      const tok = this.peek();
      if (tok && tok.kind === "op" && (tok.value === "*" || tok.value === "/" || tok.value === "%")) {
        this.next();
        const right = this.parsePower();
        let result: number;
        if (tok.value === "*") {
          result = left * right;
        } else if (tok.value === "/") {
          if (right === 0) throw new Error("Division by zero");
          result = left / right;
        } else {
          if (right === 0) throw new Error("Division by zero: cannot take modulo by zero");
          result = ((left % right) + right) % right; // Python-style modulo (sign of divisor), matches ICS/Python teaching
        }
        if (!Number.isFinite(result)) throw new Error("Result is not finite");
        this.steps.push(`${formatNum(left)} ${tok.value} ${formatNum(right)} = ${formatNum(result)}`);
        left = result;
        continue;
      }
      // Implicit multiplication before "(" or a constant/function: 2(3+4), 2pi, 3sqrt(4)
      if (tok && (tok.kind === "lparen" || tok.kind === "ident")) {
        const right = this.parsePower();
        const result = left * right;
        if (!Number.isFinite(result)) throw new Error("Result is not finite");
        this.steps.push(`${formatNum(left)} * ${formatNum(right)} = ${formatNum(result)}`);
        left = result;
        continue;
      }
      break;
    }
    return left;
  }

  private parsePower(): number {
    const tok = this.peek();
    if (tok && tok.kind === "op" && (tok.value === "-" || tok.value === "+")) {
      this.next();
      this.enter();
      const operand = this.parsePower();
      this.exit();
      return tok.value === "-" ? -operand : operand;
    }
    const base = this.parsePrimary();
    const caret = this.peek();
    if (caret && caret.kind === "op" && caret.value === "^") {
      this.next();
      this.enter();
      const exponent = this.parsePower();
      this.exit();
      if (base === 0 && exponent < 0) throw new Error("Division by zero");
      const result = Math.pow(base, exponent);
      if (!Number.isFinite(result)) throw new Error("Result is not finite");
      this.steps.push(`${formatNum(base)} ^ ${formatNum(exponent)} = ${formatNum(result)}`);
      return result;
    }
    return base;
  }

  private parsePrimary(): number {
    const tok = this.next();
    if (!tok) throw new Error("Unexpected end of expression");
    if (tok.kind === "num") return tok.value;
    if (tok.kind === "ident") {
      if (tok.value in CONSTANTS) return CONSTANTS[tok.value];
      // function call, exactly one argument
      const open = this.next();
      if (!open || open.kind !== "lparen") {
        throw new Error(`Function ${tok.value} needs parentheses`);
      }
      this.enter();
      const arg = this.parseAddSub();
      this.exit();
      const close = this.next();
      if (!close || close.kind !== "rparen") {
        throw new Error(`Missing closing bracket after ${tok.value}(...)`);
      }
      let result: number;
      if (tok.value === "sqrt") {
        if (arg < 0) throw new Error("sqrt of a negative number is not a real number");
        result = Math.sqrt(arg);
      } else if (tok.value === "abs") {
        result = Math.abs(arg);
      } else {
        result = Math.round(arg);
      }
      if (!Number.isFinite(result)) throw new Error("Result is not finite");
      this.steps.push(`${tok.value}(${formatNum(arg)}) = ${formatNum(result)}`);
      return result;
    }
    if (tok.kind === "lparen") {
      this.enter();
      const value = this.parseAddSub();
      this.exit();
      const close = this.next();
      if (!close || close.kind !== "rparen") throw new Error("Missing closing bracket");
      return value;
    }
    throw new Error(`Unexpected token "${tok.text}"`);
  }
}

export function evaluateExpression(input: string): EvalResult {
  try {
    if (!input || input.trim() === "") {
      return { ok: false, error: "Enter an expression, for example 12 * (3 + 4)" };
    }
    if (input.length > MAX_INPUT_CHARS) {
      return { ok: false, error: "Expression is too long" };
    }
    if (/["'`;=,]/.test(input)) {
      return {
        ok: false,
        error: "Quotes, semicolons, '=' and commas are not allowed in an expression",
      };
    }
    const tokens = tokenize(input);
    if (tokens.length === 0) {
      return { ok: false, error: "Enter an expression, for example 12 * (3 + 4)" };
    }
    if (tokens.length > MAX_TOKENS) {
      return { ok: false, error: "Expression has too many tokens" };
    }
    const parser = new Parser(tokens);
    const value = parser.parseExpression();
    if (!parser.atEnd()) {
      return { ok: false, error: parser.unexpected() };
    }
    if (!Number.isFinite(value)) {
      return { ok: false, error: "Result is not finite" };
    }
    return {
      ok: true,
      value: Object.is(value, -0) ? 0 : value,
      normalized: buildNormalized(tokens),
      steps: parser.steps,
    };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

function stripLeadingPhrases(text: string): string {
  let out = text.trim();
  const patterns = [
    /^can\s+you\s+(?:please\s+)?/i,
    /^(?:please\s+)?(?:what\s+is|what's)\b[\s:]*/i,
    /^please\b[\s:]*/i,
    /^(?:help\s+me\s+)?(?:calculate|compute|solve|evaluate|find\s+out|find)\b[\s:]*/i,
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
  return out.replace(/[?\s]+$/, "").trim();
}

function hasOperatorOrFn(s: string): boolean {
  return /[+\-*/%^×÷−(]/.test(s) || /\b(sqrt|abs|round|pi|tau)\b/i.test(s);
}

/**
 * Best-effort extraction of a maths expression from prose, e.g.
 * "What is 12 * (3 + 4)?" -> "12 * (3 + 4)". Returns null if nothing parses.
 */
export function extractExpression(text: string): string | null {
  if (!text || text.trim() === "") return null;
  // Math questions are short; refusing huge inputs keeps the substring
  // searches below from becoming a CPU-exhaustion path on pasted blobs.
  if (text.length > 600) return null; // maths questions are short; pasted notes are not questions
  let clean = stripLeadingPhrases(text);
  if (clean === "") return null;
  // Natural-language percentages: "15% of 240" -> "((15 / 100) * 240)"
  clean = clean.replace(
    /(\d+(?:\.\d+)?)\s*(?:%|percent)\s+of\s+(\d+(?:\.\d+)?)/gi,
    "(($1 / 100) * $2)",
  );
  const whole = evaluateExpression(clean);
  // A bare number ("5") is an answer, not a maths question — require an operator/function.
  if (whole.ok && hasOperatorOrFn(clean)) return clean;
  // Equations are handled by solveLinearEquation, not here.
  if (clean.includes("=")) return null;

  const trimEdge = (s: string) =>
    s.replace(/^[?!,.:;'"]+/, "").replace(/[?!,.;:'"]+$/, "").trim();

  const words = clean.split(/\s+/).filter(Boolean);
  let tries = 0;
  for (let len = words.length; len >= 1; len--) {
    for (let start = 0; start + len <= words.length; start++) {
      if (++tries > 300) return null; // hard budget: extraction must never freeze the tab
      const candidate = trimEdge(words.slice(start, start + len).join(" "));
      if (candidate.length > MAX_INPUT_CHARS) continue;
      if (!candidate.includes("=") && /\d/.test(candidate) && hasOperatorOrFn(candidate)) {
        if (evaluateExpression(candidate).ok) return candidate;
      }
    }
  }

  if (clean.length <= 300) {
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      const isStartChar = /[0-9(-]/.test(ch) || /[a-zA-Zπ]/.test(ch);
      if (!isStartChar) continue;
      if (i > 0 && /[A-Za-z0-9]/.test(clean[i - 1]) && /[0-9]/.test(ch)) continue;
      if (/[a-zA-Z]/.test(ch) && i > 0 && /[A-Za-z]/.test(clean[i - 1])) continue;
      for (let end = clean.length; end > i; end--) {
        if (++tries > 300) return null;
        const sub = clean.slice(i, end).trim();
        if (sub.length > MAX_INPUT_CHARS) continue;
        if (!/\d/.test(sub) || sub.includes("=") || !hasOperatorOrFn(sub)) continue;
        // Reject candidates cut mid-token (e.g. "9^9" out of "9^9^9").
        const before = i > 0 ? clean[i - 1] : "";
        const after = clean[i + sub.length] ?? "";
        if (/[0-9A-Za-z^.]/.test(before) || /[0-9A-Za-z^.]/.test(after)) continue;
        if (evaluateExpression(sub).ok) return sub;
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Linear equations: ax + b = c and friends (one variable, no brackets/powers)
// ---------------------------------------------------------------------------

interface LinearSide {
  coef: number;
  constant: number;
  variable: string | null;
}

function parseLinearSide(sRaw: string): LinearSide | null {
  const s = sRaw.replace(/\s+/g, "");
  if (s === "") return null;
  let i = 0;
  let sign = 1;
  if (s[i] === "+") i++;
  else if (s[i] === "-") {
    sign = -1;
    i++;
  }
  if (i >= s.length) return null;

  let coef = 0;
  let constant = 0;
  let variable: string | null = null;

  const readNumber = (from: number): { value: number; next: number } | null => {
    const m = /^(\d+(?:\.\d*)?|\.\d+)/.exec(s.slice(from));
    if (!m) return null;
    return { value: parseFloat(m[1]), next: from + m[0].length };
  };

  while (i < s.length) {
    const num = readNumber(i);
    let j = num ? num.next : i;
    let varChar: string | null = null;
    let varCoef = num ? num.value : 1;

    if (j < s.length && /[a-zA-Z]/.test(s[j])) {
      varChar = s[j];
      j++;
    } else if (num && s[j] === "*" && j + 1 < s.length && /[a-zA-Z]/.test(s[j + 1])) {
      varChar = s[j + 1];
      j += 2;
    }

    if (varChar !== null) {
      if (varChar.toLowerCase() === "e") return null;
      // optional "*number" after the variable, e.g. x*3
      if (s[j] === "*") {
        const after = readNumber(j + 1);
        if (!after) return null;
        varCoef *= after.value;
        j = after.next;
      }
      if (variable !== null && variable !== varChar) return null;
      variable = varChar;
      coef += sign * varCoef;
    } else if (num) {
      constant += sign * num.value;
    } else {
      return null;
    }

    i = j;
    if (i >= s.length) break;
    if (s[i] === "+") {
      sign = 1;
      i++;
    } else if (s[i] === "-") {
      sign = -1;
      i++;
    } else {
      return null;
    }
    if (i >= s.length) return null;
  }

  return { coef, constant, variable };
}

function linearTerm(coef: number, variable: string): string {
  if (coef === 1) return variable;
  if (coef === -1) return `-${variable}`;
  return `${formatNum(coef)}${variable}`;
}

export function solveLinearEquation(
  input: string,
): { ok: true; steps: string[]; solution: number; variable: string } | { ok: false } {
  if (!input || input.length > 200) return { ok: false };
  const parts = input.split("=");
  if (parts.length !== 2) return { ok: false };
  const left = parseLinearSide(parts[0]);
  const right = parseLinearSide(parts[1]);
  if (!left || !right) return { ok: false };

  const variables = [left.variable, right.variable].filter(
    (v): v is string => v !== null,
  );
  if (variables.length === 0) return { ok: false };
  if (new Set(variables).size !== 1) return { ok: false };
  const variable = variables[0];

  const a = left.coef - right.coef;
  if (a === 0 || !Number.isFinite(a)) return { ok: false };
  const rhs = right.constant - left.constant;
  const solution = rhs / a;
  if (!Number.isFinite(solution)) return { ok: false };
  const cleanSolution = Object.is(solution, -0) ? 0 : solution;

  const steps: string[] = [];
  if (right.coef === 0 && left.constant > 0) {
    steps.push(
      `Subtract ${formatNum(left.constant)} from both sides: ${linearTerm(left.coef, variable)} = ${formatNum(rhs)}`,
    );
  } else if (right.coef === 0 && left.constant < 0) {
    steps.push(
      `Add ${formatNum(-left.constant)} to both sides: ${linearTerm(left.coef, variable)} = ${formatNum(rhs)}`,
    );
  } else if (right.coef !== 0 || left.constant !== 0) {
    steps.push(
      `Move the ${variable} terms to one side and the numbers to the other: ${linearTerm(a, variable)} = ${formatNum(rhs)}`,
    );
  }

  if (a !== 1) {
    steps.push(
      `Divide both sides by ${formatNum(a)}: ${variable} = ${formatNum(cleanSolution)}`,
    );
  } else if (steps.length === 0) {
    steps.push(`${variable} = ${formatNum(cleanSolution)}`);
  }

  return { ok: true, steps, solution: cleanSolution, variable };
}
