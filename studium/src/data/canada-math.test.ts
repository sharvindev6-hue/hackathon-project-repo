import { describe, expect, it } from "vitest";
import {
  CANADA_COURSES,
  CANADA_JURISDICTIONS,
  CANADA_LESSONS,
  canadaCoursesForJurisdiction,
  canadaLessonById,
  canadaLessonsForCourse,
} from "./canada-math";

describe("Canada mathematics registry (mirrors CANADA-MATH-LESSON-PLANS.md)", () => {
  it("has 272 canonical lessons with unique, contiguous ids per family", () => {
    expect(CANADA_LESSONS).toHaveLength(272);
    const ids = CANADA_LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    const families = new Map<string, number[]>();
    for (const l of CANADA_LESSONS) {
      const fam = l.family;
      const n = Number(l.id.slice(fam.length + 1));
      families.set(fam, [...(families.get(fam) ?? []), n]);
    }
    for (const [fam, nums] of families) {
      const sorted = [...nums].sort((a, b) => a - b);
      expect(sorted, `family ${fam} must be contiguous from 1`).toEqual(
        sorted.map((_, i) => i + 1),
      );
    }
  });

  it("every lesson is referenced by at least one course, and every course reference resolves", () => {
    const lessonIds = new Set(CANADA_LESSONS.map((l) => l.id));
    const referenced = new Set<string>();
    for (const course of CANADA_COURSES) {
      expect(course.lessonIds.length, `${course.jurisdiction} ${course.name}`).toBeGreaterThan(0);
      for (const id of course.lessonIds) {
        expect(lessonIds.has(id), `${course.name} -> ${id}`).toBe(true);
        referenced.add(id);
      }
      expect(canadaLessonsForCourse(course)).toHaveLength(course.lessonIds.length);
    }
    expect(referenced.size).toBe(CANADA_LESSONS.length);
  });

  it("covers all 13 jurisdictions and both K-9 and senior courses", () => {
    expect(CANADA_JURISDICTIONS).toHaveLength(13);
    for (const jur of CANADA_JURISDICTIONS) {
      expect(canadaCoursesForJurisdiction(jur.code).length).toBeGreaterThan(0);
    }
    // K-9 spine present for every jurisdiction (Kindergarten + Grade 8 at minimum)
    for (const jur of CANADA_JURISDICTIONS) {
      const grades = new Set(canadaCoursesForJurisdiction(jur.code).map((c) => c.grade));
      expect(grades.has(0), `${jur.code} kindergarten`).toBe(true);
      expect(grades.has(8), `${jur.code} grade 8`).toBe(true);
    }
    // Senior pathways present: a diploma-exam course, a calculus course and a data course somewhere
    const names = CANADA_COURSES.map((c) => c.name);
    expect(names.some((n) => n.includes("30-1"))).toBe(true);
    expect(names.some((n) => /Calculus|3208|Mathematics 31|MCV4U/.test(n))).toBe(true);
    expect(names.some((n) => /MDM4U|Statistics 12/.test(n))).toBe(true);
    expect(names.some((n) => n.includes("Mathématique SN"))).toBe(true);
  });

  it("lesson lookup works and titles/widgets are populated", () => {
    const sample = canadaLessonById("g9-06");
    expect(sample?.title).toMatch(/Linear relations/);
    for (const l of CANADA_LESSONS) {
      expect(l.title.length).toBeGreaterThan(3);
      expect(l.widget.length).toBeGreaterThan(0);
    }
  });
});
