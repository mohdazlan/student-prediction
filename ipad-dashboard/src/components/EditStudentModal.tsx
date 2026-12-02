"use client";

import { useState, useMemo } from "react";
import type { Student, Course, GradeValue } from "@/src/types/student";

// ---------------------------------------------------------------------------
// Grade helpers
// ---------------------------------------------------------------------------

const ACADEMIC_GRADES: GradeValue[] = [
  "A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "F", "C1", "C2", "",
];

const SPM_GRADES: GradeValue[] = [
  "A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "E", "G", "",
];

const GRADE_POINTS: Record<string, number> = {
  "A+": 4.0, A: 4.0, "A-": 3.67, "B+": 3.33, B: 3.0, "B-": 2.67,
  "C+": 2.33, C: 2.0, "C-": 1.67, "D+": 1.33, D: 1.0, F: 0.0,
  C1: 0.0, C2: 0.0,
};

function gradePoint(g: GradeValue): number | null {
  if (!g || g === "Lulus") return null; // not counted
  return GRADE_POINTS[g] ?? null;
}

function calcSemGpa(courses: Course[], grades: Record<string, GradeValue>): number | null {
  let totalPoints = 0;
  let totalCredits = 0;
  for (const c of courses) {
    const gp = gradePoint(grades[c.code] ?? "");
    if (gp !== null) {
      totalPoints += gp * c.credits;
      totalCredits += c.credits;
    }
  }
  if (totalCredits === 0) return null;
  return totalPoints / totalCredits;
}

function calcCgpa(semGpas: (number | null)[]): number {
  const valid = semGpas.filter((g): g is number => g !== null);
  if (valid.length === 0) return 0;
  return valid.reduce((a, b) => a + b, 0) / valid.length;
}

