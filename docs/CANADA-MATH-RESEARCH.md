# Studium — Mathematics in Canada: Pan-Canadian Research Dossier

**Date:** 13 December 2026 · **Status:** Research + build specification. Companion to
`CANADA-MATH-LESSON-PLANS.md` (the lesson plans) and `src/data/canada-math.ts` (former machine-readable
registry). Ontario Grades 7–12 was researched separately and remains authoritative for Ontario
(`MATH-RESEARCH.md`, `MATH-PATHWAY.md`, `MATH-ASSESSMENT.md`) — this dossier covers **all 13
Canadian jurisdictions, Kindergarten–Grade 12**, and shows how they map onto one teachable spine.

**Paraphrase rule (binding):** every curriculum expectation below is paraphrased in Studium's own
words. No ministry text is reproduced at length. Confirm against the jurisdiction's official
program of studies and the teacher's course outline before teaching to an exam.

**How to read the confidence tags:** ● verified in an official ministry/framework source this pass ·
◐ verified structure, detail varies by board/district or in transition · ○ official source exists —
check before publishing this row to students.

---

## 1. The one fact that shapes the whole product

Education is **provincial/territorial jurisdiction in Canada**. There is no national math
curriculum, no national course catalogue, and no course code that means the same thing in two
provinces by accident. What *does* exist is heavy convergence:

| Framework family | Jurisdictions | Status |
|---|---|---|
| **WNCP Common Curriculum Framework K–9 (2006)** + **Grades 10–12 (2008)** — four K–9 strands (Number; Patterns & Relations; Shape & Space; Statistics & Probability), seven mathematical processes, and three senior pathways (Apprenticeship & Workplace · Foundations · Pre-calculus, with a common Grade 10 course) | AB, MB, SK, NT, NU, YT originally; **Atlantic Canada adopted the same basis** (NS explicitly adopted WNCP K–9 in 2015; NB, PEI, NL senior guides are WNCP-derived with local course names) ● | The transferability spine — a student moving St. John's → Vancouver keeps ~the same content at the same grade in K–9, then diverges by pathway |
| **British Columbia redesigned curriculum (2016–, K–9 "Big Ideas + Core Competencies"; grades 10–12 as standalone courses)** | BC; **adopted by Yukon (phased 2017–20) ● and being adapted by NWT (multi-grade divisions JK–3, 4–6, 7–8, 9*, 10–12) ◐** | BC decoupled its senior courses from the WNCP framework wording while keeping pathway-equivalent content |
| **Ontario (2020 Grades 1–8; 2021 Grade 9 MTH1W; 2005/2007 senior destinations)** | ON only | Distinct strand names (Number / Algebra / Data / Spatial Sense / Financial Literacy) + destination prerequisite chains — see `MATH-RESEARCH.md` |
| **Québec Education Program (primaire cycles; secondaire Cycles 1–2 with CST / TS / SN options)** | QC only | Competency-based (solve, reason, communicate); **no calculus in secondary school** — calculus begins in CEGEP. Secondary V SN/TS are the science prerequisites |
| **Alberta new K–12 curriculum (in development)** | AB (NWT/NU follow Alberta documents historically) | Draft Grades 7–9 mathematics released for field testing June 2025, field-tested Jan–Mar 2026 ◐ — **do not publish draft outcomes as the live curriculum**; the live K–9 program of studies is still the WNCP-derived consolidated document |

**Product consequence (the whole architecture in one sentence):** teach **one canonical lesson
spine** (K–12 content that is genuinely common), and store each jurisdiction's course as a
**named alias + lesson sequence + local notes** (exam, credit, prerequisite). Duplicating a lesson
13 times — once per province — would be wasteful, would drift out of sync, and would hide the
actual transferable structure students need when they move or apply out-of-province.

---

## 2. The common K–9 spine (what every jurisdiction teaches, in paraphrase)

