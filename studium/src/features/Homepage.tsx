import {
  lazy, Suspense, useEffect, useMemo, useRef, useState,
  type CSSProperties, type FormEvent, type MouseEvent as ReactMouseEvent, type ReactNode,
} from "react";
import {
  AnimatePresence, MotionConfig, motion, useInView,
  useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, useVelocity,
  type MotionValue, type Variants,
} from "framer-motion";
import { QUESTIONS, SEED_CARDS, SUBJECTS, TOPICS, topicGrade } from "../data/curriculum";
import {
  IconArrow, IconBookmark, IconCards, IconChat, IconCheck, IconChevronDown, IconClock,
  IconClose, IconFlame, IconGlobe, IconMenu, IconPath, IconPlay, IconQuiz, IconSearch,
  IconTarget, IconTrophy,
} from "../components/icons";
import "./homepage.css";
import "./homepage-motion.css";
const HeroScene3D = lazy(() => import("./HeroScene3D").then((m) => ({ default: m.HeroScene3D }))); // three.js splits into the homepage-only chunk

/* ================================================================== */
/*  Studium public homepage — heavy motion edition.                   */
/*  Motion: springs everywhere (no linear easing on UI), parallax +   */
/*  tilt via motion values (never per-frame setState), scroll-linked  */
/*  stacking + horizontal-pinned sections, layout-animated filtering. */
/*  All perpetual/continuous animation lives in isolated leaf         */
/*  components below; the page shell stays static layout + props.     */
/* ================================================================== */

type EnterFn = (topicId?: string) => void;

const spring = { type: "spring", stiffness: 110, damping: 19 } as const;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 42 },
  show: (d: number = 0) => ({
    opacity: 1, y: 0,
    transition: { ...spring, delay: d },
  }),
};

const COURSE_CODES = [
  "MTH1W", "SNC1W", "ENG1W", "CHC1W", "CGC1W", "MPM2D", "MFM2P", "ICS2O",
  "MCR3U", "MCF3M", "MBF3C", "SPH3U", "SPH4U", "SCH3U", "SCH4U", "BIO3U",
  "ICS4U", "MHF4U", "MCV4U", "MDM4U", "ENG4U", "CHY4U",
];

function courseCodeOf(subjectId: string): string | undefined {
  const t = TOPICS.find((x) => x.subjectId === subjectId && x.course && /^[A-Z]{3}\d/.test(x.course));
  return t?.course?.split(/\s[-—]\s/)[0];
}

/* ---------- hooks ---------- */

function useMedia(query: string): boolean {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

/* ---------- isolated perpetual-motion leaf components ---------- */

function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 180, damping: 14, mass: 0.25 });
  const y = useSpring(my, { stiffness: 180, damping: 14, mass: 0.25 });
  const onMove = (e: ReactMouseEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - (r.left + r.width / 2)) * 0.28);
    my.set((e.clientY - (r.top + r.height / 2)) * 0.34);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };
  return (
    <motion.div
      ref={ref} style={{ x, y, display: "inline-block" }}
      onMouseMove={onMove} onMouseLeave={onLeave}
    >
      {children}
    </motion.div>
  );
}

function TypewriterTutor() {
  const lines = [
    "What operation is undoing the +5?",
    "Exactly — now divide both sides by 3.",
    "And what value of x makes both sides equal?",
  ];
  const [text, setText] = useState("");
  useEffect(() => {
    let line = 0;
    let char = 0;
    let deleting = false;
    let timer = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setText(lines[0] ?? "");
      return;
    }
    const tick = () => {
      const current = lines[line] ?? "";
      if (!deleting) {
        char += 1;
        setText(current.slice(0, char));
        if (char === current.length) {
          deleting = true;
          timer = window.setTimeout(tick, 1600);
          return;
        }
        timer = window.setTimeout(tick, 38);
      } else {
        char -= 1;
        setText(current.slice(0, Math.max(0, char)));
        if (char === 0) {
          deleting = false;
          line = (line + 1) % lines.length;
          timer = window.setTimeout(tick, 350);
          return;
        }
        timer = window.setTimeout(tick, 16);
      }
    };
    timer = window.setTimeout(tick, 500);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <p className="lp-bubble lp-bubble--ai" aria-hidden="true">
      <span>{text}</span>
      <span className="lp-caret" />
    </p>
  );
}

function Counter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => `${Math.round(v).toLocaleString()}${suffix}`);
  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const dur = 1400;
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      mv.set(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, mv]);
  return <motion.span ref={ref} className="mono">{rounded}</motion.span>;
}

