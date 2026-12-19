/**
 * StaticDiagrams — honest interactive visuals for the 9 topics docs/VISUAL-MATH.md
 * §1 delivered as Static (contract C2 in docs/EVERY-QUESTION.md).
 *
 * Pedagogy binding (docs/VISUAL-MATH.md §211-215): these objectives are reading
 * code, judging a whole modelling process, projecting 3D→2D, choosing a
 * symbolic differentiation rule, and making a sampling design decision
 * BEFORE data exists. A drag chart would hide the syntax/judgement being
 * assessed, so every diagram here is a stepper/selectors/choice cards on
 * real <button>s, wrapped in the shared WidgetShell Predict→Explore→Check
 * flow (onComplete fires once, on a correct check — never on predict).
 */
import { useState } from "react";
import { WidgetShell } from "./WidgetShell";
import { ReadoutLine } from "./primitives";
import "./static-diagrams.css";

export interface StaticDiagramProps {
  onComplete?: () => void;
  topicId?: string;
}

/** WidgetShell expects (success: boolean) => void; our pinned contract is () => void. */
function shellComplete(onComplete?: () => void): ((success: boolean) => void) | undefined {
  return onComplete ? () => onComplete() : undefined;
}

function markVisited(visited: string[], id: string): string[] {
  return visited.includes(id) ? visited : [...visited, id];
}

/* ================================================================== */
/* 1. CodeTraceDiagram — code → Next-step trace table → output         */
/* ================================================================== */

interface TraceStep {
  line: number;
  vars: string;
  note: string;
  output?: string;
}

interface CodeConfig {
  title: string;
  predictPrompt: string;
  predictOptions: string[];
  checkQuestion: string;
  checkOptions: string[];
  checkAnswer: string;
  checkExplanation: string;
  intro: string;
  code: string[];
  steps: TraceStep[];
  finalOutput: string;
}

const CODE_CONFIGS: Record<string, CodeConfig> = {
  "g7-math-coding-patterns": {
    title: "Code trace: a loop adding 1 to 4",
    predictPrompt: "Before running this code, what will print(total) show?",
    predictOptions: ["10", "4", "0"],
    checkQuestion: "If the loop changed to \"for n in 1 to 3\", what would print?",
    checkOptions: ["6", "3", "9"],
    checkAnswer: "6",
    checkExplanation: "Trace it: total = 0 + 1 + 2 + 3 = 6. The loop stops at 3, so the +4 never happens.",
    intro: "Step through the program one line at a time. The trace table shows the variables after each step — the computer does exactly these steps, in this order.",
    code: ["total = 0", "for n in 1 to 4:", "    total = total + n", "print(total)"],
    steps: [
      { line: 0, vars: "total = 0", note: "Step 1: set total to 0 before the loop starts." },
      { line: 1, vars: "total = 0, n = 1", note: "Step 2: the loop starts with n = 1." },
      { line: 2, vars: "total = 1", note: "Step 3: total = 0 + 1 = 1." },
      { line: 1, vars: "total = 1, n = 2", note: "Step 4: next loop pass, n = 2." },
      { line: 2, vars: "total = 3", note: "Step 5: total = 1 + 2 = 3." },
      { line: 1, vars: "total = 3, n = 3", note: "Step 6: next loop pass, n = 3." },
      { line: 2, vars: "total = 6", note: "Step 7: total = 3 + 3 = 6." },
      { line: 1, vars: "total = 6, n = 4", note: "Step 8: next loop pass, n = 4 — the last one." },
      { line: 2, vars: "total = 10", note: "Step 9: total = 6 + 4 = 10." },
      { line: 3, vars: "total = 10", note: "Step 10: loop is done, so print(total) runs.", output: "10" },
    ],
    finalOutput: "10",
  },
  "g8-math-coding-data": {
    title: "Code trace: totalling data, then averaging",
    predictPrompt: "Before running this code, what will the two print lines show?",
    predictOptions: ["28, then 7", "10, then 7", "18, then 4.5"],
    checkQuestion: "After the loop has processed the first two scores, 4 and 7, what is total?",
    checkOptions: ["11", "7", "14"],
    checkAnswer: "11",
    checkExplanation: "Start at total = 0, add 4 → 4, then add 7 → 11. The other scores are added after that.",
    intro: "This program loops over a list of scores. Step through it and watch total grow — then check the average it prints at the end.",
    code: [
      "scores = [4, 7, 7, 10]",
      "total = 0",
      "for s in scores:",
      "    total = total + s",
      "print(total)",
      "print(\"average\", total / 4)",
    ],
    steps: [
      { line: 0, vars: "scores = [4, 7, 7, 10]", note: "Step 1: store the four scores in a list." },
      { line: 1, vars: "total = 0", note: "Step 2: start the running total at 0." },
      { line: 2, vars: "s = 4, total = 0", note: "Step 3: first pass — s takes the first score, 4." },
      { line: 3, vars: "total = 4", note: "Step 4: total = 0 + 4 = 4." },
      { line: 2, vars: "s = 7, total = 4", note: "Step 5: second pass — s = 7." },
      { line: 3, vars: "total = 11", note: "Step 6: total = 4 + 7 = 11." },
      { line: 2, vars: "s = 7, total = 11", note: "Step 7: third pass — s = 7 again." },
      { line: 3, vars: "total = 18", note: "Step 8: total = 11 + 7 = 18." },
      { line: 2, vars: "s = 10, total = 18", note: "Step 9: fourth pass — s = 10, the last score." },
      { line: 3, vars: "total = 28", note: "Step 10: total = 18 + 10 = 28. The loop ends." },
      { line: 4, vars: "total = 28", note: "Step 11: print(total) shows the total.", output: "28" },
      { line: 5, vars: "total = 28", note: "Step 12: average = 28 / 4 = 7, and that prints too.", output: "average 7" },
    ],
    finalOutput: "28, then average 7",
  },
  "g9-math-coding-algebra": {
    title: "Code trace: variables, an expression, a condition",
    predictPrompt: "Before running this code, what will it print?",
    predictOptions: ["11, then big", "6, then small", "11, then small"],
    checkQuestion: "If x were 2 instead of 3, what would y = 2 * x + 5 give?",
    checkOptions: ["9", "7", "11"],
    checkAnswer: "9",
    checkExplanation: "Substitute x = 2: y = 2 × 2 + 5 = 9. (That would print \"small\", since 9 is not > 10.)",
    intro: "Code like algebra: a variable holds a value, an expression computes a new one, and an if statement branches on the result. Step through and trace each variable.",
    code: ["x = 3", "y = 2 * x + 5", "print(y)", "if y > 10:", "    print(\"big\")", "else:", "    print(\"small\")"],
    steps: [
      { line: 0, vars: "x = 3", note: "Step 1: store 3 in x." },
      { line: 1, vars: "x = 3, y = 11", note: "Step 2: y = 2 × 3 + 5 = 11. x does not change." },
      { line: 2, vars: "x = 3, y = 11", note: "Step 3: print(y) shows 11.", output: "11" },
      { line: 3, vars: "y = 11", note: "Step 4: test y > 10. 11 > 10 is true, so the \"big\" branch runs and the else branch is skipped." },
      { line: 4, vars: "y = 11", note: "Step 5: print(\"big\") runs — the program stops here, never reaching the else branch.", output: "big" },
    ],
    finalOutput: "11, then big",
  },
};