Strand names differ (WNCP: *Number / Patterns & Relations / Shape & Space / Statistics &
Probability*; Ontario adds *Data, Spatial Sense, Financial Literacy, Coding*; BC reorganizes into
*Number, Financial Literacy / Computational Fluency, Patterning, Geometry & Measurement, Data &
Probability*; Québec: *Arithmetic, Geometry, Measurement, Statistics & Probability, Algebra*).
The **content progression converges** — this is the canonical spine the lesson plans in
`CANADA-MATH-LESSON-PLANS.md` Part A build on:

| Grade band | Number (the spine everything hangs on) | Patterns, Relations & Algebra | Shape, Space & Measurement | Data & Probability |
|---|---|---|---|---|
| **K** ● | Count, subitize and compare to 10; compose/decompose into 5s and 10s; ordinals | Repeating patterns (core/ unit), growing patterns by 1–2 | Name/sort 2-D shapes and 3-D solids; compare length/mass informally | Pictographs; language of chance (likely/unlikely) |
| **1–2** ● | Count/locate to 100, then 1 000; place value (tens, then hundreds); skip counting; add/subtract to 20 then 100 with strategies; money; odd/even | Increasing/decreasing patterns, tables, pattern rules in words; equality as balance | Sides/vertices, symmetry, 3-D objects & nets; iterate non-standard then standard units (cm, m); time to hour/half-hour | Bar/pictographs with simple scales; conduct chance experiments, tally outcomes |
| **3–4** ● | Place value to 10 000; rounding; multiply/divide facts and flexible strategies (arrays, decomposition); fractions as numbers (unit fractions → equivalence/comparison); decimals to hundredths (G4) | Pattern rules as expressions; tables ↔ graphs; first equation language | Angles (<, >, = 90°), lines, symmetry; perimeter and area (arrays → rectangle formulas); time intervals, elapsed time | Bar/line graphs at scale; mean as fair share (intro G4–5); experimental probability vs theoretical language |
| **5–6** ● | Place value to millions/thousandths; multiply/divide decimals; add/subtract unlike fractions, multiply/divide fractions; percent as a ratio (G6); factors/multiples/prime, GCF/LCM (G6); integers in context (G5–6) | Evaluate expressions; solve 1-step equations; linear pattern tables → graphs in first quadrant (G6), slope as rate language | Coordinate plane (first quadrant); area of triangles/parallelograms; volume of prisms; angle sums of polygons (G6); transformations (translation/reflection/rotation, G6) | Centre (mean/median/mode, then range/IQR), spread; scatter-plot intro; two-event probability, tree diagrams |
| **7** ● | Rational numbers (fractions/decimals/percents, ±); GCF/LCM fluency; integer add/subtract in context; proportional reasoning (unit rates) | Linear pattern rules → expressions/equations; multi-term equations & inequalities; **coding: events, loops, sub-programs (ON/BC explicit; WNCP coding addenda)** | Dilations/similarity, scale drawings; angle properties (parallel lines, polygons); circumference/area of circles; surface area & volume of prisms/cylinders; metric conversions | Circle graphs & percentages; critique misleading graphs/infographics; independent events, theoretical vs experimental |
| **8** ● | Real numbers (irrationals, square roots), scientific notation; rational operations incl. mixed numbers; integer ×/÷ | Growing **and shrinking** linear patterns; binomials (integers); multi-term equations/inequalities; coding for data | Pythagoras (model + solve); tessellations; top/front/side & perspective views; composite area/surface area/volume; mega…pico prefixes | Two-variable data, scatter plots, correlation language; effect of outliers on centre/shape; Venn/tree probability, dependent events |
| **9** ● | Powers & exponent laws, scientific notation; rational numbers, ratios/rates/percents; number sets & density (ON B1) | Expressions/equations equivalence; linear relations (`y=mx+b`, tables/graphs/equations triangulated), systems preview; non-linear relations; **coding with variables (ON C2)** | Pythagoras composites, similarity, dimension-change effects on area/volume; prism↔pyramid, cylinder↔cone volume relationships | Quartiles/box plots; scatter + line of best fit/regression (tech); **full modelling cycle**; financial literacy threaded (interest, depreciation, budgets — 12% of Ontario's Grade 9 EQAO) |

**Processes (assessed everywhere, taught everywhere):** problem solving, reasoning & proving,
representing, communicating, connecting, estimating/mental math, technology/visualization (WNCP
seven processes ●). BC renames these *Curricular Competencies* (Reasoning & Analyzing ·
Understanding & Solving · Communicating & Representing · Connecting & Reflecting); Québec calls
them disciplinary competencies. The lesson-plan template (§5) tags every lesson with the process it
foregrounds.

---

## 3. Senior school (Grades 10–12): the three pathways and their local names

Every jurisdiction except Ontario and Québec sorts Grade 10–12 students into the same three
destinations. Ontario's codes and Québec's options are translations of the same three ideas:

| Destination | Who it serves | Ontario | Québec (Cycle 2) | Alberta | BC 2016 | SK / MB / NS / NB / PEI / NL equivalents |
|---|---|---|---|---|---|---|
| **Pre-calculus stream** → calculus | University math/physical sciences/engineering/tech | MCR3U → MHF4U → MCV4U | **SN / TS** (Sec IV–V) → CEGEP (no secondary calculus) | 10C → 20-1 → 30-1 → **Mathematics 31** | F&P 10 → Pre-Calculus 11 → Pre-Calculus 12 → **Calculus 12** | SK Pre-Calculus 20/30 + Calculus 30 · MB Pre-Calculus 30S/40S (+ AP Calc AB) · NS Pre-Calculus 11/12 + Calculus 12 · NB Pre-Calculus 110/120A-B + Calculus 120 · PEI Pre-Calculus 11/12 · NL Advanced 2200/3200 + Calculus 3208 |
| **Foundations stream** → college/university non-calculus | Humanities, business, health, social sciences, some trades-tech | MCF3M · MCT4C (tech bridge) · MBF3C → MAP4C | **CST** upper track is partly this; mostly terminal | 10C → **20-2 → 30-2** (diploma exam) | F&P 10 → Foundations 11 → Foundations 12 | SK Foundations 20/30 · MB Applied 30S/40S · NS Mathematics 11/12 · NB Foundations 110/120 · PEI Foundations 11/12 · NL **Academic** 1201/2201/3201 |
| **Workplace / Apprenticeship stream** | Trades, direct workforce entry | MFM2P → MEL3E → MEL4E (MEL is direct-entry after Grade 9) | **CST** (Sec III–V) | **10-3 → 20-3 → 30-3** | Workplace 10/11 → Apprenticeship 12 | SK Workplace & Apprenticeship 10/20/30 · MB Essential 20S/30S/40S · NS Mathematics at Work 10/11/12 (+ Essentials 10/11) · NB Financial & Workplace 110/120 · PEI Apprenticeship & Workplace 11/12 · NL **Applied** 1202/2202/3202 |
| **Data stream** (usually a unit/elective inside Foundations, a standalone course in ON/BC) | Social/health sciences, business analytics | **MDM4U** | Statistics strand inside CST/TS | Statistics inside 30-2 (+ AP Statistics where offered) | **Statistics 12** (elective, new 2016 curriculum) | Units inside Foundations/Applied in most Atlantic & Prairie courses |
| **Geometry enrichment** (elective) | Proof/geometry lovers, future math majors | (extension topic inside MPM2D in Studium) | Geometry strand, deeper in SN | — (inside -1/-2) | **Geometry 12** (elective) | NL Advanced geometry units; PEI/NS enriched topics ◐ |

**Grade 10 is the fork everywhere:** a common course (BC *Foundations of Mathematics and
Pre-calculus 10*, AB *Mathematics 10C*, SK *Foundations and Pre-calculus 10*, PEI *Foundations and
Pre-calculus 10*, ON *MTH1W* in Grade 9 then MPM2D/MFM2P in Grade 10, NB's two compulsory
half-courses *Geometry, Measurement & Finance 10* + *Number, Relations & Functions 10* ◐, MB's
*Introduction to Applied and Pre-Calculus Mathematics 20S* or *Essential Mathematics 20S*, NL's
*1201 Academic / 1202 Applied* entry codes). Grade 9 is common in every jurisdiction except
~historic streaming legacy — Ontario de-streamed it in 2021 (MTH1W); Québec keeps a single
Secondary I–II common program.

**What the pathways contain (paraphrase, WNCP 10–12 framework topics ●):**

- **Pre-calculus:** radical & rational exponents; polynomial factoring and the factor/remainder
  theorems; quadratic functions (vertex form, formula); rational functions & asymptotes;
  exponential growth/decay and logarithms (laws, equations, modelling); arithmetic/geometric
  sequences & series (sigma notation); trigonometry — radians, unit circle, graphs of
  sin/cos/tan with transformations, sine/cosine laws, identities & equations; conic sections
  (parent-graph vocabulary in BC); **then calculus where offered:** limits → derivatives (power,
  product, quotient, chain, exp/log/trig) → applications (tangents, extrema, optimization) →
  introductory integrals → vectors (2-D/3-D, dot product, lines/planes) — Ontario's MCV4U splits
  calculus and vectors evenly; AB Math 31 and BC Calculus 12 weight integrals more ◐.
- **Foundations:** quadratic modelling (graphs, max/min, vertex); exponential modelling;
  right- and oblique-triangle trigonometry; financial mathematics (compound interest, annuities,
  mortgages, credit-card cost); combinatorics & probability (permutations, combinations, binomial
  distribution, normal distribution); logical reasoning/optimization; set theory & (in BC 12)
  conic sections as *relations*; introductory statistics.
- **Workplace/Apprenticeship:** proportional reasoning & unit pricing; measurement in SI **and**
  imperial, precision/tolerance; right-triangle trigonometry + Pythagoras (sine/cosine laws by
  Grade 12 in AB -3); surface area/volume/capacity of prisms, pyramids, cylinders, cones, spheres;
  linear models and formula manipulation; interpreting (not solving) quadratics; personal finance
  (paycheque/gross-net, taxes, budgeting, loans, vehicle costs, small-business basics); statistics
  literacy (graphs, centre/spread, experimental probability).

---

## 4. Jurisdiction-by-jurisdiction catalogue

Every named senior course (and the Grade 9 course per jurisdiction) is listed here, and **each one
has a lesson-plan row in `CANADA-MATH-LESSON-PLANS.md` Part C** mapping it to canonical lesson IDs.
"K–9" rows are per-grade in Part A (one plan per grade, shared across jurisdictions, with
jurisdiction strand-name variants noted there).

| # | Jurisdiction | Grade 9 | Grade 10 | Grade 11 | Grade 12 | Notes |
|---|---|---|---|---|---|---|
| 1 | **British Columbia** ● curriculum.gov.bc.ca | Mathematics 9 (common) | Foundations of Mathematics & Pre-Calculus 10 · Workplace Mathematics 10 | Foundations 11 · Pre-Calculus 11 · Workplace 11 (+ History of Mathematics 11 enrichment) | Foundations 12 · Pre-Calculus 12 · Apprenticeship Mathematics 12 · Calculus 12 · Geometry 12 · Statistics 12 | Senior courses are standalone (not WNCP-worded). Grade 10 Numeracy Assessment is a **graduation requirement** (literacy+numeracy at Grade 10) — practice must include *applying* numeracy in unfamiliar contexts, not only course content |
| 2 | **Alberta** (+ follows: NWT historically, Nunavut) ● open.alberta.ca / LearnAlberta | Mathematics 9 (PAT) | Mathematics 10C (common) · Mathematics 10-3 | 20-1 · 20-2 · 20-3 | 30-1 (+ **Mathematics 31** calculus) · 30-2 · 30-3 | **Diploma exams** in 30-1/30-2 count 30% of the course mark (2025–26 bulletin; Jan 2026 sittings cancelled after labour action — freshness flag ◐). Grade 9 PAT: Part A non-calculator fluency (20) + Part B application (40). New K–9 draft in field testing — not live |
| 3 | **Saskatchewan** ● curriculum.gov.sk.ca | Mathematics 9 | Foundations & Pre-Calculus 10 · Workplace & Apprenticeship Mathematics 10 | Foundations 20 · Pre-Calculus 20 · Workplace & Apprenticeship 20 | Foundations 30 · Pre-Calculus 30 · Workplace & Apprenticeship 30 · **Calculus 30** | K–9 continuum organized by the four WNCP strands; senior course names mirror BC's pathway names |
| 4 | **Manitoba** ● edu.gov.mb.ca | Mathematics 9 | Essential Mathematics 20S · Introduction to Applied & Pre-Calculus 20S | Essential 30S · Applied 30S · Pre-Calculus 30S | Essential 40S · Applied 40S · Pre-Calculus 40S (+ AP Calculus AB 42S where offered) | **Four** senior math credits required to graduate (unique in Canada ●). K–8 framework is WNCP-based |
| 5 | **Ontario** ● (see MATH-RESEARCH.md) | **MTH1W** (de-streamed) | MPM2D · MFM2P | MCR3U · MCF3M · MBF3C · MEL3E | MHF4U · MCV4U · MDM4U · MCT4C · MAP4C · MEL4E | Only jurisdiction with a standalone Grade 12 **Data Management** stream (MDM4U) and a **Calculus & Vectors** split. Grade 9 EQAO now counts toward the final mark (≥10% 2025–26, 20% from 2026–27) |
| 6 | **Québec** ● quebec.ca / MEES | Secondary II (common) → Secondary III: choose CST/TS/SN | Secondary IV: CST · TS · SN | — (Cycle 2 spans Sec III–V) | Secondary V: CST · TS · SN | Cycle 1 = Sec I–II common; Cycle 2 = Sec III–V options. **CST** = culture/social/technical (statistics, discrete math, finance, design); **TS** = technical-scientific (modelling, error analysis); **SN** = natural sciences (algebra, functions, advanced geometry/vectors intro, probability). Unified ministerial exams in Sec IV (all options) and Sec V SN/TS ◐. Elementary: Cycles 1–3 (K–2, 3–4, 5–6) |
| 7 | **Nova Scotia** ● curriculum.novascotia.ca | Mathematics 9 (WNCP-adopted 2015) | Mathematics 10 (2 credits, 220 h) · Mathematics at Work 10 · Mathematics Essentials 10 | Mathematics 11 · Extended Mathematics 11 · Pre-Calculus 11 · at Work 11 · Essentials 11 | Mathematics 12 · Pre-Calculus 12 · **Calculus 12** · at Work 12 | Four pathways: Academic (Math 10/11/12) · Pre-Calculus/Advanced · Workplace · Essentials. "Extended Mathematics 11" is the enriched academic course ◐ |
| 8 | **New Brunswick** ◐ curriculum.nbed.ca | Mathematics 9 | **Geometry, Measurement & Finance 10** (compulsory) + **Number, Relations & Functions 10** (compulsory) | Financial & Workplace 110 · Foundations 110 · Pre-Calculus 110 | Financial & Workplace 120 · Foundations 120 · Pre-Calculus 120A / 120B · **Calculus 120** (+ NBCC/dual-credit trades math) | NB splits Grade 10 into two compulsory half-courses — the only jurisdiction to do so. 12 credit-hours of math compulsory |
| 9 | **Prince Edward Island** ◐ princeedwardisland.ca | Mathematics 9 | Foundations & Pre-Calculus 10 · Apprenticeship & Workplace 10 | Foundations 11 · Pre-Calculus 11 · Apprenticeship & Workplace 11 | Foundations 12 · Pre-Calculus 12 · Apprenticeship & Workplace 12 (+ Calculus where offered ◐ — verify current POS) | WNCP three-pathway structure with PEI course codes (MAT-series) — confirm codes against the current Senior High POS before displaying them to students |
| 10 | **Newfoundland & Labrador** ● gov.nl.ca | Mathematics 9 | Mathematics **1201** (Academic) · **1202** (Applied) | **2200** (Advanced) · **2201** (Academic) · **2202** (Applied) | **3200** (Advanced) · **3201** (Academic) · **3202** (Applied) · **3208** Calculus (concurrent with 3200) | Numeric codes: first digit = grade (1/2/3 → 10/11/12), last digit = level/stream. Four math credits from ≥2 grade levels to graduate |
| 11 | **Yukon** ● yukon.ca | BC curriculum (Mathematics 9) | BC courses | BC courses | BC courses | Adopted BC's redesigned curriculum phased 2017–2020, with Yukon First Nations ways of knowing integrated — lessons need local-context variants, not just BC names |
| 12 | **Northwest Territories** ◐ ece.gov.nt.ca | BC-adapted (in transition) | BC-adapted courses by pathway | — | — | Historically followed Alberta programs of studies; now partnering with BC and implementing by multi-grade divisions (JK/K, 1–3, 4–6, 7–8, 9*, 10–12). **Transition in progress — flag jurisdiction rows ◐ and re-verify yearly** |
| 13 | **Nunavut** ● gov.nu.ca | Alberta K–9 program (adapted) | Alberta 10C / 10-3 | Alberta 20-1 / 20-2 / 20-3 | Alberta 30-1 / 30-2 (+31 where offered) | Courses carry Alberta codes (MAT-series) in the CMEC transfer guide; curriculum framed by Inuit Qaujimajatuqangit principles. Approved resources list cites Alberta K–9 POS ● |

**Kindergarten note:** every jurisdiction begins formal math at Kindergarten (age 4–5, or 5 in
single-intake systems), except Québec where *préscolaire* (4–5/kindergarten) feeds Cycle 1
(Grades 1–2). The canonical spine starts at K accordingly.

---

## 5. Assessments that practice must prepare for (not just content)

| Assessment | Jurisdiction | What it tests | Practice implication |
|---|---|---|---|
| Grade 9 EQAO (50 operational items, strands B–F; Algebra 36%) | ON | MTH1W strands, multi-stage adaptive, counts in final mark | Strand-weighted, non-calculator fluency + application/thinking items (see MATH-RESEARCH §3) |
| Grade 9 PAT (Part A fluency / Part B application) + **Diploma exams 30-1, 30-2 (30%)** | AB (+NU/NT historically) | WNCP-derived POS outcomes; complexity levels low/moderate/high | Timed exam-mode sets per course; calculator policy differs by part — tag every practice item with calculator allowed Y/N |
| Grade 10 Literacy & Numeracy Assessment (+ Grade 4/7 foundational skills) | BC (+YT) | *Applying* numeracy/literacy in unfamiliar contexts (not course recall) | Novel-context word problems, estimation, "is this reasonable?" items — the item type Studium's audit found missing (MATH-ASSESSMENT §3.3) |
| Ministerial unified exams (Sec IV all options; Sec V SN/TS) | QC | Cycle programs; SN/TS Sec V gate CEGEP science admission | French-language practice set is mandatory for QC (see §6); CST Sec V has no unified exam ◐ |
| Junior/middle-years provincial assessments (varies, being rebuilt in several provinces) | MB/SK/Atlantic | Strand outcomes at Grades 3/6/8/9 checkpoints ◐ | Keep K–9 practice strand-tagged so any checkpoint can be sampled |

---

## 6. Non-content requirements the lesson plans must carry

- **Language.** Québec instruction is primarily French (with English boards); BC/ON offer French
  immersion boards; every jurisdiction has French-language boards. A Canada-wide product needs
  **FR lesson variants** for at least the QC secondary options — vocabulary lists (e.g. *suite
  géométrique*, *taux de variation*) are part of the lesson, not a translation afterthought.
- **Calculator policy is course-level data**, not a global setting (AB PAT Part A vs Part B; BC
  course exams; MB graphing-calculator expectations for Applied/Pre-Calculus 40S).
- **Credit arithmetic differs:** AB/BC/SK courses are 5 credits (110 h); ON is 1 credit (110 h);
  NS Mathematics 10 is 2 credits (220 h); NB counts credit-hours (4 CrH half-courses); MB
  requires four senior math credits. "Minutes per lesson" in the plans is *study-product* time
  (~15–25 min), never a claim about timetabled class hours.
- **Indigenous perspectives** are curriculum requirements, not enrichment copy: Yukon/BC
  (First Peoples principles of learning), NWT/Nunavut (Inuit Qaujimajatuqangit; Dene/Métis
  perspectives), and every jurisdiction's revised curricula name them. Lesson contexts must be
  built *with* that guidance — flag contexts for local review rather than inventing pan-Indigenous
  dressing.
- **Transfer students** are a design case: WNCP's stated purpose is obstacle-free transfer.
  The course→lesson mapping (Part C) is exactly the transfer tool — a student arriving from
  AB 20-2 into MB Applied 30S should land on the same next lesson.

---

## 7. What already exists in Studium (do not rebuild)

Ontario Grades 7–12 mathematics is already authored as **67 topics** (36 original + 31 pathway
topics) with 231-topic library wiring, question bank, cards, the Math Pathway route map, and the
visual widget library (`VISUAL-MATH.md`): *number-line, integer-chips, fraction-bars, percent-bar,
place-value, coordinate-plane, pythagoras, triangle-lab, circle-measure, linear-explorer,
function-grapher, algebra-balance, rate-secant, spinner, bar-chart-builder, box-plot* — all bound
to the **Predict → Explore → Check** shell. The pan-Canada work is therefore:

1. **Extend down:** K–6 canonical lessons (Part A) — currently no Studium topics below Grade 7.
2. **Extend sideways:** the non-Ontario senior pathways (Foundations -2/F11-12, Workplace -3,
   Pre-Calculus chain, Atlantic/Québec course names) — mapped to canonical lessons in Part C,
   most reusing existing widget families.
3. **Re-label, don't duplicate:** an AB 30-1 lesson and an ON MHF4U lesson on logarithms are the
   *same lesson* with different exam tags. The former registry in `src/data/canada-math.ts` (removed from the shipped app) stored one
   canonical lesson and many course aliases.

---

## 8. Sources (official / primary, retrieved 13 Dec 2026)

**Pan-Canadian frameworks**

- CMEC, *Common Curriculum Framework for K–9 Mathematics: WNCP* (2006) —
  open.alberta.ca (ccfkto9.pdf); CMEC PCAP Mathematics Assessment Framework (2013) — cmec.ca
- WNCP, *Common Curriculum Framework for Grades 10–12 Mathematics* (2008) —
  bced.gov.bc.ca (2008math1012wncp_ccf.pdf); BN FAQ — www2.gov.bc.ca (math1012_faq.pdf);
  mathwncp.ca course-equivalency chart

**British Columbia & territories**

- BC Curriculum — Mathematics courses K–12, Big Ideas / Curricular Competencies continuous views,
  Foundations 11 / Pre-Calculus 12 content pages — curriculum.gov.bc.ca
- BC Curriculum Comparison Guide (2017, rev. 2019) — WNCP→2016 course mapping
- Yukon curriculum changes (BC adoption 2017–2020) — yukon.ca/en/curriculum-changes
- NWT JK–12 curriculum renewal (BC partnership, multi-grade divisions) — gnwt.ca ECE
- Nunavut — gov.nu.ca Mathematics 10–12 Programs of Study; Approved Curriculum & Teaching
  Resources 2024–25 (Alberta K–9 POS); CMEC Student Transfer Guide 2023–24 (Nunavut chapter)

**Prairies**

- Alberta — Mathematics K–9 and 10–12 Programs of Studies (LearnAlberta / open.alberta.ca);
  Provincially Authorized Senior High Courses & Codes 2024–25 & 2025–26 (MAT1791/2791/3791…);
  Grade 9 PAT Subject Bulletin 2025–26; Diploma Examinations overview & General Information
  Bulletin 2025–26 — alberta.ca
- Saskatchewan — Saskatchewan Curriculum (Mathematics 9 outcomes; Band 10/20/30; Foundations &
  Pre-Calculus 10; Workplace & Apprenticeship 10/20/30) — curriculum.gov.sk.ca; 2025–26
  prerequisite tables — publications.saskatchewan.ca
- Manitoba — Grades 9–12 Mathematics Framework & senior course pages (Essential/Applied/
  Pre-Calculus 30S–40S, Intro to Applied & Pre-Calculus 20S) — edu.gov.mb.ca;
  K–8 framework (full_doc.pdf)

**Atlantic**

- Nova Scotia — High School Mathematics course list & Mathematics Pathways document;
  Mathematics 9 Guide (2015, WNCP adoption) — curriculum.novascotia.ca
- New Brunswick — NB Curriculum Framework: High School Mathematics (GMF 10 + NRF 10 compulsory;
  110/120 pathways); Calculus 120 & Pre-Calculus 120A guides — curriculum.nbed.ca / gnb.ca
- Prince Edward Island — Senior High POS 2026–27 / 2027–28 (three WNCP pathways);
  MAT621K/MAT421A/MAT521A curriculum guides — princeedwardisland.ca
- Newfoundland & Labrador — Mathematics 3208 Calculus Curriculum Guide (2018) — program
  organization table (2200/3200/3208 Advanced · 1201/2201/3201 Academic · 1202/2202/3202 Applied);
  High School Certification Handbook (prerequisites, four-credit rule) — gov.nl.ca

**Ontario & Québec**

- Ontario Curriculum Grades 1–8: Mathematics (2020); MTH1W (2021); senior courses —
  ontario.ca / dcp.edu.gov.on.ca. Deep treatment: Studium `MATH-RESEARCH.md`
- Québec Education Program — Elementary Mathematics; Secondary Cycle 1 & 2 programs; *Progression
  of Learning: Mathematics, Secondary* (with CST update notes) — quebec.ca / cdn-contenu.quebec.ca

**Assessments** — EQAO (see MATH-RESEARCH §3); Alberta PAT/diploma bulletins (above);
BC provincial assessments (Foundation Skills; Grade 10 Literacy & Numeracy) — www2.gov.bc.ca

---

## 9. Gaps, freshness flags & verification backlog

1. **Alberta K–9 renewal** — draft 7–9 in field testing (2025–26); K–6 drafts similarly in
   consultation ◐. Re-check before publishing AB K–9 rows as "live".
2. **NWT transition** to BC-adapted curriculum is multi-year — jurisdiction rows tagged ◐.
3. **PEI senior course codes & Calculus availability**, **NB 120A/120B split details**, and
   **QC Secondary III option-entry rules / Sec V CST weighting** — structure verified, code-level
   detail to confirm against the current POS before student-facing display.
4. **SK K–9 renewal**: the live continuum remains the WNCP-strand document retrieved here;
   any renewed-curriculum replacement must be re-mapped when proclaimed.
5. **Elementary assessments** differ and are changing in several provinces — the plans tag items
   by strand/process so any checkpoint can be sampled without re-authoring.
6. University/CEGEP admission prerequisites are program-specific and change yearly (see
   MATH-RESEARCH §2.3) — pathway copy must never promise admission from a single course.

**Bottom line for builders:** the content spine K–12 is stable and shared; the *names, codes,
exams and credits* are local. Build the spine once (`CANADA-MATH-LESSON-PLANS.md` Parts A–B), alias
it 13 ways (Part C), and re-verify only the alias layer each year.