function FlashcardDemo() {
  const [flipped, setFlipped] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const grade = (label: string, when: string) => {
    setNote(`“${label}” — next review in ${when}. Studium spaces it out with SM-2.`);
    setFlipped(false);
  };
  return (
    <div>
      <button
        type="button"
        className={`lp-flash${flipped ? " is-flipped" : ""}`}
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        aria-label="Flashcard demo. Activate to flip."
      >
        <span className="lp-flash-face lp-flash-front">
          <span className="mono lp-flash-kicker">Mathematics · Fractions</span>
          <span className="lp-flash-q">What is 25% of 80?</span>
          <span className="lp-flash-hint">Tap to reveal</span>
        </span>
        <span className="lp-flash-face lp-flash-back">
          <span className="mono lp-flash-kicker">Answer</span>
          <span className="lp-flash-q">20</span>
          <span className="lp-flash-hint">25% is 1/4 — and 80 ÷ 4 = 20</span>
        </span>
      </button>
      <div className="lp-flash-grades" role="group" aria-label="Grade this card">
        <button type="button" onClick={() => grade("Again", "10 minutes")}>Again</button>
        <button type="button" onClick={() => grade("Good", "1 day")}>Good</button>
        <button type="button" onClick={() => grade("Easy", "4 days")}>Easy</button>
      </div>
      <AnimatePresence>
        {note && (
          <motion.p
            className="lp-flash-note" role="status"
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            transition={spring}
          >
            {note}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function HeatmapMini() {
  const cells = Array.from({ length: 7 * 16 }, (_, i) => {
    const col = Math.floor(i / 7);
    return (col * 5 + (i % 7) * 3) % 4 !== 0;
  });
  return (
    <motion.div
      className="lp-heat" aria-hidden="true"
      initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }}
    >
      {cells.map((on, i) => (
        <motion.span
          key={i} className={on ? "on" : ""}
          variants={{ hidden: { opacity: 0, scale: 0.4 }, show: { opacity: 1, scale: 1 } }}
          transition={{ ...spring, delay: (i % 16) * 0.045 }}
        />
      ))}
    </motion.div>
  );
}

/* spotlight border tracking: writes CSS vars on the element, no re-render */
function spot(e: ReactMouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - r.left}px`);
  el.style.setProperty("--my", `${e.clientY - r.top}px`);
}

/* ---------- hero mock with mouse tilt + scroll parallax ---------- */

function HeroMock({ scrollP }: { scrollP: MotionValue<number> }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 120, damping: 16 });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 120, damping: 16 });
  const mockY = useTransform(scrollP, [0, 1], [0, 56]);
  const floatY = useTransform(scrollP, [0, 1], [0, -44]);
  const ghostX = useTransform(scrollP, [0, 1], [-24, 72]);

  const onMove = (e: ReactMouseEvent) => {
    const r = wrapRef.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const bars = [
    { name: "Mathematics", pct: 68, color: "#0E6B5E" },
    { name: "Science", pct: 54, color: "#3E5C76" },
    { name: "English", pct: 41, color: "#7A4A5E" },
  ];

  return (
    <div
      className="lp-hero-visual"
      ref={wrapRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ perspective: 1200 }}
      aria-hidden="true"
    >
      <motion.span className="lp-ghost-word" style={{ x: ghostX }}>study</motion.span>
      <div className="lp-hero-offset" />
      <motion.div
        className="lp-mock"
        style={{ rotateX, rotateY, y: mockY, transformStyle: "preserve-3d" }}
        initial={{ opacity: 0, y: 60, rotate: 2 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ ...spring, delay: 0.35 }}
      >
        <div className="lp-mock-head">
          <span className="lp-mock-dots"><i /><i /><i /></span>
          <span className="mono">studium · today</span>
          <span className="lp-mock-xp mono">640 XP</span>
        </div>
        <div className="lp-mock-next">
          <div>
            <p className="lp-mock-eyebrow">Next best step</p>
            <p className="lp-mock-next-title">12 flashcards due — five minutes to lock them in</p>
          </div>
          <span className="lp-mock-chip">Review</span>
        </div>
        <div className="lp-mock-ringrow">
          <span className="lp-ring" style={{ "--p": 0.62 } as CSSProperties}>
            <span className="mono">62%</span>
          </span>
          <div className="lp-mock-bars">
            {bars.map((b, i) => (
              <div key={b.name} className="lp-mock-bar-row">
                <span>{b.name}</span>
                <span className="lp-mock-bar">
                  <motion.i
                    style={{ background: b.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${b.pct}%` }}
                    transition={{ ...spring, delay: 0.7 + i * 0.14 }}
                  />
                </span>
                <span className="mono">{b.pct}%</span>
              </div>
            ))}
          </div>
        </div>
        <div className="lp-mock-foot">
          <span><IconFlame /> 12-day streak</span>
          <span><IconQuiz /> Mastery check · 84%</span>
        </div>
      </motion.div>

      <motion.div className="lp-float lp-float-a" style={{ y: floatY }}>
        <span className="lp-float-icon lp-float-icon--amber"><IconTrophy /></span>
        <span><strong>Exam-ready</strong><small>Algebra Foundations · 84%</small></span>
      </motion.div>
      <motion.div className="lp-float lp-float-b" style={{ y: floatY }}>
        <span className="lp-float-icon"><IconChat /></span>
        <span><strong>One small hint, not the answer</strong><small>Tutor · just now</small></span>
      </motion.div>
    </div>
  );
}

/* ---------- sticky stacking steps ---------- */

const STEPS = [
  {
    n: "01",
    title: "Learn it Socratically",
    time: "~4 min · Tutor",
    body: "The tutor teaches with a hint ladder — a nudge, a smaller step, then a worked example you complete. It never hands over the final answer first, and it names the exact misconception when one shows up.",
    variant: "lp-stack-card--light",
  },
  {
    n: "02",
    title: "Prove it, no hints",
    time: "~3 min · Mastery check",
    body: "Fresh questions, plausible wrong answers, and an explanation for every option. Clear 80% across three or more questions and the topic is marked Exam-ready — honestly, not hopefully.",
    variant: "lp-stack-card--tint",
  },
  {
    n: "03",
    title: "Lock it in before it fades",
    time: "~3 min · Spaced repetition",
    body: "Due flashcards resurface right before you'd forget them, scheduled by the real SM-2 algorithm. Tomorrow's session starts with whatever is due — the plan writes itself.",
    variant: "lp-stack-card--dark",
  },
] as const;

