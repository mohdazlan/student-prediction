/**
 * mlClassifier.ts
 *
 * Client-side ML risk classification engine for the iPAD Student Dashboard.
 * Uses a rule-based weighted scoring model (transparent, explainable).
 *
 * No side effects, no React hooks — pure functions only.
 */

import type {
  Student,
  ClassificationResult,
  CohortStats,
  FactorDetail,
  GradeValue,
} from "@/src/types/student";

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Simple linear regression over (x, y) pairs.
 * Returns the slope, or 0 if fewer than 2 points.
 */
function linearRegressionSlope(points: { x: number; y: number }[]): number {
  const n = points.length;
  if (n < 2) return 0;

  const sumX = points.reduce((s, p) => s + p.x, 0);
  const sumY = points.reduce((s, p) => s + p.y, 0);
  const sumXY = points.reduce((s, p) => s + p.x * p.y, 0);
  const sumX2 = points.reduce((s, p) => s + p.x * p.x, 0);

  const denom = n * sumX2 - sumX * sumX;
  if (denom === 0) return 0;
  return (n * sumXY - sumX * sumY) / denom;
}

/** Collect non-null semester GPA values as (semesterIndex, gpa) pairs. */
function collectGpaPoints(
  student: Student
): { x: number; y: number }[] {
  const fields: (keyof Student["academic"])[] = [
    "gpa_sem1",
    "gpa_sem2",
    "gpa_sem3",
    "gpa_sem4",
    "gpa_sem5",
    "gpa_sem6",
  ];
  const points: { x: number; y: number }[] = [];
  fields.forEach((field, idx) => {
    const val = student.academic[field] as number | null;
    if (val !== null && val !== undefined) {
      points.push({ x: idx + 1, y: val });
    }
  });
  return points;
}

// ---------------------------------------------------------------------------
// Feature scoring functions  (each returns 0–100)
// ---------------------------------------------------------------------------

function scoreCgpa(cgpa: number): number {
  if (cgpa >= 3.7) return 100;
  if (cgpa >= 3.5) return 85;
  if (cgpa >= 3.0) return 60;
  if (cgpa >= 2.5) return 35;
  if (cgpa >= 2.0) return 15;
  return 0;
}

function scoreGpaTrend(slope: number): number {
  if (slope > 0.05) return 100;
  if (slope >= -0.05) return 70;
  if (slope >= -0.2) return 40;
  return 10;
}

function scoreCarriedSubjects(count: number): number {
  if (count === 0) return 100;
  if (count === 1) return 60;
  if (count === 2) return 30;
  return 0;
}

/** SPM Maths grade → 0–100 score. */
function scoreSpmMaths(grade: GradeValue | undefined): number {
  if (!grade) return 50; // undefined or "" → neutral
  switch (grade) {
    case "A+":
    case "A":
    case "A-":
      return 100;
    case "B+":
    case "B":
      return 75;
    case "B-":
    case "C+":
      return 50;
    case "C":
      return 30;
    // D, D+, F, E, G, C-, C1, C2, Lulus all map to low
    default:
      return 10;
  }
}

function scoreCreditCompletion(peratus: number): number {
  if (peratus >= 53) return 100;
  if (peratus >= 48) return 75;
  if (peratus >= 44) return 50;
  return 25;
}

// ---------------------------------------------------------------------------
// Signal helper
// ---------------------------------------------------------------------------

function toSignal(score: number): "positive" | "neutral" | "negative" {
  if (score >= 70) return "positive";
  if (score >= 40) return "neutral";
  return "negative";
}

// ---------------------------------------------------------------------------
// Count carried / failed subjects
// ---------------------------------------------------------------------------

function countCarriedOrFailed(grades: Record<string, GradeValue>): number {
  return Object.values(grades).filter(
    (g) => g === "C1" || g === "C2" || g === "F"
  ).length;
}

// ---------------------------------------------------------------------------
// Main classifier
// ---------------------------------------------------------------------------

/**
 * Classify a student into High Achiever / On Track / At Risk using a
 * five-feature weighted scoring model.
 */