export function CodeTraceDiagram({ onComplete, topicId }: StaticDiagramProps) {
  const config = CODE_CONFIGS[topicId ?? ""] ?? CODE_CONFIGS["g7-math-coding-patterns"];
  const [revealed, setRevealed] = useState(0);
  const total = config.steps.length;
  const current = revealed > 0 ? config.steps[revealed - 1] : undefined;
  const outputs = config.steps.slice(0, revealed).flatMap((s) => (s.output ? [s.output] : []));

  return (
    <WidgetShell
      title={config.title}
      predictPrompt={config.predictPrompt}
      predictOptions={config.predictOptions}
      check={{
        question: config.checkQuestion,
        options: config.checkOptions,
        answer: config.checkAnswer,
        explanation: config.checkExplanation,
      }}
      onComplete={shellComplete(onComplete)}
    >
      <div className="sd-stack">
        <p className="sd-intro">{config.intro}</p>

        <div className="sd-code">
          <pre>
            <code>
              {config.code.map((line, i) => (
                <span key={i} className={`sd-code__line${current?.line === i ? " is-active" : ""}`}>
                  {line || " "}
                </span>
              ))}
            </code>
          </pre>
        </div>

        <div className="sd-controls" role="group" aria-label="Trace step controls">
          <button
            type="button"
            className="sd-btn sd-btn--secondary"
            aria-label="Back one step in the trace"
            disabled={revealed === 0}
            onClick={() => setRevealed((r) => Math.max(0, r - 1))}
          >
            ← Back
          </button>
          <button
            type="button"
            className="sd-btn"
            aria-label="Next step in the trace"
            disabled={revealed >= total}
            onClick={() => setRevealed((r) => Math.min(total, r + 1))}
          >
            Next step →
          </button>
          <button
            type="button"
            className="sd-btn sd-btn--secondary"
            aria-label="Restart the trace from the beginning"
            disabled={revealed === 0}
            onClick={() => setRevealed(0)}
          >
            Restart
          </button>
          <span className="sd-step-count">
            Step {revealed} of {total}
          </span>
        </div>

        <ReadoutLine
          text={
            current
              ? `${current.note} Variables now: ${current.vars}.`
              : "No steps yet. Press \"Next step\" to run the first line."
          }
        />

        <div className="sd-table-wrap">
          <table className="sd-table">
            <caption className="sd-visually-hidden">Trace table: variables after each step</caption>
            <thead>
              <tr>
                <th scope="col">Step</th>
                <th scope="col">Line</th>
                <th scope="col">Variables</th>
                <th scope="col">What happened</th>
              </tr>
            </thead>
            <tbody>
              {config.steps.slice(0, revealed).map((step, i) => (
                <tr key={i} className={i === revealed - 1 ? "is-current" : undefined}>
                  <td className="sd-mono">{i + 1}</td>
                  <td className="sd-mono">{step.line + 1}</td>
                  <td className="sd-mono">{step.vars}</td>
                  <td>{step.note}</td>
                </tr>
              ))}
              {revealed === 0 && (
                <tr>
                  <td colSpan={4}>No steps traced yet — press “Next step”.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="sd-output" role="status">
          Output so far:{" "}
          <strong className="sd-mono">{outputs.length > 0 ? outputs.join("  ·  ") : "— nothing printed yet —"}</strong>
          {revealed >= total && <> Final output: <strong className="sd-mono">{config.finalOutput}</strong></>}
        </p>
      </div>
    </WidgetShell>
  );
}

/* ================================================================== */
/* 2. ModellingCycleDiagram — clickable Ask→Collect→Model→Critique     */
/* ================================================================== */

interface CycleStage {
  id: string;
  name: string;
  heading: string;
  body: string;
  goodMove: string;
  limit: string;
}

interface CycleConfig {
  title: string;
  scenario: string;
  stages: CycleStage[];
}

const CYCLE_CONFIGS: Record<string, CycleConfig> = {
  "g7-math-modelling-cycle": {
    title: "Modelling cycle: screen time after school",
    scenario: "Question: How much screen time do Grade 7 students get on a school night?",
    stages: [
      {
        id: "ask",
        name: "Ask",
        heading: "Ask a question you can actually answer",
        body: "“Screen time” is vague. Decide what counts before collecting anything: does homework on a tablet count? Video calls with family? Pick a definition and a population — e.g. “entertainment screen minutes after school, all Grade 7 students.”",
        goodMove: "Write the question, the population, and the definition down before you ask anyone anything.",
        limit: "Limit: two people with different definitions will get different answers from the same students. The definition is part of the result.",
      },
      {
        id: "collect",
        name: "Collect",
        heading: "Collect data that matches the question",
        body: "A short survey given to every class — “About how many minutes yesterday?” — covers the whole grade. Asking only your friends at lunch is faster, but it only measures your friends.",
        goodMove: "Give everyone in the population a fair chance to be asked, and ask the same question the same way.",
        limit: "Limit: people misremember. “About 2 hours” may really be 1 or 3 — collecting is measuring with error, not reading a truth meter.",
      },
      {
        id: "model",
        name: "Model",
        heading: "Model the data so the pattern is visible",
        body: "A bar chart of minutes by day, or a median with the range, turns 100 survey answers into something you can talk about: “Most students report 90–150 minutes; Fridays run higher.”",
        goodMove: "Choose the display that shows the spread, not just one number — the middle and the extremes both matter.",
        limit: "Limit: one average hides the spread. A class where everyone reports 2 hours and a class split between 0 and 4 hours can share the same mean.",
      },
      {
        id: "critique",
        name: "Critique",
        heading: "Critique: what can this model not claim?",
        body: "Who was missed? Did the question steer answers? Would phone settings data disagree with the survey? Saying so is not failing — it is the part that makes the conclusion honest, and it sends you back to Ask with a sharper question.",
        goodMove: "List who is missing, how answers might be biased, and what extra data would settle it.",
        limit: "Limit: your conclusion covers self-reported time from these students on these days — not all screen time, everywhere, always.",
      },
    ],
  },
  "g9-math-modelling-cycle": {
    title: "Modelling cycle: homework and sleep",
    scenario: "Question: Is homework time on a school night related to how long Grade 9 students sleep?",
    stages: [
      {
        id: "ask",
        name: "Ask",
        heading: "Ask a question you can actually answer",
        body: "“Related” needs pinning down: homework minutes and sleep minutes on the same night, for Grade 9 students this term. Deciding the population and the two variables now is what makes the later graph mean anything.",
        goodMove: "Name both variables, the population, and the time frame in one sentence before collecting.",
        limit: "Limit: a relationship question can never, by itself, promise a cause. The question you ask bounds the claim you may make.",
      },
      {
        id: "collect",
        name: "Collect",
        heading: "Collect paired data — one row per student",
        body: "Each student contributes a pair: (homework minutes, sleep minutes). Survey everyone you can, the same way, and record pairs honestly — including the student who did no homework and slept 10 hours.",
        goodMove: "Keep every pair together and keep awkward cases in. Dropping odd points is editing the evidence.",
        limit: "Limit: who returns the survey matters. If exhausted students skip it, your pairs quietly exclude exactly the nights you care about.",
      },
      {
        id: "model",
        name: "Model",
        heading: "Model with a scatter plot and a line of best fit",
        body: "Plot sleep against homework. The cloud's direction, strength and straightness — and a line of best fit through it — summarise the relationship in one picture a reader can check.",
        goodMove: "Show all the points, not just the line. The scatter is the evidence; the line is only a summary of it.",
        limit: "Limit: the line describes association, not mechanism. Gaming, anxiety, or a long bus ride could drive both variables at once.",
      },
      {
        id: "critique",
        name: "Critique",
        heading: "Critique: what can this model not claim?",
        body: "Correlation is not causation: homework might cut sleep, poor sleepers might work slowly, or a third factor might drive both. Check outliers, who was missed, and whether last term would look the same — then loop back to Ask.",
        goodMove: "Name the rival explanations and what data would distinguish them (an experiment, or measuring the suspected third factor).",
        limit: "Limit: extrapolating the line beyond the homework range you measured (say, 6 hours) is guessing — the model has never seen that territory.",
      },
    ],
  },
  "mdm4u-culminating-investigation": {
    title: "Modelling cycle: the culminating investigation",
    scenario: "Investigation: plan, run, and report a full data investigation — question to caveated conclusion.",
    stages: [
      {
        id: "ask",
        name: "Ask",
        heading: "Ask — question, population, ethics",
        body: "State a researchable question, the exact population, and how variables will be operationalised. For human data: consent, privacy, and secure handling are part of Ask, not an afterthought — and small identifiable groups may need suppressing in any report.",
        goodMove: "Pre-commit to the question and analysis plan before seeing results; it stops the conclusion from quietly moving.",
        limit: "Limit: a vague question (“are teens addicted to phones?”) cannot be answered by any dataset. Precision here decides whether the rest is possible.",
      },
      {
        id: "collect",
        name: "Collect",
        heading: "Collect — provenance before numbers",
        body: "Primary (your survey) or secondary (published statistics)? Either way: who collected it, how, from whom, with what response rate and missing-data pattern? A downloaded spreadsheet is a method with a history, not a fact drop.",
        goodMove: "Document source, sampling method, definitions, and cleaning decisions so a reader can reproduce — or challenge — every number.",
        limit: "Limit: non-response and missingness are rarely random. If the busiest students vanish from the data, every estimate inherits that hole.",
      },
      {
        id: "model",
        name: "Model",
        heading: "Model — display and analysis that fit the question",
        body: "Choose variables, displays, and summaries matched to the question and the data type; report uncertainty, not just point values. A fancier model is not a better one if it answers a question nobody asked.",
        goodMove: "Let the question pick the method, show the raw display alongside the summary, and state assumptions out loud.",
        limit: "Limit: every model simplifies. Residuals, outliers, and groups the model fits badly are findings, not embarrassments to delete.",
      },
      {
        id: "critique",
        name: "Critique",
        heading: "Critique & report — limits are part of the result",
        body: "Report conclusions bounded by the evidence: who the results cover, what they cannot show, what would change them. Then loop: a good critique writes the next Ask. A report with no limits section is advertising, not investigation.",
        goodMove: "End with limitations, reproducibility notes (data + decisions), and a sharper next question — in that order.",
        limit: "Limit: generalising beyond the sampled population and period is the classic overclaim. Your caveats are what license the claims you do make.",
      },
    ],
  },
};

const CYCLE_ORDER = ["ask", "collect", "model", "critique"] as const;

export function ModellingCycleDiagram({ onComplete, topicId }: StaticDiagramProps) {
  const config = CYCLE_CONFIGS[topicId ?? ""] ?? CYCLE_CONFIGS["g7-math-modelling-cycle"];
  const [selectedId, setSelectedId] = useState<string>("ask");
  const [visited, setVisited] = useState<string[]>(["ask"]);
  const stage = config.stages.find((s) => s.id === selectedId) ?? config.stages[0];
  const stageIndex = CYCLE_ORDER.indexOf(stage.id as (typeof CYCLE_ORDER)[number]);

  const select = (id: string) => {
    setSelectedId(id);
    setVisited((prev) => markVisited(prev, id));
  };

  return (
    <WidgetShell
      title={config.title}
      predictPrompt="Your model fits most students but misses one group badly. What does the Critique stage ask you to do?"
      predictOptions={[
        "Revisit the question, data, or model — and name the limit",
        "Hide that group so the chart looks clean",
        "Stop: a finished-looking chart needs no critique",
      ]}
      check={{
        question: "What belongs in the Critique / limitations part of a modelling report?",
        options: [
          "What the data and model cannot show, and who may be missed",
          "Only the headline conclusion, stated as strongly as possible",
          "The raw data table with no interpretation at all",
        ],
        answer: "What the data and model cannot show, and who may be missed",
        explanation:
          "Critique names the limits — missing groups, bias, what the model cannot claim. Those caveats are what make the supported conclusion trustworthy, and they send you back to Ask.",
      }}
      onComplete={shellComplete(onComplete)}
    >
      <div className="sd-stack">
        <p className="sd-scenario">{config.scenario}</p>

        <svg
          className="studium-canvas sd-cycle-svg"
          viewBox="0 0 560 150"
          role="img"
          aria-label="Cycle diagram: Ask leads to Collect, Collect to Model, Model to Critique, and Critique loops back to Ask."
        >
          <title>Modelling cycle: Ask → Collect → Model → Critique → back to Ask</title>
          {["Ask", "Collect", "Model", "Critique"].map((label, i) => {
            const cx = 80 + i * 140;
            const isVisited = visited.includes(CYCLE_ORDER[i]);
            const isSelected = stage.id === CYCLE_ORDER[i];
            return (
              <g key={label}>
                <circle
                  cx={cx}
                  cy={62}
                  r={34}
                  className={`sd-cycle-node${isSelected ? " is-selected" : ""}${isVisited && !isSelected ? " is-visited" : ""}`}
                />
                <text x={cx} y={58} textAnchor="middle" className="sd-svg-node-label">
                  {label}
                </text>
                <text x={cx} y={76} textAnchor="middle" className="sd-svg-node-step">
                  {i + 1} of 4
                </text>
                {i < 3 && (
                  <text x={cx + 70} y={70} textAnchor="middle" aria-hidden="true" className="sd-svg-arrow">
                    →
                  </text>
                )}
              </g>
            );
          })}
          <path d="M 500 96 L 500 122 L 80 122 L 80 100" fill="none" className="sd-cycle-return" aria-hidden="true" />
          <text x={290} y={140} textAnchor="middle" className="sd-svg-small">
            Critique sends you back to Ask with a sharper question
          </text>
        </svg>

        <div className="sd-choice-grid" role="group" aria-label="Modelling cycle stages">
          {config.stages.map((s, i) => (
            <span key={s.id} className="sd-cycle-cell">
              <button
                type="button"
                className="sd-choice"
                aria-pressed={stage.id === s.id}
                aria-label={`Stage ${i + 1}: ${s.name}${visited.includes(s.id) ? " (visited)" : ""}`}
                onClick={() => select(s.id)}
              >
                <span className="sd-choice__title">
                  {i + 1}. {s.name} {visited.includes(s.id) ? "✓" : ""}
                </span>
                <span className="sd-choice__sub">{s.heading}</span>
              </button>
              {i < 3 && (
                <span className="sd-cycle-arrow" aria-hidden="true">
                  →
                </span>
              )}
            </span>
          ))}
        </div>

        <article className="sd-detail" aria-label={`${stage.name}: details`}>
          <h4 className="sd-detail__heading">
            Stage {stageIndex + 1} — {stage.name}: {stage.heading}
          </h4>
          <p>{stage.body}</p>
          <p>
            <strong>Good move:</strong> {stage.goodMove}
          </p>
          <p className="sd-callout">
            <strong>⚠ Limit to carry into your report:</strong> {stage.limit.replace(/^Limit:\s*/, "")}
          </p>
        </article>

        <ReadoutLine
          text={`Stage ${stageIndex + 1} of 4: ${stage.name}. You have opened ${visited.length} of 4 stages. ${
            visited.length === 4
              ? "Whole cycle visited — notice Critique loops back to Ask instead of ending."
              : "Open each stage to complete the cycle."
          }`}
        />
      </div>
    </WidgetShell>
  );
}

/* ================================================================== */
/* 3. OrthographicViewsDiagram — top / front / side on a shared grid   */
/* ================================================================== */

type ViewId = "top" | "front" | "side";

const VIEW_INFO: Record<
  ViewId,
  { label: string; buttonLabel: string; shows: string; hides: string }
> = {
  top: {
    label: "Top view",
    buttonLabel: "Top view — looking down",
    shows:
      "Shows the footprint: the base is 4 units wide × 3 units deep. The outlined 2×2 square at the back-left is the tower's footprint sitting on the base.",
    hides:
      "Hides all heights. From above, the 1-unit base and the 3-unit-high tower look like the same flat rectangle except for that footprint line — you cannot tell which part is tall.",
  },
  front: {
    label: "Front view",
    buttonLabel: "Front view — looking at the front",
    shows:
      "Shows width and height: the left 2 units rise 3 units high (the tower), the right 2 units are only the 1-unit base. The step down is the tower's front face meeting the base top.",
    hides:
      "Hides depth. The tower is at the back, but from the front it projects over the base behind it — front and back collapse into one silhouette, so you cannot tell the tower is not at the front.",
  },
  side: {
    label: "Side view",
    buttonLabel: "Side view — looking at the right side",
    shows:
      "Shows depth and height: the back 2 units (left in this drawing) rise 3 units high, and the front 1 unit (right in this drawing) is only the base, 1 unit high.",
    hides:
      "Hides width. Left and right collapse together from the side, so the tower's 2-unit width is invisible here — the same tall outline could come from a tower of any width.",
  },
};

const CELL = 26;
const VIEW_ORIGINS: Record<ViewId, { x: number; y: number }> = {
  top: { x: 36, y: 44 },
  front: { x: 216, y: 44 },
  side: { x: 396, y: 44 },
};

function gridLines(x: number, y: number, cols: number, rows: number) {
  const lines: React.ReactNode[] = [];
  for (let c = 0; c <= cols; c += 1) {
    lines.push(
      <line key={`v${c}`} x1={x + c * CELL} y1={y} x2={x + c * CELL} y2={y + rows * CELL} className="sd-grid-line" />,
    );
  }
  for (let r = 0; r <= rows; r += 1) {
    lines.push(
      <line key={`h${r}`} x1={x} y1={y + r * CELL} x2={x + cols * CELL} y2={y + r * CELL} className="sd-grid-line" />,
    );
  }
  return lines;
}

export function OrthographicViewsDiagram({ onComplete, topicId }: StaticDiagramProps) {
  void topicId;
  const [selected, setSelected] = useState<ViewId>("top");
  const [visited, setVisited] = useState<ViewId[]>(["top"]);
  const info = VIEW_INFO[selected];
  const top = VIEW_ORIGINS.top;
  const front = VIEW_ORIGINS.front;
  const side = VIEW_ORIGINS.side;

  const select = (id: ViewId) => {
    setSelected(id);
    setVisited((prev) => markVisited(prev, id) as ViewId[]);
  };

  const viewClass = (id: ViewId) => `sd-view-panel${selected === id ? " is-selected" : ""}`;

  return (
    <WidgetShell
      title="Orthographic views: one block, three drawings"
      predictPrompt="From the front, how tall is the right-hand part of this shape compared with the left?"
      predictOptions={["Right side: 1 unit high", "Right side: 3 units high", "Both sides the same height"]}
      check={{
        question: "In the top view, where does the tower's 2 × 2 footprint sit?",
        options: ["Back-left corner", "Front-right corner", "In the middle"],
        answer: "Back-left corner",
        explanation:
          "The top view shows the footprint: a 2×2 outline in the back-left of the 4×3 base. The front and side views hide that depth/width position — which is why you need all three views.",
      }}
      onComplete={shellComplete(onComplete)}
    >
      <div className="sd-stack">
        <p className="sd-intro">
          One block shape, drawn three ways. <strong>The shape:</strong> a base slab 4 units
          wide × 3 units deep × 1 unit high, with a tower on its <strong>back-left</strong> corner: 2 wide × 2 deep,
          rising 2 more units (3 units high in total, standing on the base). Every drawing uses the same 1-unit grid.
          Pick a view to see what it shows — and what it hides.
        </p>

        <svg
          className="studium-canvas sd-views-svg"
          viewBox="0 0 520 220"
          role="img"
          aria-label={`Orthographic views of a 4 by 3 base (1 unit high) with a 2 by 2 tower at the back-left rising to 3 units high. Currently highlighting the ${info.label.toLowerCase()}.`}
        >
          <title>Top, front, and side views of a stepped block on a shared unit grid</title>

          {/* TOP */}
          <g className={viewClass("top")}>
            <text x={top.x + 52} y={28} textAnchor="middle" className="sd-svg-label">
              Top
            </text>
            {gridLines(top.x, top.y, 4, 3)}
            <rect x={top.x} y={top.y} width={4 * CELL} height={3 * CELL} className="sd-view-outline" />
            <rect x={top.x} y={top.y} width={2 * CELL} height={2 * CELL} className="sd-view-inner" />
            <text x={top.x + 52} y={top.y + 3 * CELL + 18} textAnchor="middle" className="sd-svg-small">
              4 wide × 3 deep
            </text>
            <text x={top.x + CELL} y={top.y + 34} textAnchor="middle" className="sd-svg-small sd-svg-small--strong">
              tower 2×2
            </text>
          </g>

          {/* FRONT */}
          <g className={viewClass("front")}>
            <text x={front.x + 52} y={28} textAnchor="middle" className="sd-svg-label">
              Front
            </text>
            {gridLines(front.x, front.y, 4, 3)}
            <polygon
              points={`${front.x},${front.y} ${front.x + 2 * CELL},${front.y} ${front.x + 2 * CELL},${front.y + 2 * CELL} ${front.x + 4 * CELL},${front.y + 2 * CELL} ${front.x + 4 * CELL},${front.y + 3 * CELL} ${front.x},${front.y + 3 * CELL}`}
              className="sd-view-outline"
            />
            <line
              x1={front.x}
              y1={front.y + 2 * CELL}
              x2={front.x + 2 * CELL}
              y2={front.y + 2 * CELL}
              className="sd-view-edge"
            />
            <text x={front.x + 52} y={front.y + 3 * CELL + 18} textAnchor="middle" className="sd-svg-small">
              3 high (left) · 1 high (right)
            </text>
          </g>

          {/* SIDE */}
          <g className={viewClass("side")}>
            <text x={side.x + 39} y={28} textAnchor="middle" className="sd-svg-label">
              Side
            </text>
            {gridLines(side.x, side.y, 3, 3)}
            <polygon
              points={`${side.x},${side.y} ${side.x + 2 * CELL},${side.y} ${side.x + 2 * CELL},${side.y + 2 * CELL} ${side.x + 3 * CELL},${side.y + 2 * CELL} ${side.x + 3 * CELL},${side.y + 3 * CELL} ${side.x},${side.y + 3 * CELL}`}
              className="sd-view-outline"
            />
            <line
              x1={side.x}
              y1={side.y + 2 * CELL}
              x2={side.x + 2 * CELL}
              y2={side.y + 2 * CELL}
              className="sd-view-edge"
            />
            <text x={side.x + 39} y={side.y + 3 * CELL + 18} textAnchor="middle" className="sd-svg-small">
              back (left) · front (right)
            </text>
          </g>

          {/* alignment guides showing the shared grid scales */}
          <line x1={top.x} y1={front.y + 3 * CELL + 30} x2={top.x + 4 * CELL} y2={front.y + 3 * CELL + 30} className="sd-align-line" aria-hidden="true" />
          <line x1={front.x} y1={top.y + 3 * CELL + 30} x2={front.x + 4 * CELL} y2={top.y + 3 * CELL + 30} className="sd-align-line" aria-hidden="true" />
        </svg>

        <div className="sd-controls" role="group" aria-label="Choose an orthographic view">
          {(Object.keys(VIEW_INFO) as ViewId[]).map((id) => (
            <button
              key={id}
              type="button"
              className="sd-btn sd-btn--secondary"
              aria-pressed={selected === id}
              aria-label={VIEW_INFO[id].buttonLabel}
              onClick={() => select(id)}
            >
              {VIEW_INFO[id].label} {visited.includes(id) ? "✓" : ""}
            </button>
          ))}
        </div>

        <article className="sd-detail" aria-label={`${info.label}: what it shows and hides`}>
          <h4 className="sd-detail__heading">{info.label} — what it shows, what it hides</h4>
          <p>{info.shows}</p>
          <p className="sd-callout">
            <strong>Hidden:</strong> {info.hides.replace(/^Hides[^.]*\.\s*/, "")}
          </p>
        </article>

        <ReadoutLine
          text={`${info.label} selected. ${info.shows} You have opened ${visited.length} of 3 views.${
            visited.length === 3 ? " All three views together pin down the shape — no single view does." : ""
          }`}
        />
      </div>
    </WidgetShell>
  );
}

/* ================================================================== */
/* 4. DerivativeTreeDiagram — rule selector + worked tree              */
/* ================================================================== */

interface DerivativeRule {
  id: string;
  label: string;
  statement: string;
  example: string;
  branches: { label: string; mono: string; note: string }[];
  result: string;
  resultNote: string;
}

const DERIVATIVE_RULES: DerivativeRule[] = [
  {
    id: "power",
    label: "Power rule",
    statement: "For y = x^n: bring the exponent down as a multiplier, then subtract 1 from it. Apply it term by term; constants just multiply along.",
    example: "y = 3x^4 − 2x^2 + 5",
    branches: [
      { label: "Term 1", mono: "3x^4 → 12x^3", note: "4 × 3 = 12, exponent 4 − 1 = 3" },
      { label: "Term 2", mono: "−2x^2 → −4x", note: "2 × (−2) = −4, exponent 2 − 1 = 1" },
      { label: "Term 3", mono: "5 → 0", note: "A constant has no x to differentiate" },
    ],
    result: "y′ = 12x^3 − 4x",
    resultNote: "Each term is differentiated separately — that is the power rule's whole job.",
  },
  {
    id: "sum",
    label: "Sum / difference rule",
    statement: "The derivative of a sum (or difference) is the sum (or difference) of the derivatives. Differentiate each piece, keep the signs.",
    example: "y = 4x^3 − 6x + 9",
    branches: [
      { label: "Piece 1", mono: "4x^3 → 12x^2", note: "Power rule inside the sum" },
      { label: "Piece 2", mono: "−6x → −6", note: "The minus sign travels with its term" },
      { label: "Piece 3", mono: "9 → 0", note: "Constants vanish — they locate the graph, not its slope" },
    ],
    result: "y′ = 12x^2 − 6",
    resultNote: "Nothing new happens between terms: no product, because nothing is multiplied together.",
  },
  {
    id: "product",
    label: "Product rule",
    statement: "For y = u·v: y′ = u′v + uv′ — differentiate the first factor keeping the second, then the second keeping the first. Both terms, always.",
    example: "y = (x^2 + 1)(x^3 − 2)",
    branches: [
      { label: "u and u′", mono: "u = x^2 + 1,  u′ = 2x", note: "First factor, then its derivative" },
      { label: "v and v′", mono: "v = x^3 − 2,  v′ = 3x^2", note: "Second factor, then its derivative" },
      { label: "u′v + uv′", mono: "2x(x^3 − 2) + (x^2 + 1)(3x^2)", note: "Expand both pieces before adding" },
    ],
    result: "y′ = 5x^4 + 3x^2 − 4x",
    resultNote: "2x^4 + 3x^4 combine and the 3x^2 survives from (x^2 + 1)(3x^2) — skipping the expansion is where product-rule answers go wrong.",
  },
  {
    id: "quotient",
    label: "Quotient rule",
    statement: "For y = u/v: y′ = (u′v − uv′)/v^2 — top times derivative of bottom, minus bottom times derivative of top, all over bottom squared. Order matters; the minus is not symmetric.",
    example: "y = (x + 2)/(x^2 + 1)",
    branches: [
      { label: "u and u′", mono: "u = x + 2,  u′ = 1", note: "Numerator and its derivative" },
      { label: "v and v′", mono: "v = x^2 + 1,  v′ = 2x", note: "Denominator and its derivative" },
      { label: "u′v − uv′", mono: "1·(x^2 + 1) − (x + 2)(2x) = −x^2 − 4x + 1", note: "Simplify the numerator before writing the fraction" },
    ],
    result: "y′ = (−x^2 − 4x + 1)/(x^2 + 1)^2",
    resultNote: "The denominator is the original bottom, squared — never differentiated away.",
  },
  {
    id: "chain",
    label: "Chain rule",
    statement: "For y = (inside)^n: differentiate the outside function keeping the inside, then multiply by the derivative of the inside. Outside first, inside second.",
    example: "y = (2x + 1)^3",
    branches: [
      { label: "Outside", mono: "(2x + 1)^3 → 3(2x + 1)^2", note: "Power rule on the bracket, inside untouched" },
      { label: "Inside", mono: "2x + 1 → 2", note: "Derivative of what is inside the brackets" },
      { label: "Multiply", mono: "3(2x + 1)^2 × 2", note: "Chain rule: outside-derivative × inside-derivative" },
    ],
    result: "y′ = 6(2x + 1)^2",
    resultNote: "Forgetting the ×2 (the inside derivative) is the classic chain-rule error — the tree's third branch is there to stop it.",
  },
];

export function DerivativeTreeDiagram({ onComplete, topicId }: StaticDiagramProps) {
  void topicId;
  const [selectedId, setSelectedId] = useState("power");
  const [visited, setVisited] = useState<string[]>(["power"]);
  const rule = DERIVATIVE_RULES.find((r) => r.id === selectedId) ?? DERIVATIVE_RULES[0];

  const select = (id: string) => {
    setSelectedId(id);
    setVisited((prev) => markVisited(prev, id));
  };

  return (
    <WidgetShell
      title="Derivative rules: pick the rule, read the tree"
      predictPrompt="For y = (2x + 1)^3, which rule is the first decision?"
      predictOptions={[
        "Chain rule — outside first, then inside",
        "Product rule — two factors multiplied",
        "Power rule only, ignoring the inside",
      ]}
      check={{
        question: "For y = (x + 2)/(x^2 + 1), what is the numerator when you apply the quotient rule?",
        options: ["(x^2 + 1) − 2x(x + 2)", "(x + 2)(x^2 + 1)", "2x(x + 2) − (x^2 + 1)"],
        answer: "(x^2 + 1) − 2x(x + 2)",
        explanation:
          "Quotient rule: u′v − uv′ = 1·(x^2 + 1) − (x + 2)(2x). Top′ times bottom, minus top times bottom′ — swapping the subtraction order flips the sign, which is exactly the trap in the third option.",
      }}
      onComplete={shellComplete(onComplete)}
    >
      <div className="sd-stack">
        <p className="sd-intro">
          Differentiating is a rule-selection decision: look at how the expression is built, pick that rule, then work
          its tree. Choose a rule — each tree works one example from the rule statement down to y′.
        </p>

        <div className="sd-controls" role="group" aria-label="Choose a derivative rule">
          {DERIVATIVE_RULES.map((r) => (
            <button
              key={r.id}
              type="button"
              className="sd-btn sd-btn--secondary"
              aria-pressed={rule.id === r.id}
              aria-label={`${r.label} rule${visited.includes(r.id) ? " (visited)" : ""}`}
              onClick={() => select(r.id)}
            >
              {r.label} {visited.includes(r.id) ? "✓" : ""}
            </button>
          ))}
        </div>

        <svg
          className="studium-canvas sd-tree-svg"
          viewBox="0 0 560 92"
          role="img"
          aria-label={`Worked differentiation tree for the ${rule.label.toLowerCase()} rule on ${rule.example}, giving ${rule.result}.`}
        >
          <title>
            {rule.label} tree: {rule.example} differentiates to {rule.result}
          </title>
          <rect x={170} y={8} width={220} height={30} rx={8} className="sd-tree-root" />
          <text x={280} y={28} textAnchor="middle" className="sd-svg-root-text">
            {rule.example}
          </text>
          <line x1={280} y1={38} x2={280} y2={52} className="sd-tree-line" />
          <line x1={110} y1={52} x2={450} y2={52} className="sd-tree-line" />
          {rule.branches.map((branch, i) => {
            const cx = 110 + i * 170;
            return (
              <g key={branch.label}>
                <line x1={cx} y1={52} x2={cx} y2={64} className="sd-tree-line" />
                <text x={cx} y={82} textAnchor="middle" className="sd-svg-small sd-svg-small--strong">
                  {branch.label}
                </text>
              </g>
            );
          })}
        </svg>

        <article className="sd-detail" aria-label={`${rule.label}: worked example`}>
          <h4 className="sd-detail__heading">{rule.label}</h4>
          <p>{rule.statement}</p>
          <p className="sd-example-line">
            Example: <span className="sd-mono sd-example">{rule.example}</span>
          </p>
          <div className="sd-tree-branches">
            {rule.branches.map((branch) => (
              <div key={branch.label} className="sd-leaf">
                <span className="sd-leaf__label">{branch.label}</span>
                <span className="sd-leaf__mono sd-mono">{branch.mono}</span>
                <span className="sd-leaf__note">{branch.note}</span>
              </div>
            ))}
          </div>
          <p className="sd-result">
            <span className="sd-mono">{rule.result}</span>
          </p>
          <p>{rule.resultNote}</p>
        </article>

        <ReadoutLine
          text={`${rule.label} selected. Example ${rule.example} gives ${rule.result}. You have opened ${visited.length} of 5 rules.${
            visited.length === 5 ? " All five trees visited — the skill is choosing which tree before computing." : ""
          }`}
        />
      </div>
    </WidgetShell>
  );
}

/* ================================================================== */
/* 5. SamplingDiagram — choice cards + population/sample diagram       */
/* ================================================================== */

interface SamplingDesign {
  id: string;
  name: string;
  tagline: string;
  how: string;
  missed: string;
  biasRisk: string;
  verdict: string;
}

const SAMPLING_DESIGNS: SamplingDesign[] = [
  {
    id: "random",
    name: "Random sample",
    tagline: "Every student has a known, equal chance of being picked.",
    how: "Put every student's number in a hat (or a list randomiser) and draw names blind. Nobody chooses who is in — chance does, equally for everyone.",
    missed: "Misses no group systematically. Any one draw can still be lopsided by luck, which is why bigger samples are safer.",
    biasRisk: "Lower bias risk — selection is unrelated to anything about the students, so the sample mirrors the population in expectation.",
    verdict: "Best fit here: a random sample of district students supports a claim about the whole district.",
  },
  {
    id: "convenience",
    name: "Convenience sample",
    tagline: "Whoever is easiest to reach gets asked.",
    how: "Survey students leaving the library at lunch, or your own friends and classes. Fast and cheap — and shaped entirely by who happens to be there.",
    missed: "Misses everyone who avoids the library at lunch, has clubs or jobs then, or is not your friend. Screen habits, reading habits, and friend groups all differ.",
    biasRisk: "High bias risk — being reachable is correlated with the very things you are measuring, so the estimate is pulled toward the convenient group.",
    verdict: "Poor fit for a district claim: it describes library-lunch students, not the district — however many you ask.",
  },
  {
    id: "stratified",
    name: "Stratified sample",
    tagline: "Split into groups first, then sample randomly inside each group.",
    how: "Divide students into strata (e.g. by grade or school), then draw a random sample within every stratum. Every group is guaranteed representation.",
    missed: "Misses no group by design, as long as the strata cover the population. Within a stratum it is still random chance.",
    biasRisk: "Lower bias risk than convenience — and lower variance than a plain random draw, because no group can luck its way to zero.",
    verdict: "Strong fit, especially if small schools or grades must appear in the results: random within every group.",
  },
  {
    id: "cluster",
    name: "Cluster sample",
    tagline: "Pick whole groups (clusters), then survey everyone inside them.",
    how: "Randomly choose whole schools or classes — the clusters — and survey all their students. Practical when listing every student is impossible but listing schools is easy.",
    missed: "Misses every student in the schools not chosen. If schools differ (commute, resources, schedules), the chosen few may not speak for the rest.",
    biasRisk: "Moderate bias risk — the draw is random at the cluster level, but whole clusters share traits, so a lucky/unlucky pick of schools swings the estimate.",
    verdict: "Workable fit: defendable if enough clusters are chosen at random — risky if only one or two schools stand in for the district.",
  },
];

/** Deterministic sample membership per design: block = school (0–3), dot = student (0–23). */
const RANDOM_PICKS = new Set([2, 7, 13, 20, 27, 34, 41, 47, 53, 60, 66, 71, 78, 84, 90, 94]);
function isSampled(designId: string, block: number, dot: number): boolean {
  switch (designId) {
    case "random":
      return RANDOM_PICKS.has(block * 24 + dot);
    case "convenience":
      return block === 0 && dot % 3 === 0;
    case "stratified":
      return dot === 2 || dot === 9 || dot === 16 || dot === 21;
    case "cluster":
      return block === 1 || block === 3;
    default:
      return false;
  }
}

function sampledCount(designId: string): number {
  let n = 0;
  for (let b = 0; b < 4; b += 1) for (let d = 0; d < 24; d += 1) if (isSampled(designId, b, d)) n += 1;
  return n;
}

export function SamplingDiagram({ onComplete, topicId }: StaticDiagramProps) {
  void topicId;
  const [selectedId, setSelectedId] = useState("random");
  const [visited, setVisited] = useState<string[]>(["random"]);
  const design = SAMPLING_DESIGNS.find((d) => d.id === selectedId) ?? SAMPLING_DESIGNS[0];
  const count = sampledCount(design.id);

  const select = (id: string) => {
    setSelectedId(id);
    setVisited((prev) => markVisited(prev, id));
  };

  return (
    <WidgetShell
      title="Sampling designs: who gets asked decides what you can claim"
      predictPrompt="You survey only students leaving the library at lunch. What is the main risk?"
      predictOptions={[
        "It may miss students who never use the library at lunch",
        "It automatically represents the whole district",
        "It guarantees every grade is equally represented",
      ]}
      check={{
        question: "To estimate a claim about the whole district fairly, which design gives every student a known chance of being picked?",
        options: ["Random sample", "Convenience sample", "Only your own classes"],
        answer: "Random sample",
        explanation:
          "In a random sample every student has a known, equal chance of selection, unrelated to their habits — so the sample can speak for the population. Convenience samples are shaped by who is easy to reach.",
      }}
      onComplete={shellComplete(onComplete)}
    >
      <div className="sd-stack">
        <p className="sd-scenario">
          Goal: estimate average daily screen time for <strong>all Grade 12 students in the district</strong>. The
          diagram shows the district students grouped by school (each dot is a student; filled teal = in the sample,
          hollow = not sampled). Pick a design and watch who ends up asked — before any data exists.
        </p>

        <svg
          className="studium-canvas sd-sampling-svg"
          viewBox="0 0 540 196"
          role="img"
          aria-label={`Population of district students grouped into four schools. With a ${design.name.toLowerCase()}, ${count} students are sampled (filled dots), spread as shown.`}
        >
          <title>
            Population by school with a {design.name.toLowerCase()} highlighted: {count} sampled students
          </title>
          {["School A", "School B", "School C", "School D"].map((label, block) => {
            const bx = 14 + block * 132;
            return (
              <g key={label}>
                <rect x={bx} y={30} width={124} height={128} rx={8} className="sd-pop-block" />
                <text x={bx + 62} y={20} textAnchor="middle" className="sd-svg-label">
                  {label}
                </text>
                {Array.from({ length: 24 }, (_, dot) => {
                  const col = dot % 6;
                  const row = Math.floor(dot / 6);
                  const sampled = isSampled(design.id, block, dot);
                  return (
                    <circle
                      key={dot}
                      cx={bx + 16 + col * 18}
                      cy={48 + row * 28}
                      r={6}
                      className={sampled ? "sd-dot is-sampled" : "sd-dot"}
                    />
                  );
                })}
              </g>
            );
          })}
          <g aria-hidden="true">
            <circle cx={170} cy={178} r={6} className="sd-dot is-sampled" />
            <text x={182} y={183} className="sd-svg-small">
              in sample ({count} students this design)
            </text>
            <circle cx={372} cy={178} r={6} className="sd-dot" />
            <text x={384} y={183} className="sd-svg-small">
              not sampled
            </text>
          </g>
        </svg>

        <div className="sd-choice-grid" role="group" aria-label="Sampling designs">
          {SAMPLING_DESIGNS.map((d) => (
            <button
              key={d.id}
              type="button"
              className="sd-choice"
              aria-pressed={design.id === d.id}
              aria-label={`${d.name}: ${d.tagline}`}
              onClick={() => select(d.id)}
            >
              <span className="sd-choice__title">
                {d.name} {visited.includes(d.id) ? "✓" : ""}
              </span>
              <span className="sd-choice__sub">{d.tagline}</span>
            </button>
          ))}
        </div>

        <article className="sd-detail" aria-label={`${design.name}: consequences`}>
          <h4 className="sd-detail__heading">{design.name} — how it works, who it misses</h4>
          <p>
            <strong>How:</strong> {design.how}
          </p>
          <p>
            <strong>Who is missed:</strong> {design.missed}
          </p>
          <p className="sd-callout">
            <strong>Bias consequence:</strong> {design.biasRisk}
          </p>
          <p>
            <strong>For the district goal:</strong> {design.verdict}
          </p>
        </article>

        <ReadoutLine
          text={`${design.name} selected: ${count} of 96 students sampled in the diagram. ${design.biasRisk} You have opened ${visited.length} of 4 designs.${
            visited.length === 4 ? " All four designs compared — the choice is made before data collection, and it bounds every later claim." : ""
          }`}
        />
      </div>
    </WidgetShell>
  );
}
