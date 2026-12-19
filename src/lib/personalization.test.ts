import { describe, expect, it } from "vitest";
import {
  coursesForGrade, daysToTarget, describeCourse, focusedTopicsForProfile,
  hasProfileFocus, isFocusedTopic, mathCoursesForGrade, questionPoolForProfile,
  testSubjectsForProfile,
} from "./personalization";
import { topicGrade } from "../data/curriculum";
import type { Profile } from "../types";

const profile = (over: Partial<Profile> = {}): Profile => ({
  name: "Test", level: "Core", grade: 10, dailyGoalMinutes: 20, eli5: false,
  onboarded: true, ...over,
});

describe("coursesForGrade", () => {
  it("offers both Grade 10 math streams as exact Canadian courses", () => {
    const courses = mathCoursesForGrade(10).map((g) => g.course);
    expect(courses.some((c) => c.startsWith("MPM2D"))).toBe(true);
    expect(courses.some((c) => c.startsWith("MFM2P"))).toBe(true);
    const ids = new Set(mathCoursesForGrade(10).flatMap((g) => g.topics.map((t) => t.id)));
    const mpmIds = new Set(mathCoursesForGrade(10).find((g) => g.course.startsWith("MPM2D"))!.topics.map((t) => t.id));
    const mfmIds = new Set(mathCoursesForGrade(10).find((g) => g.course.startsWith("MFM2P"))!.topics.map((t) => t.id));
    expect(ids.size).toBeGreaterThan(0);
    expect([...mpmIds].some((id) => mfmIds.has(id))).toBe(false);
  });

  it("groups Grade 11 math by function course and describes destinations", () => {
    expect(coursesForGrade(11, "mathematics").some((g) => g.course.startsWith("MCR3U"))).toBe(true);
    expect(describeCourse("MPM2D - Principles of Mathematics Grade 10 (Academic)")).toMatch(/university/i);
    expect(describeCourse("MTH1W - Grade 9 Mathematics (De-streamed)")).toMatch(/together/i);
  });
});

describe("focusedTopicsForProfile", () => {
  it("returns ONLY the selected Grade 10 math course when that is all the student picked", () => {
    const mpm = mathCoursesForGrade(10).find((g) => g.course.startsWith("MPM2D"))!;
    const topics = focusedTopicsForProfile(profile({
      focusedSubjects: ["mathematics"], focusedCourses: [mpm.course], mathCourse: mpm.course,
    }));
    expect(topics.length).toBeGreaterThan(0);
    expect(topics.every((t) => t.course === mpm.course)).toBe(true);
    expect(topics.every((t) => topicGrade(t) === 10 && t.subjectId === "mathematics")).toBe(true);
  });

  it("falls back to focused subjects, then to the whole grade", () => {
    const bySubject = focusedTopicsForProfile(profile({ focusedSubjects: ["mathematics"] }));
    expect(bySubject.length).toBeGreaterThan(0);
    expect(bySubject.every((t) => t.subjectId === "mathematics" && topicGrade(t) === 10)).toBe(true);
    // both Grade 10 streams present at subject level
    expect(new Set(bySubject.map((t) => t.course)).size).toBeGreaterThan(1);

    const byGrade = focusedTopicsForProfile(profile({ grade: 9 }));
    expect(byGrade.every((t) => topicGrade(t) === 9)).toBe(true);
    expect(new Set(byGrade.map((t) => t.subjectId)).size).toBeGreaterThan(1);
  });

  it("isFocusedTopic honours exact courses over subjects", () => {
    const mpm = mathCoursesForGrade(10).find((g) => g.course.startsWith("MPM2D"))!;
    const mfm = mathCoursesForGrade(10).find((g) => g.course.startsWith("MFM2P"))!;
    const p = profile({ focusedSubjects: ["mathematics"], focusedCourses: [mpm.course] });
    expect(isFocusedTopic(p, mpm.topics[0]!)).toBe(true);
    expect(isFocusedTopic(p, mfm.topics[0]!)).toBe(false);
  });
});

describe("daysToTarget", () => {
  it("counts down to a future target and ignores past/missing dates", () => {
    expect(daysToTarget(profile({ targetDate: "2026-01-11" }), "2026-01-01")).toBe(10);
    expect(daysToTarget(profile({ targetDate: "2025-12-31" }), "2026-01-01")).toBeNull();
    expect(daysToTarget(profile({ targetDate: null }), "2026-01-01")).toBeNull();
    expect(daysToTarget(profile(), "2026-01-01")).toBeNull();
  });
});

describe("test scoping (quizzes/placement pools)", () => {
  it("a Mathematics-only Grade 10 MPM2D student is never tested on history/science/other streams", () => {
    const mpm = mathCoursesForGrade(10).find((g) => g.course.startsWith("MPM2D"))!;
    const mfm = mathCoursesForGrade(10).find((g) => g.course.startsWith("MFM2P"))!;
    const p = profile({ grade: 10, focusedSubjects: ["mathematics"], focusedCourses: [mpm.course], mathCourse: mpm.course });

    expect(hasProfileFocus(p)).toBe(true);
    expect(testSubjectsForProfile(p)).toEqual(["mathematics"]);

    const pool = questionPoolForProfile(p);
    expect(pool.length).toBeGreaterThan(0);
    expect(pool.every((q) => q.subjectId === "mathematics")).toBe(true);
    const mpmTopicIds = new Set(mpm.topics.map((t) => t.id));
    const mfmTopicIds = new Set(mfm.topics.map((t) => t.id));
    expect(pool.every((q) => mpmTopicIds.has(q.topicId))).toBe(true);
    expect(pool.some((q) => mfmTopicIds.has(q.topicId))).toBe(false);
    // Subject-scoped pool stays inside the same course too.
    expect(questionPoolForProfile(p, "mathematics").every((q) => mpmTopicIds.has(q.topicId))).toBe(true);
  });

  it("subject-only focus includes both Grade 10 math streams but no other subjects", () => {
    const p = profile({ grade: 10, focusedSubjects: ["mathematics"] });
    expect(testSubjectsForProfile(p)).toEqual(["mathematics"]);
    const pool = questionPoolForProfile(p);
    expect(pool.length).toBeGreaterThan(0);
    expect(pool.every((q) => q.subjectId === "mathematics")).toBe(true);
  });

  it("no-setup profiles keep the legacy all-subjects pool", () => {
    const p = profile({ grade: 10 });
    expect(hasProfileFocus(p)).toBe(false);
    expect(testSubjectsForProfile(p)).toHaveLength(6);
    const pool = questionPoolForProfile(p);
    expect(new Set(pool.map((q) => q.subjectId)).size).toBeGreaterThan(3);
  });

  it("an explicitly requested single topic (deliberate deep link) is honoured", () => {
    const science = coursesForGrade(10, "science")[0]!;
    const p = profile({ grade: 10, focusedSubjects: ["mathematics"] });
    const pool = questionPoolForProfile(p, "science", science.topics[0]!.id);
    expect(pool.length).toBeGreaterThan(0);
    expect(pool.every((q) => q.topicId === science.topics[0]!.id)).toBe(true);
  });
});