export function classifyStudent(student: Student): ClassificationResult {
  const { academic, spm } = student;

  // --- Feature 1: Current CGPA (weight 35%) ---
  const cgpaRaw = scoreCgpa(academic.hpnm_terkini);
  const cgpaContribution = cgpaRaw * 0.35;
  const cgpaDetail =
    academic.hpnm_terkini >= 3.7
      ? `CGPA semasa: ${academic.hpnm_terkini.toFixed(2)} — cemerlang`
      : academic.hpnm_terkini >= 3.5
      ? `CGPA semasa: ${academic.hpnm_terkini.toFixed(2)} — anugerah naib canselor`
      : academic.hpnm_terkini >= 3.0
      ? `CGPA semasa: ${academic.hpnm_terkini.toFixed(2)} — memuaskan`
      : `CGPA semasa: ${academic.hpnm_terkini.toFixed(2)} — perlu perhatian`;

  const cgpaFactor: FactorDetail = {
    name: "CGPA Semasa",
    contribution: parseFloat(cgpaContribution.toFixed(2)),
    signal: toSignal(cgpaRaw),
    detail: cgpaDetail,
  };

  // --- Feature 2: GPA Trend Sem1→Sem3 (weight 25%) ---
  const gpaPoints = collectGpaPoints(student);
  // For trend, limit to first 3 semesters (Sem 1–3) to match the spec;
  // fall back to all available points if fewer than 3 semesters exist.
  const trendPoints = gpaPoints.filter((p) => p.x <= 3);
  const slope = linearRegressionSlope(trendPoints.length >= 2 ? trendPoints : gpaPoints);
  const trendRaw = scoreGpaTrend(slope);
  const trendContribution = trendRaw * 0.25;

  const trendDetail =
    slope > 0.05
      ? `Tren GPA meningkat Sem1→Sem3 (+${slope.toFixed(3)} per sem)`
      : slope >= -0.05
      ? `Tren GPA stabil Sem1→Sem3 (${slope.toFixed(3)} per sem)`
      : slope >= -0.2
      ? `Tren GPA menurun sedikit Sem1→Sem3 (${slope.toFixed(3)} per sem)`
      : `Tren GPA menurun ketara Sem1→Sem3 (${slope.toFixed(3)} per sem)`;

  const trendFactor: FactorDetail = {
    name: "Tren GPA",
    contribution: parseFloat(trendContribution.toFixed(2)),
    signal: toSignal(trendRaw),
    detail: trendDetail,
  };

  // --- Feature 3: Carried/Failed subjects (weight 20%) ---
  const carriedCount = countCarriedOrFailed(academic.grades);
  const carriedRaw = scoreCarriedSubjects(carriedCount);
  const carriedContribution = carriedRaw * 0.2;
  const carriedDetail =
    carriedCount === 0
      ? "Tiada subjek dibawa / gagal — rekod bersih"
      : carriedCount === 1
      ? `${carriedCount} subjek dibawa/gagal — perlu pemantauan`
      : `${carriedCount} subjek dibawa/gagal — risiko akademik`;

  const carriedFactor: FactorDetail = {
    name: "Subjek Dibawa / Gagal",
    contribution: parseFloat(carriedContribution.toFixed(2)),
    signal: toSignal(carriedRaw),
    detail: carriedDetail,
  };

  // --- Feature 4: SPM Maths (weight 10%) ---
  const spmRaw = scoreSpmMaths(spm.matematik);
  const spmContribution = spmRaw * 0.1;
  const spmDetail = spm.matematik
    ? `SPM Matematik: ${spm.matematik}`
    : "SPM Matematik: tiada rekod";

  const spmFactor: FactorDetail = {
    name: "Gred SPM Matematik",
    contribution: parseFloat(spmContribution.toFixed(2)),
    signal: toSignal(spmRaw),
    detail: spmDetail,
  };

  // --- Feature 5: Credit completion % (weight 10%) ---
  const completionRaw = scoreCreditCompletion(academic.peratus_siap);
  const completionContribution = completionRaw * 0.1;
  const completionDetail = `Peratusan kredit siap: ${academic.peratus_siap.toFixed(1)}% (${academic.kredit_diperoleh} / 97 kredit)`;

  const completionFactor: FactorDetail = {
    name: "Peratusan Kredit Siap",
    contribution: parseFloat(completionContribution.toFixed(2)),
    signal: toSignal(completionRaw),
    detail: completionDetail,
  };

  // --- Final score ---
  const score = parseFloat(
    (
      cgpaContribution +
      trendContribution +
      carriedContribution +
      spmContribution +
      completionContribution
    ).toFixed(2)
  );

  const label =
    score >= 72
      ? "High Achiever"
      : score >= 50
      ? "On Track"
      : "At Risk";

  return {
    label,
    score,
    factors: [cgpaFactor, trendFactor, carriedFactor, spmFactor, completionFactor],
  };
}