function StackCard({
  progress, index, total, step,
}: {
  progress: MotionValue<number>; index: number; total: number;
  step: (typeof STEPS)[number];
}) {
  const targetScale = 1 - (total - 1 - index) * 0.055;
  const scale = useTransform(progress, [index / total, 1], [1, targetScale]);
  return (
    <div className="lp-stack-pin">
      <motion.article className={`lp-stack-card ${step.variant}`} style={{ scale }}>
        <div className="lp-stack-copy">
          <span className="lp-stack-num mono">{step.n}</span>
          <h3>{step.title}</h3>
          <p>{step.body}</p>
          <span className="mono lp-stack-time">{step.time}</span>
        </div>
        <div className="lp-stack-visual" aria-hidden="true">
          {index === 0 && (
            <>
              <p className="lp-bubble lp-bubble--user">Solve 3x + 5 = 20</p>
              <p className="lp-bubble lp-bubble--ai">What undoes the +5?</p>
              <p className="lp-bubble lp-bubble--ai lp-bubble--done"><IconCheck /> Subtract 5 → 3x = 15. Your move.</p>
            </>
          )}
          {index === 1 && (
            <>
              <p className="lp-stack-opt is-wrong"><span>12</span><small>forgot to divide</small></p>
              <p className="lp-stack-opt is-right"><span>5</span><small>correct — because 3 × 5 + 5 = 20</small></p>
              <p className="lp-stack-opt"><span>25</span><small>added instead of subtracting</small></p>
            </>
          )}
          {index === 2 && (
            <>
              <span className="lp-stack-mini-card" style={{ transform: "rotate(-5deg) translateY(10px)" }}>
                <small className="mono">DUE · SCIENCE</small>Why does the Moon shine?
              </span>
              <span className="lp-stack-mini-card is-back" style={{ transform: "rotate(3deg)" }}>
                <small className="mono">NEXT REVIEW · +6 DAYS</small>It reflects sunlight.
              </span>
            </>
          )}
        </div>
      </motion.article>
    </div>
  );
}

/* ---------- kinetic marquee (velocity skew) ---------- */

