import { useMemo, useState } from "react";
import { useStudium } from "../store";
import { TOPICS, orderSyllabusTopics, topicsForGrade } from "../data/curriculum";
import { profileGrade } from "../types";
import type { NavOpts, Topic, ViewName } from "../types";
import { IconArrow } from "../components/icons";
import "./math-pathway.css";

/**
 * Route structure only: course codes in pathway order. Node titles, units
 * and topic lists are populated at runtime from TOPICS (mathematics), so a
 * course with no topics yet renders as a muted "coming" node on the route.
 */
interface RouteNodeSpec {
  key: string;
  code: string;
  grade: number;
  /** Fallback course name when the data has no topics for this code yet. */
  name: string;
  /** Substring match for Grades 7–8, whose course strings carry no code. */
  courseIncludes?: string;
  note?: string;
}

interface ResolvedNode extends RouteNodeSpec {
  topics: Topic[];
  courseName: string;
}

const SHARED_ROUTE: RouteNodeSpec[] = [
  { key: "grade-7", code: "Grade 7", grade: 7, name: "Mathematics (Ontario)", courseIncludes: "Grade 7 Mathematics" },
  { key: "grade-8", code: "Grade 8", grade: 8, name: "Mathematics (Ontario)", courseIncludes: "Grade 8 Mathematics" },
  { key: "mth1w", code: "MTH1W", grade: 9, name: "Grade 9 Mathematics (De-streamed)" },
];

const UNIVERSITY_MAIN: RouteNodeSpec[] = [
  { key: "mpm2d", code: "MPM2D", grade: 10, name: "Principles of Mathematics" },
  { key: "mcr3u", code: "MCR3U", grade: 11, name: "Functions" },
  { key: "mhf4u", code: "MHF4U", grade: 12, name: "Advanced Functions" },
];

const UNIVERSITY_GRADE_12_BRANCHES: RouteNodeSpec[] = [
  { key: "mcv4u", code: "MCV4U", grade: 12, name: "Calculus & Vectors", note: "Elective branch" },
  { key: "mdm4u", code: "MDM4U", grade: 12, name: "Mathematics of Data Management", note: "Parallel Grade 12 branch" },
];

const APPLIED_MAIN: RouteNodeSpec[] = [
  { key: "mfm2p", code: "MFM2P", grade: 10, name: "Foundations of Mathematics" },
];

const APPLIED_GRADE_11_BRANCHES: RouteNodeSpec[] = [
  { key: "mbf3c", code: "MBF3C", grade: 11, name: "Foundations for College Mathematics", note: "College preparation" },
  { key: "mcf3m", code: "MCF3M", grade: 11, name: "Financial Mathematics", note: "College preparation" },
  { key: "mel3e", code: "MEL3E", grade: 11, name: "Mathematics for Work & Everyday Life", note: "Workplace preparation" },
];

const APPLIED_GRADE_12_BRANCHES: RouteNodeSpec[] = [
  { key: "map4c", code: "MAP4C", grade: 12, name: "Mathematics for College Technology", note: "College preparation" },
  { key: "mel4e", code: "MEL4E", grade: 12, name: "Mathematics for Everyday Life", note: "Workplace preparation" },
  { key: "mct4c", code: "MCT4C", grade: 12, name: "Mathematics for College Technology", note: "College preparation" },
];

function courseMatches(topic: Topic, spec: RouteNodeSpec): boolean {
  if (!topic.course) return false;
  if (spec.courseIncludes) return topic.course.includes(spec.courseIncludes);
  return topic.course === spec.code || topic.course.startsWith(`${spec.code} -`);
}

function courseNameFor(spec: RouteNodeSpec, topics: Topic[]): string {
  const course = topics[0]?.course;
  if (!course) return spec.name;
  if (spec.courseIncludes) return course.replace(/^Grade \d+\s+/, "");
  const sep = course.indexOf(" - ");
  return sep >= 0 ? course.slice(sep + 3) : course;
}

function buildNode(spec: RouteNodeSpec): ResolvedNode {
  const topics = orderSyllabusTopics(
    TOPICS.filter((t) => t.subjectId === "mathematics" && courseMatches(t, spec)),
  );
  return { ...spec, topics, courseName: courseNameFor(spec, topics) };
}

const SHARED_NODES = SHARED_ROUTE.map(buildNode);
const UNIVERSITY_MAIN_NODES = UNIVERSITY_MAIN.map(buildNode);
const UNIVERSITY_G12_NODES = UNIVERSITY_GRADE_12_BRANCHES.map(buildNode);
const APPLIED_MAIN_NODES = APPLIED_MAIN.map(buildNode);
const APPLIED_G11_NODES = APPLIED_GRADE_11_BRANCHES.map(buildNode);
const APPLIED_G12_NODES = APPLIED_GRADE_12_BRANCHES.map(buildNode);

type TopicStatus = "mastered" | "seen" | "new";
const STATUS_LABEL: Record<TopicStatus, string> = {
  mastered: "mastered",
  seen: "seen",
  new: "new",
};