// ---------------------------------------------------------------------------
// Prediction helper
// ---------------------------------------------------------------------------

/**
 * Predict the student's CGPA at graduation (Semester 6) by extending the
 * linear regression trend from available GPA data.
 *
 * Returns null if fewer than 2 semesters of data are available.
 */
export function predictFutureCgpa(student: Student): number | null {
  const points = collectGpaPoints(student);
  if (points.length < 2) return null;

  const n = points.length;
  const sumX = points.reduce((s, p) => s + p.x, 0);
  const sumY = points.reduce((s, p) => s + p.y, 0);
  const sumXY = points.reduce((s, p) => s + p.x * p.y, 0);
  const sumX2 = points.reduce((s, p) => s + p.x * p.x, 0);

  const denom = n * sumX2 - sumX * sumX;
  if (denom === 0) {
    // All semesters have the same GPA — flat projection
    return parseFloat((sumY / n).toFixed(2));
  }

  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;

  // Project at x = 6 (Semester 6)
  const projected = slope * 6 + intercept;

  // Clamp to valid CGPA range 0.00–4.00
  return parseFloat(Math.min(4.0, Math.max(0.0, projected)).toFixed(2));
}

// ---------------------------------------------------------------------------
// Cohort statistics
// ---------------------------------------------------------------------------

/**
 * Aggregate classification results across the full cohort.
 */
export function getCohortStats(students: Student[]): CohortStats {
  if (students.length === 0) {
    return {
      total: 0,
      highAchievers: 0,
      onTrack: 0,
      atRisk: 0,
      averageCgpa: 0,
      averageCompletion: 0,
      avgGpaTrend: [],
    };
  }

  const classifications = students.map((s) => classifyStudent(s));

  const highAchievers = classifications.filter((c) => c.label === "High Achiever").length;
  const onTrack = classifications.filter((c) => c.label === "On Track").length;
  const atRisk = classifications.filter((c) => c.label === "At Risk").length;

  const averageCgpa = parseFloat(
    (students.reduce((s, st) => s + st.academic.hpnm_terkini, 0) / students.length).toFixed(3)
  );
  const averageCompletion = parseFloat(
    (students.reduce((s, st) => s + st.academic.peratus_siap, 0) / students.length).toFixed(1)
  );

  // Average GPA per semester (index 0 = Sem 1 … index 5 = Sem 6)
  const semesterFields: (keyof Student["academic"])[] = [
    "gpa_sem1",
    "gpa_sem2",
    "gpa_sem3",
    "gpa_sem4",
    "gpa_sem5",
    "gpa_sem6",
  ];
  const avgGpaTrend = semesterFields.map((field) => {
    const values = students
      .map((st) => st.academic[field] as number | null)
      .filter((v): v is number => v !== null && v !== undefined);
    if (values.length === 0) return 0;
    return parseFloat((values.reduce((s, v) => s + v, 0) / values.length).toFixed(3));
  });

  return {
    total: students.length,
    highAchievers,
    onTrack,
    atRisk,
    averageCgpa,
    averageCompletion,
    avgGpaTrend,
  };
}

// ---------------------------------------------------------------------------
// Default export
// ---------------------------------------------------------------------------

export default classifyStudent;