function calcKreditDiperoleh(allCourses: Course[], grades: Record<string, GradeValue>): number {
  return allCourses.reduce((acc, c) => {
    const g = grades[c.code] ?? "";
    if (g === "" || g === "F" || g === "C1" || g === "C2") return acc;
    return acc + c.credits;
  }, 0);
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface EditStudentModalProps {
  student: Student;
  courses: Course[];
  onSave: (updates: Partial<Student>) => void;
  onClose: () => void;
}

// ---------------------------------------------------------------------------
// SPM field config
// ---------------------------------------------------------------------------

const SPM_FIELDS: { key: keyof Student["spm"]; label: string; isCefr?: boolean }[] = [
  { key: "bm", label: "Bahasa Melayu (BM)" },
  { key: "bi", label: "Bahasa Inggeris (BI)" },
  { key: "cefr", label: "CEFR", isCefr: true },
  { key: "matematik", label: "Matematik" },
  { key: "sejarah", label: "Sejarah" },
  { key: "pi_pm", label: "PI / PM" },
  { key: "matematik_tambahan", label: "Matematik Tambahan" },
  { key: "sains", label: "Sains" },
  { key: "elektif_teknikal", label: "Elektif Teknikal" },
];

const CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2", ""];

// ---------------------------------------------------------------------------
// Grade dropdown label helper
// ---------------------------------------------------------------------------

function gradeLabel(g: string): string {
  if (g === "") return "— Belum Diambil";
  if (g === "C1") return "C1 (Tangguh-1)";
  if (g === "C2") return "C2 (Tangguh-2)";
  if (g === "Lulus") return "Lulus";
  return g;
}

// ---------------------------------------------------------------------------
// SemesterTab
// ---------------------------------------------------------------------------

interface SemesterTabProps {
  semNum: number;
  semCourses: Course[];
  grades: Record<string, GradeValue>;
  onChange: (code: string, val: GradeValue) => void;
}

function SemesterTab({ semNum, semCourses, grades, onChange }: SemesterTabProps) {
  const semGpa = useMemo(() => calcSemGpa(semCourses, grades), [semCourses, grades]);

  return (
    <div className="space-y-3">
      {semCourses.map((course) => {
        const currentGrade = grades[course.code] ?? "";
        const gp = gradePoint(currentGrade as GradeValue);

        return (
          <div
            key={course.code}
            className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-lg border border-gray-100 bg-gray-50 px-4 py-3"
          >
            {/* Course info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono text-gray-400">{course.code}</span>
                <span className="inline-flex items-center rounded-full bg-[#003F87]/10 text-[#003F87] text-xs font-medium px-2 py-0.5">
                  {course.credits} kredit
                </span>
              </div>
              <p className="text-sm font-medium text-gray-800 mt-0.5 truncate">{course.name}</p>
              {gp !== null && (
                <p className="text-xs text-gray-400 mt-0.5">
                  {gp.toFixed(2)} mata × {course.credits} kredit
                </p>
              )}
            </div>

            {/* Grade select */}
            <div className="sm:w-48 flex-shrink-0">
              <select
                value={currentGrade}
                onChange={(e) => onChange(course.code, e.target.value as GradeValue)}
                className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:border-[#003F87] focus:outline-none focus:ring-1 focus:ring-[#003F87]"
              >
                {ACADEMIC_GRADES.map((g) => (
                  <option key={g} value={g}>
                    {gradeLabel(g)}
                  </option>
                ))}
                <option value="Lulus">Lulus</option>
              </select>
            </div>
          </div>
        );
      })}

      {/* Semester GPA footer */}
      <div className="flex justify-between items-center rounded-lg bg-[#003F87]/5 border border-[#003F87]/20 px-4 py-3 mt-4">
        <span className="text-sm font-medium text-[#003F87]">GPA Semester {semNum}</span>
        <span className="text-lg font-bold text-[#003F87]">
          {semGpa !== null ? semGpa.toFixed(2) : "—"}
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function EditStudentModal({ student, courses, onSave, onClose }: EditStudentModalProps) {
  const [activeTab, setActiveTab] = useState(0);

  // Local form state
  const [nama, setNama] = useState(student.nama);
  const [sekolah, setSekolah] = useState(student.spm.sekolah);
  const [spmFields, setSpmFields] = useState<Record<string, string>>({
    bm: student.spm.bm,
    bi: student.spm.bi,
    cefr: student.spm.cefr,
    matematik: student.spm.matematik,
    sejarah: student.spm.sejarah,
    pi_pm: student.spm.pi_pm,
    matematik_tambahan: student.spm.matematik_tambahan,
    sains: student.spm.sains,
    elektif_teknikal: student.spm.elektif_teknikal,
  });
  const [grades, setGrades] = useState<Record<string, GradeValue>>({ ...student.academic.grades });

  // Grouped courses by semester
  const coursesBySem = useMemo(() => {
    const map: Record<number, Course[]> = {};
    for (let i = 1; i <= 6; i++) map[i] = [];
    for (const c of courses) {
      if (c.semester >= 1 && c.semester <= 6) map[c.semester].push(c);
    }
    return map;
  }, [courses]);

  // Live CGPA across all semesters
  const semGpas = useMemo(
    () =>
      [1, 2, 3, 4, 5, 6].map((s) => calcSemGpa(coursesBySem[s] ?? [], grades)),
    [coursesBySem, grades]
  );
  const liveCgpa = useMemo(() => calcCgpa(semGpas), [semGpas]);

  function handleGradeChange(code: string, val: GradeValue) {
    setGrades((prev) => ({ ...prev, [code]: val }));
  }

  function handleSpmChange(key: string, val: string) {
    setSpmFields((prev) => ({ ...prev, [key]: val }));
  }

  function handleSave() {
    const kredits = calcKreditDiperoleh(courses, grades);
    const peratus = (kredits / 97) * 100;

    const updates: Partial<Student> = {
      nama,
      spm: {
        sekolah,
        bm: spmFields.bm as GradeValue,
        bi: spmFields.bi as GradeValue,
        cefr: spmFields.cefr,
        matematik: spmFields.matematik as GradeValue,
        sejarah: spmFields.sejarah as GradeValue,
        pi_pm: spmFields.pi_pm as GradeValue,
        matematik_tambahan: spmFields.matematik_tambahan as GradeValue,
        sains: spmFields.sains as GradeValue,
        elektif_teknikal: spmFields.elektif_teknikal as GradeValue,
      },
      academic: {
        ...student.academic,
        grades,
        gpa_sem1: semGpas[0],
        gpa_sem2: semGpas[1],
        gpa_sem3: semGpas[2],
        gpa_sem4: semGpas[3],
        gpa_sem5: semGpas[4],
        gpa_sem6: semGpas[5],
        hpnm_terkini: liveCgpa,
        kredit_diperoleh: kredits,
        peratus_siap: peratus,
      },
    };

    onSave(updates);
  }

  const TAB_LABELS = [
    "Profil & SPM",
    "Semester 1",
    "Semester 2",
    "Semester 3",
    "Semester 4",
    "Semester 5",
    "Semester 6",
  ];

  return (
    /* Overlay */
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Modal card — full-screen on mobile, constrained on tablet+ */}
      <div className="relative flex flex-col w-full max-w-3xl h-full sm:h-auto sm:max-h-[90vh] rounded-none sm:rounded-2xl bg-white shadow-2xl overflow-hidden">
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Kemaskini Maklumat Pelajar</h2>
            <p className="text-xs text-gray-400 font-mono mt-0.5">{student.no_pendaftaran}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100"
            aria-label="Tutup"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tab bar — horizontally scrollable on mobile */}
        <div className="flex gap-0 overflow-x-auto border-b border-gray-100 flex-shrink-0 px-4 sm:px-6 pt-3 scrollbar-none">
          {TAB_LABELS.map((label, i) => (
            <button
              key={i}
              onClick={() => setActiveTab(i)}
              className={`px-3 py-2 text-xs font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === i
                  ? "border-[#003F87] text-[#003F87]"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab content — scrollable */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* Tab 0: Profil & SPM */}
          {activeTab === 0 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Nama */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    Nama Pelajar
                  </label>
                  <input
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-800 focus:border-[#003F87] focus:outline-none focus:ring-1 focus:ring-[#003F87]"
                  />
                </div>

                {/* No. Pendaftaran — read-only */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    No. Pendaftaran
                  </label>
                  <input
                    type="text"
                    value={student.no_pendaftaran}
                    readOnly
                    className="w-full rounded-md border border-gray-100 bg-gray-50 px-3 py-2 text-sm text-gray-400 cursor-not-allowed"
                  />
                </div>

                {/* Sekolah */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    Sekolah
                  </label>
                  <input
                    type="text"
                    value={sekolah}
                    onChange={(e) => setSekolah(e.target.value)}
                    className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-800 focus:border-[#003F87] focus:outline-none focus:ring-1 focus:ring-[#003F87]"
                  />
                </div>
              </div>

              {/* SPM Grades */}
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                  Gred SPM
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SPM_FIELDS.map(({ key, label, isCefr }) => (
                    <div key={key}>
                      <label className="block text-xs font-medium text-gray-500 mb-1">
                        {label}
                      </label>
                      {isCefr ? (
                        <select
                          value={spmFields[key]}
                          onChange={(e) => handleSpmChange(key, e.target.value)}
                          className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:border-[#003F87] focus:outline-none focus:ring-1 focus:ring-[#003F87]"
                        >
                          {CEFR_LEVELS.map((l) => (
                            <option key={l} value={l}>
                              {l === "" ? "— Tiada" : l}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <select
                          value={spmFields[key]}
                          onChange={(e) => handleSpmChange(key, e.target.value)}
                          className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:border-[#003F87] focus:outline-none focus:ring-1 focus:ring-[#003F87]"
                        >
                          {SPM_GRADES.map((g) => (
                            <option key={g} value={g}>
                              {g === "" ? "— Tiada" : g}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tabs 1-6: Semesters */}
          {activeTab >= 1 && activeTab <= 6 && (
            <SemesterTab
              semNum={activeTab}
              semCourses={coursesBySem[activeTab] ?? []}
              grades={grades}
              onChange={handleGradeChange}
            />
          )}
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 border-t border-gray-100 px-6 py-4">
          {/* Live CGPA */}
          <div className="flex items-center justify-center gap-3 mb-4 rounded-lg bg-[#007A3D]/5 border border-[#007A3D]/20 px-4 py-2">
            <span className="text-sm text-[#007A3D] font-medium">CGPA Semasa (Dikira Semula):</span>
            <span className="text-xl font-bold text-[#007A3D]">
              {liveCgpa > 0 ? liveCgpa.toFixed(2) : "—"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Batal
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 rounded-lg text-white text-sm font-semibold transition-colors"
              style={{ backgroundColor: "#007A3D" }}
              onMouseEnter={(e) => ((e.target as HTMLButtonElement).style.backgroundColor = "#005f30")}
              onMouseLeave={(e) => ((e.target as HTMLButtonElement).style.backgroundColor = "#007A3D")}
            >
              Simpan & Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
