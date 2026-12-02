// TypeScript interfaces for iPAD Student Dashboard

export type GradeValue =
  | "A+"
  | "A"
  | "A-"
  | "B+"
  | "B"
  | "B-"
  | "C+"
  | "C"
  | "C-"
  | "D+"
  | "D"
  | "F"
  | "Lulus"
  | "C1"
  | "C2"
  | "G"
  | "E"
  | "";

export type RiskLabel = "High Achiever" | "On Track" | "At Risk";

export interface SpmProfile {
  sekolah: string;
  bm: GradeValue;
  bi: GradeValue;
  cefr: string; // A1, A2, B1, B2, C1, C2 or ""
  matematik: GradeValue;
  sejarah: GradeValue;
  pi_pm: GradeValue;
  matematik_tambahan: GradeValue;
  sains: GradeValue;
  elektif_teknikal: GradeValue;
}

export interface AcademicRecord {
  /** GPA per semester — null means semester not yet completed */
  gpa_sem1: number | null;
  gpa_sem2: number | null;
  gpa_sem3: number | null;
  gpa_sem4: number | null;
  gpa_sem5: number | null;
  gpa_sem6: number | null;
  /** Current cumulative GPA (HPNM Terkini) */
  hpnm_terkini: number;
  /** Academic status string from Analisis PNM & HPNM */
  status_akademik: string;
  /** Credits earned so far */
  kredit_diperoleh: number;
  /** Percentage of program completed (kredit_diperoleh / 97) */
  peratus_siap: number;
  /** Per-course letter grades keyed by course code */
  grades: Record<string, GradeValue>;
}

export interface FactorDetail {
  name: string;
  /** Weighted points this factor contributed to the final score */
  contribution: number;
  signal: "positive" | "neutral" | "negative";
  /** Human-readable explanation, e.g. "CGPA semasa: 3.83 — cemerlang" */
  detail: string;
}

export interface ClassificationResult {
  label: RiskLabel;
  score: number;
  factors: FactorDetail[];
}

export interface CohortStats {
  total: number;
  highAchievers: number;
  onTrack: number;
  atRisk: number;
  averageCgpa: number;
  averageCompletion: number;
  /** Average GPA per semester across cohort (index 0 = Sem 1) */
  avgGpaTrend: number[];
}

export interface Student {
  /** Internal UUID (auto-generated on first load) */
  id: string;
  /** Official registration number e.g. 20DIT25F1002 */
  no_pendaftaran: string;
  nama: string;
  spm: SpmProfile;
  academic: AcademicRecord;
  /** Computed by mlClassifier — stored for display but re-computed on each load */
  classification?: ClassificationResult;
}

// ---- Course catalog types ----

export interface Course {
  code: string;
  name: string;
  /** Semester number 1–6 */
  semester: number;
  credits: number;
  prerequisite: string;
}
