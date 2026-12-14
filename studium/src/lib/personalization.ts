import {
  QUESTIONS,
  SUBJECTS,
  orderSyllabusTopics,
  syllabusTopicsForGrade,
  topicGrade,
  topicsForGrade,
} from "../data/curriculum";
import type { Profile, Question, StudyGoal, Topic } from "../types";
import { profileGrade } from "../types";
import { diffDays, todayDateOnly } from "./dates";

/** Canadian provinces/territories + fallbacks offered in setup. Codes are stored on the profile. */
export const PROVINCES: { code: string; name: string }[] = [
  { code: "ON", name: "Ontario" },
  { code: "BC", name: "British Columbia" },
  { code: "AB", name: "Alberta" },
  { code: "SK", name: "Saskatchewan" },
  { code: "MB", name: "Manitoba" },
  { code: "QC", name: "Québec" },
  { code: "NB", name: "New Brunswick" },
  { code: "NS", name: "Nova Scotia" },
  { code: "PE", name: "Prince Edward Island" },
  { code: "NL", name: "Newfoundland & Labrador" },
  { code: "YT", name: "Yukon" },
  { code: "NT", name: "Northwest Territories" },
  { code: "NU", name: "Nunavut" },
  { code: "CA", name: "Other Canadian province" },
  { code: "INTL", name: "Outside Canada" },
];

export const provinceName = (code: string | undefined): string =>
  PROVINCES.find((p) => p.code === code)?.name ?? "Ontario";

export const STUDY_GOALS: { id: StudyGoal; title: string; detail: string }[] = [
  { id: "catch-up", title: "Catch up", detail: "Repair gaps from earlier units before they compound." },
  { id: "keep-up", title: "Keep up day to day", detail: "Stay ahead of class with short daily sessions." },
  { id: "exam-prep", title: "Prepare for an exam", detail: "Work towards a test date with a mock test the day before." },
  { id: "get-ahead", title: "Get ahead", detail: "Preview upcoming units at your own pace." },
  { id: "prerequisite", title: "Prerequisite for what's next", detail: "Prove the skills needed for a future course or program." },
];

export const goalLabel = (goal: StudyGoal | undefined): string =>
  STUDY_GOALS.find((g) => g.id === goal)?.title ?? "Keep up day to day";

/** One Canadian course (e.g. MPM2D) at one grade, with its topics in study order. */
export interface CourseGroup {
  course: string;
  subjectId: string;
  grade: number;
  topics: Topic[];
}

/** All courses offered for a grade (optionally one subject), grouped from the syllabus data. */
export function coursesForGrade(grade: number, subjectId?: string): CourseGroup[] {
  const groups = new Map<string, CourseGroup>();
  for (const t of orderSyllabusTopics(topicsForGrade(grade, subjectId ? [subjectId] : undefined))) {
    const key = `${t.subjectId}\n${t.course ?? ""}`;
    const group = groups.get(key) ?? {
      course: t.course ?? courseFallbackTitle(grade, t.subjectId),
      subjectId: t.subjectId,
      grade,
      topics: [],
    };
    group.topics.push(t);
    groups.set(key, group);
  }
  const subjectOrder = new Map(SUBJECTS.map((s, i) => [s.id, i]));
  return [...groups.values()].sort(
    (a, b) =>
      (subjectOrder.get(a.subjectId) ?? 99) - (subjectOrder.get(b.subjectId) ?? 99) ||
      a.course.localeCompare(b.course),
  );
}

function courseFallbackTitle(grade: number, subjectId: string): string {
  const name = SUBJECTS.find((s) => s.id === subjectId)?.name ?? "Studies";
  return `Grade ${grade} ${name} (Ontario)`;
}

/** Mathematics courses for a grade — Grade 10 gives MPM2D (Academic) vs MFM2P (Applied), etc. */
export const mathCoursesForGrade = (grade: number): CourseGroup[] =>
  coursesForGrade(grade, "mathematics");

/** Plain-language destination hint for a course title (pathway guidance for families). */
export function describeCourse(course: string): string {
  const c = course.toLowerCase();
  if (/de-streamed/.test(c)) return "Every learner takes this together — no stream to pick.";
  if (/university preparation/.test(c) || /\(academic\)/.test(c))
    return "Academic / university-preparation stream — the route to university prerequisites.";
  if (/college preparation/.test(c) && /university\/college/.test(c))
    return "Mixed university/college-preparation stream.";
  if (/college preparation/.test(c)) return "College-preparation stream — applied, career-focused mathematics/science.";
  if (/\(applied\)/.test(c)) return "Applied stream — practical, college/workplace-oriented.";
  if (/workplace/.test(c)) return "Workplace-preparation stream — mathematics for everyday life and work.";
  return "Grade-level Canadian course in the Ontario syllabus library.";
}