function KineticMarquee() {
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const skew = useSpring(useTransform(velocity, [-1400, 1400], [-3.5, 3.5]), {
    stiffness: 120, damping: 30,
  });
  const words = ["Study calmly", "Remember deeply", "Prove it"];
  return (
    <motion.div className="lp-bigmarquee" style={{ skewX: skew }} aria-hidden="true">
      <div className="lp-bigmarquee-track">
        {[0, 1].map((dup) => (
          <span key={dup} className="lp-bigmarquee-set">
            {words.map((w, i) => (
              <span key={w} className={i % 2 === 1 ? "lp-outline-text" : ""}>
                {w}<span className="lp-bigmarquee-dot" />
              </span>
            ))}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

/* ---------- page ---------- */

export function Homepage({ onEnter }: { onEnter: EnterFn }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState<string>("all");
  const [visible, setVisible] = useState(9);
  const [saved, setSaved] = useState<ReadonlySet<string>>(new Set());
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [email, setEmail] = useState("");
  const [emailState, setEmailState] = useState<"idle" | "error" | "done">("idle");
  const [scrolled, setScrolled] = useState(false);
  const isDesktop = useMedia("(min-width: 768px)");

  const { scrollY, scrollYProgress } = useScroll();
  const progressScale = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });
  const scrolledRef = useRef(false);
  useMotionValueEvent(scrollY, "change", (v) => {
    const next = v > 48;
    if (next !== scrolledRef.current) {
      scrolledRef.current = next;
      setScrolled(next);
    }
  });

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroP } = useScroll({ target: heroRef, offset: ["start start", "end start"] });

  const stackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: stackP } = useScroll({
    target: stackRef, offset: ["start start", "end end"],
  });

  const hRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: hP } = useScroll({
    target: hRef, offset: ["start start", "end end"],
  });
  const hx = useTransform(hP, [0, 1], ["0vw", "-104vw"]);

  useEffect(() => {
    setVisible(9);
  }, [query, subject]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOPICS.filter((t) => {
      if (subject !== "all" && t.subjectId !== subject) return false;
      if (!q) return true;
      const hay = `${t.title} ${t.blurb} ${t.course ?? ""} ${t.keywords.join(" ")}`.toLowerCase();
      return q.split(/\s+/).every((w) => hay.includes(w));
    });
  }, [query, subject]);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of TOPICS) m.set(t.subjectId, (m.get(t.subjectId) ?? 0) + 1);
    return m;
  }, []);

  const pickSubject = (id: string) => {
    setSubject(id);
    const el = document.getElementById("lp-topics");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  const toggleSaved = (id: string) =>
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const submitEmail = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailState("error");
      return;
    }
    setEmailState("done");
  };

  const navLinks = [
    ["Subjects", "#lp-subjects"],
    ["Topics", "#lp-topics"],
    ["How it works", "#lp-how"],
    ["Features", "#lp-features"],
    ["Library", "#lp-library"],
    ["FAQ", "#lp-faq"],
  ] as const;

  const faqs = [
    {
      q: "Is Studium really free?",
      a: "Yes. The full library — every topic, quiz question and flashcard — runs in your browser with no account and no paywall. If you later add your own AI provider key, that provider bills you; the built-in tutor is always free and works offline.",
    },
    {
      q: "Which grades and courses does it cover?",
      a: "Ontario Grades 7–12 across Mathematics, Science, English, History, Geography and Computer Science & AI — mapped course by course (MTH1W, MPM2D, MCR3U, ICS4U and the rest), with Grade 11–12 pathway electives. Mathematics routes are mirrored for all 13 Canadian jurisdictions.",
    },
    {
      q: "Does the tutor just give me the answer?",
      a: "No — deliberately. The tutor uses a hint ladder: a nudge first, a smaller step next, the full worked solution last. You always take the final step yourself, which is how the understanding actually sticks.",
    },
    {
      q: "How do flashcards know when to show up?",
      a: "Studium uses the real SM-2 spaced-repetition algorithm. Grade a card Again, Hard, Good or Easy and it reschedules the next review — 10 minutes, 1 day, 6 days, then growing intervals — so you revisit each idea right before you'd forget it.",
    },
    {
      q: "Do I need an account, or internet?",
      a: "Neither. Sign-in is optional and studying works fully offline after the first visit. Your cards, plan and progress live only in your browser's local storage, and you can export a backup anytime.",
    },
  ];

  const headlineLine: Variants = {
    hidden: { y: "115%" },
    show: (d: number) => ({ y: "0%", transition: { ...spring, delay: d } }),
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="lp">
        <motion.div className="lp-progress" style={{ scaleX: progressScale }} aria-hidden="true" />
        <a className="lp-skip" href="#lp-main">Skip to main content</a>

        {/* ---------- nav ---------- */}
        <header className={`lp-nav${scrolled ? " lp-nav--scrolled" : ""}`}>
          <div className="lp-nav-in">
            <a className="lp-brand" href="#lp-top" aria-label="Studium home">
              <motion.span
                className="lp-brand-mark" aria-hidden="true"
                whileHover={{ rotate: -8, scale: 1.08 }} transition={spring}
              >
                S
              </motion.span>
              <span className="lp-brand-text">
                <span className="lp-brand-name">Studium</span>
                <span className="lp-brand-tag">Study calmly. Remember deeply.</span>
              </span>
            </a>
            <nav className="lp-links" aria-label="Homepage sections">
              {navLinks.map(([label, href]) => (
                <motion.a key={href} href={href} whileHover={{ y: -1 }} transition={spring}>{label}</motion.a>
              ))}
            </nav>
            <div className="lp-nav-actions">
              <button type="button" className="btn btn-ghost btn-sm lp-login" onClick={() => onEnter()}>Log in</button>
              <Magnetic>
                <button type="button" className="btn btn-sm" onClick={() => onEnter()}>
                  Start free <IconArrow />
                </button>
              </Magnetic>
              <button
                type="button" className="lp-menu-btn"
                aria-expanded={menuOpen} aria-controls="lp-mobile-menu"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                onClick={() => setMenuOpen((o) => !o)}
              >
                {menuOpen ? <IconClose /> : <IconMenu />}
              </button>
            </div>
          </div>
          <AnimatePresence>
            {menuOpen && (
              <motion.nav
                id="lp-mobile-menu" className="lp-mobile-menu" aria-label="Homepage sections"
                initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }} transition={spring}
                style={{ overflow: "hidden" }}
              >
                {navLinks.map(([label, href]) => (
                  <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>
                ))}
                <button type="button" className="btn" onClick={() => onEnter()}>Start free <IconArrow /></button>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        <main id="lp-main">
          {/* ---------- 1 · hero ---------- */}
          <section className="lp-hero" id="lp-top" aria-labelledby="lp-hero-title" ref={heroRef}>
            <div className="lp-blob lp-blob--a" aria-hidden="true" />
            <div className="lp-blob lp-blob--b" aria-hidden="true" />
            <Suspense fallback={null}><HeroScene3D /></Suspense>
            <div className="lp-wrap lp-hero-grid">
              <div className="lp-hero-copy">
                <motion.p
                  className="lp-pill"
                  initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={spring}
                >
                  <span className="lp-pill-dot" aria-hidden="true" />
                  Ontario Grades 7–12 · {TOPICS.length} topics · Works offline
                </motion.p>
                <h1 id="lp-hero-title">
                  <span className="lp-line">
                    <motion.span className="lp-line-in" variants={headlineLine} custom={0.08} initial="hidden" animate="show">
                      Study calmly.
                    </motion.span>
                  </span>
                  <span className="lp-line">
                    <motion.em className="lp-line-in" variants={headlineLine} custom={0.2} initial="hidden" animate="show">
                      <span className="lp-hl">Prove</span> you remember it.
                    </motion.em>
                  </span>
                </h1>
                <motion.p
                  className="lp-hero-sub"
                  initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ ...spring, delay: 0.35 }}
                >
                  Studium is not an answer machine. In ten focused minutes a day it turns a topic
                  you don't get into one you can prove — learn it with a tutor that makes you do
                  the thinking, pass a mastery check, then lock it in with spaced repetition.
                </motion.p>
                <motion.div
                  className="lp-hero-ctas"
                  initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ ...spring, delay: 0.45 }}
                >
                  <Magnetic>
                    <button type="button" className="btn lp-btn-lg" onClick={() => onEnter()}>
                      <IconPlay /> Start a 10-minute session
                    </button>
                  </Magnetic>
                  <a className="btn btn-secondary lp-btn-lg" href="#lp-topics">Browse topics</a>
                </motion.div>
                <motion.div
                  className="lp-hero-proof"
                  initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ ...spring, delay: 0.55 }}
                >
                  <span className="lp-hero-check"><IconCheck /> Free for students</span>
                  <span className="lp-hero-check"><IconCheck /> No account needed</span>
                  <span className="lp-hero-check"><IconCheck /> Works offline</span>
                </motion.div>
                <motion.dl
                  className="lp-hero-stats"
                  initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ ...spring, delay: 0.65 }}
                >
                  <div><dt><Counter value={TOPICS.length} /></dt><dd>topics mapped to Ontario courses</dd></div>
                  <div><dt><Counter value={QUESTIONS.length} /></dt><dd>quiz questions with explanations</dd></div>
                  <div><dt><Counter value={SEED_CARDS.length} /></dt><dd>flashcards, growing on their own</dd></div>
                </motion.dl>
              </div>
              <HeroMock scrollP={heroP} />
            </div>
          </section>

          {/* ---------- 2 · course-code marquee ---------- */}
          <section className="lp-marquee-wrap" aria-label="Ontario course codes covered">
            <p className="lp-marquee-label">Mapped to the courses<br />you actually take</p>
            <div className="lp-marquee" aria-hidden="true">
              <div className="lp-marquee-track">
                {[0, 1].map((dup) => (
                  <span key={dup} className="lp-marquee-set">
                    {COURSE_CODES.map((c) => (
                      <span key={c} className="lp-marquee-code mono">{c}</span>
                    ))}
                  </span>
                ))}
              </div>
            </div>
            <p className="lp-sr">Course codes include MTH1W, SNC1W, ENG1W, MPM2D, MCR3U, SPH3U, SCH4U, ICS4U, MHF4U and MCV4U.</p>
          </section>

          {/* ---------- 3 · subjects ---------- */}
          <section className="lp-section lp-wrap" id="lp-subjects" aria-labelledby="lp-subjects-title">
            <div className="lp-section-head">
              <span className="lp-ghost-num" aria-hidden="true">01</span>
              <motion.div variants={fadeUp} custom={0} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
                <p className="eyebrow">Six subjects, one plan</p>
                <h2 id="lp-subjects-title">Pick a subject.<br />We'll pace the rest.</h2>
                <p>Every topic is placed in your grade's course, ordered by what it builds on — so a Tuesday session is never a random pile of homework.</p>
              </motion.div>
            </div>
            <div className="lp-subject-grid">
              {SUBJECTS.map((s, i) => {
                const code = courseCodeOf(s.id);
                const preview = TOPICS.filter((t) => t.subjectId === s.id).slice(0, 3);
                return (
                  <motion.button
                    key={s.id}
                    type="button"
                    className={`lp-subject lp-spot${i === 0 ? " lp-subject--feature" : ""}`}
                    style={{ borderLeftColor: s.color }}
                    onClick={() => pickSubject(s.id)}
                    onMouseMove={spot}
                    aria-label={`Browse ${s.name} topics`}
                    variants={fadeUp} custom={i * 0.08}
                    initial="hidden" whileInView="show"
                    viewport={{ once: true, margin: "-60px" }}
                    whileHover={{ y: -5 }}
                    whileTap={{ scale: 0.99 }}
                    transition={spring}
                  >
                    <span className="lp-subject-top">
                      <span className="lp-subject-dot" style={{ background: s.color }} aria-hidden="true" />
                      <span className="lp-subject-name">{s.name}</span>
                      {code && <span className="mono lp-subject-code">{code}</span>}
                    </span>
                    <span className="lp-subject-count mono">{counts.get(s.id) ?? 0} topics</span>
                    {i === 0 && (
                      <span className="lp-subject-preview">
                        {preview.map((t) => <span key={t.id}>{t.title}</span>)}
                        <span className="lp-subject-more">+ {(counts.get(s.id) ?? 0) - preview.length} more in the library</span>
                      </span>
                    )}
                    <span className="lp-subject-cta">Explore <IconArrow /></span>
                  </motion.button>
                );
              })}
            </div>
          </section>

          {/* ---------- 4 · topic discovery ---------- */}
          <section className="lp-section lp-band" id="lp-topics" aria-labelledby="lp-topics-title">
            <div className="lp-wrap">
              <div className="lp-section-head">
                <span className="lp-ghost-num" aria-hidden="true">02</span>
                <motion.div variants={fadeUp} custom={0} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
                  <p className="eyebrow">The library, live</p>
                  <h2 id="lp-topics-title">Try the catalogue.<br />Every card opens a real lesson.</h2>
                </motion.div>
              </div>

              <motion.div
                className="lp-discovery"
                variants={fadeUp} custom={0.1} initial="hidden" whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
              >
                <div className="lp-search">
                  <label htmlFor="lp-topic-search">Search topics</label>
                  <div className="lp-search-box">
                    <IconSearch />
                    <input
                      id="lp-topic-search" type="search" value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Try “pythagoras”, “photosynthesis”, “essay”…"
                      autoComplete="off"
                    />
                    {query && (
                      <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><IconClose /></button>
                    )}
                  </div>
                </div>
                <div className="lp-chips" role="group" aria-label="Filter by subject">
                  <button
                    type="button" className={`chip${subject === "all" ? " selected" : ""}`}
                    aria-pressed={subject === "all"} onClick={() => setSubject("all")}
                  >
                    All subjects
                  </button>
                  {SUBJECTS.map((s) => (
                    <button
                      key={s.id} type="button"
                      className={`chip${subject === s.id ? " selected" : ""}`}
                      aria-pressed={subject === s.id} onClick={() => setSubject(s.id)}
                    >
                      <span className="lp-chip-dot" style={{ background: s.color }} aria-hidden="true" />
                      {s.name}
                    </button>
                  ))}
                </div>
                <p className="lp-results mono" role="status">
                  {filtered.length} topic{filtered.length === 1 ? "" : "s"}
                  {saved.size > 0 ? ` · ${saved.size} bookmarked` : ""}
                </p>
              </motion.div>

              {filtered.length === 0 ? (
                <motion.div
                  className="lp-empty"
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={spring}
                >
                  <span className="lp-empty-icon"><IconSearch /></span>
                  <h3>Nothing matches “{query}”{subject !== "all" ? ` in ${SUBJECTS.find((s) => s.id === subject)?.name}` : ""} yet</h3>
                  <p>The library grows course by course. Try a shorter word — or clear the filters and browse everything.</p>
                  <button
                    type="button" className="btn btn-secondary"
                    onClick={() => { setQuery(""); setSubject("all"); }}
                  >
                    Clear search &amp; filters
                  </button>
                </motion.div>
              ) : (
                <>
                  <motion.div className="lp-topic-grid" layout>
                    <AnimatePresence mode="popLayout">
                      {filtered.slice(0, visible).map((t, i) => {
                        const subj = SUBJECTS.find((s) => s.id === t.subjectId);
                        const isSaved = saved.has(t.id);
                        return (
                          <motion.article
                            key={t.id}
                            layout
                            className="lp-topic lp-spot"
                            style={{ borderTopColor: subj?.color ?? "var(--primary)" }}
                            onMouseMove={spot}
                            initial={{ opacity: 0, scale: 0.92, y: 24 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 12 }}
                            transition={{ ...spring, delay: Math.min(i * 0.04, 0.32) }}
                            whileHover={{ y: -4 }}
                          >
                            <div className="lp-topic-meta">
                              <span className="lp-topic-subject mono" style={{ color: subj?.color }}>{subj?.name}</span>
                              <span className="mono">Gr. {topicGrade(t)} · {t.level}</span>
                              <motion.button
                                type="button"
                                className={`lp-bookmark${isSaved ? " is-saved" : ""}`}
                                onClick={() => toggleSaved(t.id)}
                                aria-pressed={isSaved}
                                aria-label={isSaved ? `Remove ${t.title} bookmark` : `Bookmark ${t.title}`}
                                whileTap={{ scale: 0.82, rotate: -8 }}
                                transition={spring}
                              >
                                <IconBookmark />
                              </motion.button>
                            </div>
                            <h3>{t.title}</h3>
                            <p>{t.blurb}</p>
                            <div className="lp-topic-foot">
                              <span className="mono">{t.steps.length} steps</span>
                              <button type="button" className="lp-topic-start" onClick={() => onEnter(t.id)}>
                                Start lesson <IconArrow />
                              </button>
                            </div>
                          </motion.article>
                        );
                      })}
                    </AnimatePresence>
                  </motion.div>
                  {visible < filtered.length && (
                    <div className="lp-more">
                      <button type="button" className="btn btn-secondary" onClick={() => setVisible((v) => v + 9)}>
                        Show {Math.min(9, filtered.length - visible)} more topics
                      </button>
                      <span className="small">Showing {Math.min(visible, filtered.length)} of {filtered.length}</span>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          {/* ---------- 5 · how it works (sticky stack) ---------- */}
          <section className="lp-section lp-wrap" id="lp-how" aria-labelledby="lp-how-title">
            <div className="lp-section-head">
              <span className="lp-ghost-num" aria-hidden="true">03</span>
              <motion.div variants={fadeUp} custom={0} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
                <p className="eyebrow">The daily loop</p>
                <h2 id="lp-how-title">Ten minutes. Three moves.<br />Nothing left vague.</h2>
                <p>Rereading feels like studying and mostly isn't. Studium replaces it with the techniques that hold up: retrieval practice, fading worked examples, and spaced review.</p>
              </motion.div>
            </div>
            <div className="lp-stack" ref={stackRef}>
              {STEPS.map((step, i) => (
                <StackCard key={step.n} progress={stackP} index={i} total={STEPS.length} step={step} />
              ))}
            </div>
            <motion.div
              className="lp-how-cta"
              variants={fadeUp} custom={0} initial="hidden" whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
            >
              <Magnetic>
                <button type="button" className="btn lp-btn-lg" onClick={() => onEnter()}>
                  Begin today's loop <IconArrow />
                </button>
              </Magnetic>
              <span className="mono">10 min · offline · free</span>
            </motion.div>
          </section>

          {/* ---------- 6 · bento features ---------- */}
          <section className="lp-band lp-band--deep" id="lp-features" aria-labelledby="lp-features-title">
            <div className="lp-wrap lp-section">
              <div className="lp-section-head">
                <span className="lp-ghost-num" aria-hidden="true">04</span>
                <motion.div variants={fadeUp} custom={0} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
                  <p className="eyebrow">Under the hood</p>
                  <h2 id="lp-features-title">Built like a tutor,<br />not a homework machine.</h2>
                </motion.div>
              </div>

              <div className="lp-bento">
                <motion.article
                  className="lp-tile lp-tile--tutor lp-spot" onMouseMove={spot}
                  variants={fadeUp} custom={0} initial="hidden" whileInView="show"
                  viewport={{ once: true, margin: "-60px" }} whileHover={{ y: -4 }} transition={spring}
                >
                  <div className="lp-tile-head">
                    <span className="lp-tile-icon"><IconChat /></span>
                    <h3>AI tutor with a hint ladder</h3>
                  </div>
                  <div className="lp-chatmock">
                    <p className="lp-bubble lp-bubble--user">Solve 3x + 5 = 20 — what's x?</p>
                    <TypewriterTutor />
                    <p className="lp-bubble lp-bubble--user">Subtract 5 from both sides?</p>
                    <p className="lp-bubble lp-bubble--ai lp-bubble--done">
                      <IconCheck /> Exactly — 3x = 15. Your turn: what's the undoing step now?
                    </p>
                  </div>
                  <p className="lp-tile-note">Step-by-step help that fades as you improve. Works fully offline; bring your own API key only if you want a frontier model.</p>
                </motion.article>

                <motion.article
                  className="lp-tile lp-spot" onMouseMove={spot}
                  variants={fadeUp} custom={0.09} initial="hidden" whileInView="show"
                  viewport={{ once: true, margin: "-60px" }} whileHover={{ y: -4 }} transition={spring}
                >
                  <div className="lp-tile-head">
                    <span className="lp-tile-icon"><IconCards /></span>
                    <h3>Flashcards that schedule themselves</h3>
                  </div>
                  <p className="lp-tile-note lp-tile-note--top">Real SM-2 intervals — try flipping and grading this one.</p>
                  <FlashcardDemo />
                </motion.article>

                <motion.article
                  className="lp-tile lp-spot" onMouseMove={spot}
                  variants={fadeUp} custom={0.16} initial="hidden" whileInView="show"
                  viewport={{ once: true, margin: "-60px" }} whileHover={{ y: -4 }} transition={spring}
                >
                  <div className="lp-tile-head">
                    <span className="lp-tile-icon"><IconPath /></span>
                    <h3>A plan that respects your week</h3>
                  </div>
                  <div className="lp-week" aria-hidden="true">
                    {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                      <motion.span
                        key={i}
                        className={i === 6 ? "lp-week-rest" : i < 4 ? "lp-week-done" : ""}
                        initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }} transition={{ ...spring, delay: i * 0.06 }}
                      >
                        <b>{d}</b><small>{i === 6 ? "light" : i < 4 ? "done" : "20m"}</small>
                      </motion.span>
                    ))}
                  </div>
                  <p className="lp-tile-note">New topic, practice next day, reviews at +3/+7/+14 — and a light Sunday. Pick a grade, subjects and a target date; the walk through the syllabus is automatic.</p>
                </motion.article>

                <motion.article
                  className="lp-tile lp-spot" onMouseMove={spot}
                  variants={fadeUp} custom={0.24} initial="hidden" whileInView="show"
                  viewport={{ once: true, margin: "-60px" }} whileHover={{ y: -4 }} transition={spring}
                >
                  <div className="lp-tile-head">
                    <span className="lp-tile-icon"><IconTarget /></span>
                    <h3>Progress you can point at</h3>
                  </div>
                  <HeatmapMini />
                  <p className="lp-tile-note">Twelve weeks of showing up, mastery per subject, trouble spots by name. Streaks without guilt mechanics — a missed day pauses your current streak, but your longest streak, XP and mastery stay.</p>
                </motion.article>

                <motion.article
                  className="lp-tile lp-tile--wide lp-spot" onMouseMove={spot}
                  variants={fadeUp} custom={0.3} initial="hidden" whileInView="show"
                  viewport={{ once: true, margin: "-60px" }} whileHover={{ y: -4 }} transition={spring}
                >
                  <div className="lp-tile-head">
                    <span className="lp-tile-icon"><IconClock /></span>
                    <h3>Focus timer &amp; placement check</h3>
                  </div>
                  <div className="lp-focusrow">
                    <span className="lp-focus-ring mono" aria-hidden="true">25:00</span>
                    <p className="lp-tile-note">
                      Timestamp-based Pomodoro that stays honest across background tabs (15 / 25 / 50).
                      Not sure where to start? A 12-question placement check reads your readiness per
                      subject and picks lesson one for you.
                    </p>
                  </div>
                </motion.article>
              </div>
            </div>
          </section>

          {/* ---------- 7 · inside the library (dark, real numbers only) ---------- */}
          <section className="lp-proof" id="lp-library" aria-labelledby="lp-proof-title">
            <span className="lp-proof-ghost mono" aria-hidden="true">215+</span>
            <div className="lp-wrap">
              <motion.div
                className="lp-proof-head"
                variants={fadeUp} custom={0} initial="hidden" whileInView="show"
                viewport={{ once: true, margin: "-80px" }}
              >
                <p className="eyebrow lp-eyebrow--dark">Inside the library</p>
                <h2 id="lp-proof-title">Counted from the catalogue,<br />not invented for this page.</h2>
                <p className="lp-proof-lead">
                  Every figure below is computed live from Studium's own curriculum data —
                  the same topics, questions and flashcards the app serves. Open any topic
                  above and count for yourself.
                </p>
              </motion.div>
              <motion.dl
                className="lp-proof-stats" aria-label="Library size"
                variants={fadeUp} custom={0.1} initial="hidden" whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
              >
                <div><dt><Counter value={TOPICS.length} suffix="+" /></dt><dd>topics, Grades 7–12</dd></div>
                <div><dt><Counter value={QUESTIONS.length} /></dt><dd>questions that explain the why</dd></div>
                <div><dt><Counter value={SEED_CARDS.length} /></dt><dd>seed flashcards, SM-2 scheduled</dd></div>
                <div><dt className="mono">13</dt><dd>Canadian jurisdictions mapped for mathematics</dd></div>
              </motion.dl>
              <motion.ul
                className="lp-library-subjects" aria-label="Topics per subject"
                variants={fadeUp} custom={0.18} initial="hidden" whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
              >
                {SUBJECTS.map((s) => (
                  <li key={s.id}>
                    <span className="lp-chip-dot" style={{ background: s.color }} aria-hidden="true" />
                    {s.name}
                    <span className="mono">{counts.get(s.id) ?? 0} topics</span>
                  </li>
                ))}
              </motion.ul>
            </div>
          </section>

          {/* ---------- 8 · pathways (pinned horizontal) ---------- */}
          <section aria-labelledby="lp-paths-title">
            <div className="lp-hscroll" ref={hRef}>
              <div className="lp-hscroll-sticky">
                <motion.div className="lp-htrack" style={isDesktop ? { x: hx } : undefined}>
                  <div className="lp-hpanel lp-hpanel--intro">
                    <p className="eyebrow">Ontario pathways</p>
                    <h2 id="lp-paths-title">From Grade 7 fractions to Grade 12 calculus.</h2>
                    <p>Scroll — the road bends sideways, the way a school career does. {isDesktop ? "Keep scrolling." : ""}</p>
                    <span className="lp-hscroll-hint mono" aria-hidden="true">{isDesktop ? "scroll →" : ""}</span>
                  </div>

                  <article className="lp-hpanel lp-hpanel--photo lp-spot" onMouseMove={spot}>
                    <div className="lp-hpanel-photo" aria-hidden="true">
                      <img src="https://picsum.photos/seed/studium-desk/900/620" alt="" loading="lazy" />
                      <span className="mono">est. 10 min / day</span>
                    </div>
                    <p className="mono lp-path-stage">Grades 7–9 · The foundation</p>
                    <h3>One shared road before the split</h3>
                    <p>Junior mathematics, science and English sequenced by prerequisite — financial literacy and coding woven in — so Grade 9 de-streamed courses (MTH1W, SNC1W, ENG1W) start from solid ground.</p>
                    <div className="lp-path-codes mono" aria-hidden="true">
                      <span>MTH1W</span><span>SNC1W</span><span>ENG1W</span><span>CHC1W</span><span>CGC1W</span>
                    </div>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => onEnter("math-fractions-ratios-percentages")}>
                      Try a Grade 7 lesson <IconArrow />
                    </button>
                  </article>

                  <article className="lp-hpanel lp-spot" onMouseMove={spot}>
                    <p className="mono lp-path-stage">Grades 10–11 · Senior courses</p>
                    <h3>Prerequisites, respected</h3>
                    <p>MPM2D before MCR3U. SPH3U before SPH4U. The path unlocks in the order the curriculum does — no jumping into functions before linear relations hold.</p>
                    <div className="lp-path-codes mono" aria-hidden="true">
                      <span>MPM2D</span><span>MFM2P</span><span>ICS2O</span><span>SCH3U</span>
                    </div>
                    <span className="lp-hpanel-num" aria-hidden="true">10–11</span>
                  </article>

                  <article className="lp-hpanel lp-hpanel--dark lp-spot" onMouseMove={spot}>
                    <p className="mono lp-path-stage lp-eyebrow--dark">Grade 12 · University &amp; college routes</p>
                    <h3>Pick a destination, not just a course</h3>
                    <p>Advanced functions, calculus, data management, chemistry, physics, biology — each route ends with a mock test the day before your target date.</p>
                    <div className="lp-path-codes lp-path-codes--dark mono" aria-hidden="true">
                      <span>MHF4U</span><span>MCV4U</span><span>MDM4U</span><span>ICS4U</span>
                    </div>
                    <span className="lp-hpanel-num" aria-hidden="true">12</span>
                  </article>

                  <div className="lp-hpanel lp-hpanel--end">
                    <Magnetic>
                      <button type="button" className="btn lp-btn-lg" onClick={() => onEnter()}>
                        Find my road <IconArrow />
                      </button>
                    </Magnetic>
                    <p className="mono">placement check · 12 questions</p>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          <KineticMarquee />

          {/* ---------- 9 · FAQ + final CTA ---------- */}
          <section className="lp-section lp-wrap lp-faq" id="lp-faq" aria-labelledby="lp-faq-title">
            <div className="lp-faq-grid">
              <motion.div
                className="lp-section-head"
                variants={fadeUp} custom={0} initial="hidden" whileInView="show"
                viewport={{ once: true, margin: "-80px" }}
              >
                <span className="lp-ghost-num" aria-hidden="true">05</span>
                <p className="eyebrow">Straight answers</p>
                <h2 id="lp-faq-title">Questions students<br />actually ask.</h2>
              </motion.div>
              <motion.div
                className="lp-faq-list"
                variants={fadeUp} custom={0.1} initial="hidden" whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
              >
                {faqs.map((f, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={f.q} className="lp-faq-item">
                      <h3>
                        <button
                          type="button" aria-expanded={open}
                          aria-controls={`lp-faq-panel-${i}`} id={`lp-faq-btn-${i}`}
                          onClick={() => setOpenFaq(open ? null : i)}
                        >
                          {f.q}
                          <motion.span
                            animate={{ rotate: open ? 180 : 0 }} transition={spring}
                            style={{ display: "grid", placeItems: "center", flex: "0 0 auto" }}
                          >
                            <IconChevronDown />
                          </motion.span>
                        </button>
                      </h3>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            id={`lp-faq-panel-${i}`} role="region" aria-labelledby={`lp-faq-btn-${i}`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={spring}
                            style={{ overflow: "hidden" }}
                          >
                            <p>{f.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </motion.div>
            </div>

            <motion.div
              className="lp-cta"
              initial={{ opacity: 0, y: 56, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={spring}
            >
              <div className="lp-cta-copy">
                <p className="eyebrow lp-eyebrow--dark">Start today, free</p>
                <h2>Ten minutes today beats<br />an hour tomorrow.</h2>
                <p>Pick your grade and courses, take the placement check, and Studium plans the rest. No account, no ads — your data stays on your device.</p>
              </div>
              {emailState === "done" ? (
                <motion.p
                  className="lp-cta-done" role="status"
                  initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}
                >
                  <IconCheck /> You're in — open Studium and your first lesson is waiting.
                </motion.p>
              ) : (
                <form className="lp-cta-form" onSubmit={submitEmail} noValidate>
                  <div className="lp-cta-field">
                    <label htmlFor="lp-cta-email">Get the launch link by email</label>
                    <input
                      id="lp-cta-email" type="email" value={email}
                      onChange={(e) => { setEmail(e.target.value); setEmailState("idle"); }}
                      placeholder="you@school.ca"
                      aria-invalid={emailState === "error"}
                      aria-describedby={emailState === "error" ? "lp-cta-error" : undefined}
                    />
                    <AnimatePresence>
                      {emailState === "error" && (
                        <motion.p
                          className="lp-cta-error" id="lp-cta-error" role="alert"
                          initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                          transition={spring}
                        >
                          That email looks incomplete — check for an “@” and a domain.
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <Magnetic>
                    <button type="submit" className="btn lp-btn-amber">Email me the link</button>
                  </Magnetic>
                  <button type="button" className="lp-cta-direct" onClick={() => onEnter()}>
                    or start right now in your browser <IconArrow />
                  </button>
                </form>
              )}
            </motion.div>
          </section>
        </main>

        {/* ---------- footer ---------- */}
        <footer className="lp-footer">
          <div className="lp-wrap lp-footer-grid">
            <div className="lp-footer-brand">
              <a className="lp-brand" href="#lp-top" aria-label="Studium home">
                <span className="lp-brand-mark" aria-hidden="true">S</span>
                <span className="lp-brand-name">Studium</span>
              </a>
              <p>Study calmly. Remember deeply. A local-first AI tutor for Ontario Grades 7–12 — lessons, mastery checks and SM-2 flashcards in ten minutes a day.</p>
              <p className="lp-footer-local"><IconGlobe /> No accounts, no tracking. Your cards, plan and progress live only in your browser.</p>
            </div>
            <nav aria-label="Product">
              <h3>Product</h3>
              <a href="#lp-subjects">Subjects</a>
              <a href="#lp-topics">Topic library</a>
              <a href="#lp-how">How it works</a>
              <a href="#lp-features">Features</a>
            </nav>
            <nav aria-label="Students">
              <h3>Students</h3>
              <a href="#lp-library">Inside the library</a>
              <a href="#lp-faq">FAQ</a>
              <button type="button" onClick={() => onEnter()}>Start a lesson</button>
              <button type="button" onClick={() => onEnter("math-algebra-foundations")}>Try Algebra Foundations</button>
            </nav>
            <div>
              <h3>The library</h3>
              <p className="mono lp-footer-nums">
                {TOPICS.length} topics · {QUESTIONS.length} questions<br />
                {SEED_CARDS.length} flashcards · 6 subjects
              </p>
              <button type="button" className="btn btn-sm lp-footer-cta" onClick={() => onEnter()}>
                Open Studium <IconArrow />
              </button>
            </div>
          </div>
          <div className="lp-wrap lp-footer-base">
            <p>© {new Date().getFullYear()} Studium. Built for students, grades 7–12.</p>
            <p className="mono">Offline-first · Works after first load</p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