export function MathPathwayView({ go }: { go: (v: ViewName, opts?: NavOpts) => void }) {
  const profile = useStudium((s) => s.profile);
  const masteredList = useStudium((s) => s.progress.topicsMastered);
  const seenList = useStudium((s) => s.progress.seenLessons);
  const currentGrade = profileGrade(profile);

  const mastered = useMemo(() => new Set(masteredList), [masteredList]);
  const seen = useMemo(() => new Set(seenList ?? []), [seenList]);

  // The canonical (shared + university) node for the student's own grade.
  const currentNodeKey = useMemo(() => {
    const node = [...SHARED_NODES, ...UNIVERSITY_MAIN_NODES].find((n) => n.grade === currentGrade);
    return node?.key;
  }, [currentGrade]);

  const [expanded, setExpanded] = useState<Set<string>>(() => {
    const node = [...SHARED_NODES, ...UNIVERSITY_MAIN_NODES].find(
      (n) => n.grade === currentGrade && n.topics.length > 0,
    );
    return node ? new Set([node.key]) : new Set<string>();
  });

  const toggleNode = (key: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  // First unmastered topic on the student's current-grade mathematics route.
  const nextTopic = useMemo(
    () => topicsForGrade(currentGrade, ["mathematics"]).find((t) => !mastered.has(t.id)),
    [currentGrade, mastered],
  );
  const gradeMathCount = useMemo(
    () => topicsForGrade(currentGrade, ["mathematics"]).length,
    [currentGrade],
  );

  const statusFor = (topicId: string): TopicStatus =>
    mastered.has(topicId) ? "mastered" : seen.has(topicId) ? "seen" : "new";

  const renderNode = (node: ResolvedNode) => {
    const isCurrent = node.key === currentNodeKey;
    const masteredCount = node.topics.filter((t) => mastered.has(t.id)).length;
    const pct = node.topics.length ? Math.round((masteredCount / node.topics.length) * 100) : 0;
    const nodeSub = [
      `Grade ${node.grade}`,
      node.note ?? "",
      node.topics.length > 0 ? `${masteredCount}/${node.topics.length} mastered` : "",
    ]
      .filter(Boolean)
      .join(" · ");

    if (node.topics.length === 0) {
      return (
        <article
          className="mp-node mp-node--coming"
          aria-current={isCurrent ? "step" : undefined}
          aria-label={`${node.code} ${node.courseName}, coming in the full pathway`}
        >
          <div className="mp-node-static">
            <span className="mp-code mp-code--muted">{node.code}</span>
            <span className="mp-node-meta">
              <span className="mp-node-name">{node.courseName}</span>
              <span className="mp-node-sub">{nodeSub}</span>
            </span>
            {isCurrent && <span className="mp-current-chip">You are here</span>}
          </div>
          <p className="mp-coming">Coming in the full pathway</p>
        </article>
      );
    }

    const isExpanded = expanded.has(node.key);
    return (
      <article
        className={`mp-node${isCurrent ? " mp-node--current" : ""}`}
        aria-current={isCurrent ? "step" : undefined}
      >
        <h3 className="mp-node-heading">
          <button
            type="button"
            className="mp-node-head"
            aria-expanded={isExpanded}
            aria-label={`${node.code} — ${node.courseName}, Grade ${node.grade}. ${masteredCount} of ${node.topics.length} topics mastered${isCurrent ? ", your current grade" : ""}`}
            onClick={() => toggleNode(node.key)}
          >
            <span className="mp-code">{node.code}</span>
            <span className="mp-node-meta">
              <span className="mp-node-name">{node.courseName}</span>
              <span className="mp-node-sub">{nodeSub}</span>
            </span>
            {isCurrent && <span className="mp-current-chip">You are here</span>}
            <span className="mp-chevron" aria-hidden="true">{isExpanded ? "⌄" : "›"}</span>
          </button>
        </h3>
        <div className="mp-progress-wrap">
          <div
            className="mp-progress"
            role="progressbar"
            aria-label={`${node.code} progress`}
            aria-valuemin={0}
            aria-valuemax={node.topics.length}
            aria-valuenow={masteredCount}
          >
            <div className="mp-progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
        {isExpanded && (
          <ul className="mp-topic-list">
            {node.topics.map((t) => {
              const status = statusFor(t.id);
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    className="mp-topic"
                    onClick={() => go("lesson", { topicId: t.id })}
                  >
                    <span className={`mp-dot mp-dot--${status}`} aria-hidden="true" />
                    <span className="mp-topic-title">
                      {t.title}
                      <span className="mp-sr-only"> ({STATUS_LABEL[status]})</span>
                    </span>
                    <span className="mp-unit-chip">{t.unit ?? "Core topics"}</span>
                    <span className="mp-topic-arrow" aria-hidden="true">›</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </article>
    );
  };

  const renderBranchStep = (label: string, nodes: ResolvedNode[]) => (
    <li className="mp-chain-item">
      <span className="mp-connector-v" aria-hidden="true" />
      <p className="mp-branch-label">{label}</p>
      <div className="mp-branch-row">
        {nodes.map((node) => (
          <div key={node.key}>{renderNode(node)}</div>
        ))}
      </div>
    </li>
  );

  return (
    <div className="mp-root">
      <header className="mp-header">
        <div>
          <p className="eyebrow">Ontario Mathematics · Grades 7–12</p>
          <h1 className="h1" style={{ marginTop: 6 }}>Mathematics — your route to Grade 12</h1>
          <p className="lead" style={{ marginTop: 8 }}>
            One map, two pathways. Grades 7–9 are shared by everyone; after that, follow the
            university route or the applied &amp; college route — or peek at both. Tap any course
            to see its topics, and tap a topic to jump straight into its lesson.
          </p>
        </div>
        <span className="mp-grade-chip" aria-label={`Your current grade is Grade ${currentGrade}`}>
          Grade {currentGrade}
        </span>
      </header>

      <section className="mp-next" aria-label="Your next step">
        <div className="mp-next-text">
          <p className="eyebrow">Grade {currentGrade} · Mathematics</p>
          <h2 className="mp-next-title">Your next step</h2>
          {nextTopic ? (
            <>
              <p className="mp-next-topic">
                <strong>{nextTopic.title}</strong>
                {nextTopic.course ? <span className="small"> · {nextTopic.course}</span> : null}
                {nextTopic.unit ? <span className="small"> · {nextTopic.unit}</span> : null}
              </p>
              <p className="small">The first topic on your Grade {currentGrade} route you haven’t mastered yet.</p>
            </>
          ) : (
            <p className="mp-next-topic">
              <strong>You’ve mastered every Grade {currentGrade} math topic here</strong>
              <span className="small"> · {gradeMathCount} topics exam-ready — time to look further along the route.</span>
            </p>
          )}
        </div>
        {nextTopic ? (
          <button type="button" className="btn" onClick={() => go("lesson", { topicId: nextTopic.id })}>
            Start lesson <IconArrow />
          </button>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={() => go("syllabus")}>
            Open the syllabus <IconArrow />
          </button>
        )}
      </section>

      <div className="mp-legend" aria-label="Topic status legend">
        <span className="mp-legend-item"><span className="mp-dot mp-dot--mastered" aria-hidden="true" /> Mastered</span>
        <span className="mp-legend-item"><span className="mp-dot mp-dot--seen" aria-hidden="true" /> Seen</span>
        <span className="mp-legend-item"><span className="mp-dot mp-dot--new" aria-hidden="true" /> New</span>
        <span className="mp-legend-note small">A topic is mastered when you score 80%+ on its quiz.</span>
      </div>

      <nav aria-label="Mathematics course routes">
        <section className="mp-shared" aria-label="Shared foundation, Grades 7 to 9">
          <h2 className="mp-section-title">Shared foundation</h2>
          <p className="small">Grades 7–9 — everyone travels this stretch together.</p>
          <ol className="mp-shared-chain">
            {SHARED_NODES.map((node, i) => (
              <li key={node.key} className="mp-shared-item">
                {renderNode(node)}
                {i < SHARED_NODES.length - 1 && <span className="mp-connector-h" aria-hidden="true" />}
              </li>
            ))}
          </ol>
        </section>

        <p className="mp-junction">
          After Grade 9 the route splits into two pathways. Switching later is normal — pick the
          one that fits where you’re headed.
        </p>

        <div className="mp-routes">
          <section className="mp-route" aria-label="University route">
            <h2 className="mp-section-title">University route</h2>
            <p className="small">Academic Grades 10–12 → Advanced Functions → Grade 12 branches.</p>
            <ol className="mp-chain">
              {UNIVERSITY_MAIN_NODES.map((node, i) => (
                <li key={node.key} className="mp-chain-item">
                  {renderNode(node)}
                  {i < UNIVERSITY_MAIN_NODES.length - 1 && (
                    <span className="mp-connector-v" aria-hidden="true" />
                  )}
                </li>
              ))}
              {renderBranchStep("Grade 12 branches after MHF4U", UNIVERSITY_G12_NODES)}
            </ol>
          </section>

          <section className="mp-route" aria-label="Applied and college route">
            <h2 className="mp-section-title">Applied &amp; college route</h2>
            <p className="small">Applied Grade 10 → college or workplace preparation in Grades 11–12.</p>
            <ol className="mp-chain">
              {APPLIED_MAIN_NODES.map((node) => (
                <li key={node.key} className="mp-chain-item">
                  {renderNode(node)}
                </li>
              ))}
              {renderBranchStep("Grade 11 branches", APPLIED_G11_NODES)}
              {renderBranchStep("Grade 12 destinations", APPLIED_G12_NODES)}
            </ol>
          </section>
        </div>
      </nav>
    </div>
  );
}