/**
 * The topics that make up *this student's* experience: only the exact courses
 * they selected (e.g. Grade 10 MPM2D and nothing else), falling back to their
 * focused subjects, then their whole grade. The full library stays browsable
 * in Syllabus/Search — this drives the plan, cards, lessons and Dashboard.
 */
export function focusedTopicsForProfile(profile: Profile): Topic[] {
  const grade = profileGrade(profile);
  const courses = (profile.focusedCourses ?? []).filter(Boolean);
  if (courses.length) {
    const wanted = new Set(courses);
    const topics = TOPICS_FOR_COURSES(grade, wanted);
    if (topics.length) return topics;
  }
  const subjects = (profile.focusedSubjects ?? []).filter(Boolean);
  if (subjects.length) return syllabusTopicsForGrade(grade, subjects);
  return syllabusTopicsForGrade(grade);
}

function TOPICS_FOR_COURSES(grade: number, courses: Set<string>): Topic[] {
  return orderSyllabusTopics(
    topicsForGrade(grade).filter((t) => t.course !== undefined && courses.has(t.course)),
  );
}

/** Short label for a course string: the code before the dash, or the first words. */
export const courseShortLabel = (course: string): string => {
  const code = course.split(" - ")[0]?.trim();
  return code && code.length <= 8 ? code : course.slice(0, 24);
};

/** Days until the student's target date (negative-or-null when none/past → null). */
export function daysToTarget(profile: Profile, today: string = todayDateOnly()): number | null {
  if (!profile.targetDate) return null;
  const d = diffDays(profile.targetDate, today);
  return d >= 0 ? d : null;
}

/** True when the student completed setup with specific subjects/courses. */
export function hasProfileFocus(profile: Profile): boolean {
  return (profile.focusedCourses?.length ?? 0) > 0 || (profile.focusedSubjects?.length ?? 0) > 0;
}

/**
 * Subjects a quiz/test should cover for this student: their focused subjects
 * (or the subjects behind their focused courses). Legacy/no-setup profiles
 * keep the old behaviour — every subject — so nothing breaks for them.
 */
export function testSubjectsForProfile(profile: Profile): string[] {
  if (profile.focusedSubjects?.length) {
    return SUBJECTS.map((s) => s.id).filter((id) => profile.focusedSubjects!.includes(id));
  }
  if (profile.focusedCourses?.length) {
    const wanted = new Set(profile.focusedCourses);
    const found = new Set(
      topicsForGrade(profileGrade(profile))
        .filter((t) => t.course !== undefined && wanted.has(t.course))
        .map((t) => t.subjectId),
    );
    const derived = SUBJECTS.map((s) => s.id).filter((id) => found.has(id));
    if (derived.length) return derived;
  }
  return SUBJECTS.map((s) => s.id);
}

/**
 * Question pool for quizzes/tests. With a focus set, questions come ONLY
 * from the student's focused topics (e.g. Grade 10 MPM2D — never history,
 * science, or MFM2P). A single explicitly-requested topic (deep link from a
 * lesson the student deliberately opened) is still honoured.
 */
export function questionPoolForProfile(
  profile: Profile,
  subjectId = "",
  topicId = "",
): Question[] {
  const focused = hasProfileFocus(profile);
  const focusedIds = focused ? new Set(focusedTopicsForProfile(profile).map((t) => t.id)) : null;
  return QUESTIONS.filter(
    (q) =>
      (!focusedIds || focusedIds.has(q.topicId) || (topicId !== "" && q.topicId === topicId)) &&
      (subjectId === "" || q.subjectId === subjectId) &&
      (topicId === "" || q.topicId === topicId),
  );
}

/** True when a topic belongs to the student's focused courses/subjects. */
export function isFocusedTopic(profile: Profile, topic: Topic): boolean {
  if (topicGrade(topic) !== profileGrade(profile)) return false;
  const courses = profile.focusedCourses ?? [];
  if (courses.length) return topic.course !== undefined && courses.includes(topic.course);
  const subjects = profile.focusedSubjects ?? [];
  if (subjects.length) return subjects.includes(topic.subjectId);
  return true;
}
