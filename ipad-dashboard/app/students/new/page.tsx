"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useStudentStore } from "@/src/lib/studentStore";
import coursesData from "@/src/data/courses.json";
import type { Course, GradeValue, Student } from "@/src/types/student";

const courses = coursesData as Course[];

// ---------------------------------------------------------------------------
// Grade helpers (duplicated from modal — kept minimal)
// ---------------------------------------------------------------------------

const ACADEMIC_GRADES: { value: GradeValue; label: string }[] = [
  { value: "", label: "— Belum Diambil" },
  { value: "A+", label: "A+" },
  { value: "A", label: "A" },
  { value: "A-", label: "A-" },
  { value: "B+", label: "B+" },
  { value: "B", label: "B" },
  { value: "B-", label: "B-" },
  { value: "C+", label: "C+" },
  { value: "C", label: "C" },
  { value: "C-", label: "C-" },
  { value: "D+", label: "D+" },
  { value: "D", label: "D" },
  { value: "F", label: "F" },
  { value: "Lulus", label: "Lulus" },
  { value: "C1", label: "C1 (Tangguh-1)" },
  { value: "C2", label: "C2 (Tangguh-2)" },
];

const SPM_GRADES: { value: string; label: string }[] = [
  { value: "", label: "— Tiada" },
  { value: "A+", label: "A+" },
  { value: "A", label: "A" },
  { value: "A-", label: "A-" },
  { value: "B+", label: "B+" },
  { value: "B", label: "B" },
  { value: "B-", label: "B-" },
  { value: "C+", label: "C+" },
  { value: "C", label: "C" },
  { value: "C-", label: "C-" },
  { value: "D+", label: "D+" },
  { value: "D", label: "D" },
  { value: "E", label: "E" },
  { value: "G", label: "G" },
];

const CEFR_LEVELS = [
  { value: "", label: "— Tiada" },
  { value: "A1", label: "A1" },
  { value: "A2", label: "A2" },
  { value: "B1", label: "B1" },
  { value: "B2", label: "B2" },
  { value: "C1", label: "C1" },
  { value: "C2", label: "C2" },
];

const GRADE_POINTS: Record<string, number> = {
  "A+": 4.0, A: 4.0, "A-": 3.67, "B+": 3.33, B: 3.0, "B-": 2.67,
  "C+": 2.33, C: 2.0, "C-": 1.67, "D+": 1.33, D: 1.0, F: 0.0,
  C1: 0.0, C2: 0.0,
};

function gradePoint(g: string): number | null {
  if (!g || g === "Lulus") return null;
  return GRADE_POINTS[g] ?? null;
}

function calcSemGpa(semCourses: Course[], grades: Record<string, string>): number | null {
  let pts = 0, creds = 0;
  for (const c of semCourses) {
    const gp = gradePoint(grades[c.code] ?? "");
    if (gp !== null) { pts += gp * c.credits; creds += c.credits; }
  }
  return creds > 0 ? pts / creds : null;
}

// ---------------------------------------------------------------------------
// SPM field config
// ---------------------------------------------------------------------------

const SPM_FIELDS = [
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

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function NewStudentPage() {
  const router = useRouter();
  const { students, addStudent } = useStudentStore();

  useEffect(() => {
    document.title = "Tambah Pelajar — iPAD";
  }, []);

  // Basic info
  const [noPendaftaran, setNoPendaftaran] = useState("");
  const [nama, setNama] = useState("");
  const [sekolah, setSekolah] = useState("");

  // SPM
  const [spmFields, setSpmFields] = useState<Record<string, string>>({
    bm: "", bi: "", cefr: "", matematik: "", sejarah: "",
    pi_pm: "", matematik_tambahan: "", sains: "", elektif_teknikal: "",
  });

  // Sem 1 grades (optional)
  const sem1Courses = useMemo(() => courses.filter((c) => c.semester === 1), []);
  const [sem1Grades, setSem1Grades] = useState<Record<string, string>>({});

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  // Live Sem 1 GPA
  const sem1Gpa = useMemo(
    () => calcSemGpa(sem1Courses, sem1Grades),
    [sem1Courses, sem1Grades]
  );

  function validate(): Record<string, string> {
    const errs: Record<string, string> = {};
    if (!noPendaftaran.trim()) {
      errs.noPendaftaran = "No. Pendaftaran diperlukan.";
    } else if (students.some((s) => s.no_pendaftaran === noPendaftaran.trim())) {
      errs.noPendaftaran = "No. Pendaftaran ini sudah wujud.";
    }
    if (!nama.trim()) {
      errs.nama = "Nama pelajar diperlukan.";
    }
    return errs;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    // Build grades — merge all empty grades + sem1 entries
    const allGrades: Record<string, GradeValue> = {};
    for (const c of courses) allGrades[c.code] = "";
    for (const [code, val] of Object.entries(sem1Grades)) {
      allGrades[code] = val as GradeValue;
    }

    // Sem GPAs
    const gpa1 = calcSemGpa(sem1Courses, sem1Grades);

    // Credits earned
    const kredits = courses.reduce((acc, c) => {
      const g = allGrades[c.code];
      if (!g || g === "F" || g === "C1" || g === "C2") return acc;
      return acc + c.credits;
    }, 0);

    const newStudent: Omit<Student, "id"> = {
      no_pendaftaran: noPendaftaran.trim(),
      nama: nama.trim(),
      spm: {
        sekolah: sekolah.trim(),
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
        gpa_sem1: gpa1,
        gpa_sem2: null,
        gpa_sem3: null,
        gpa_sem4: null,
        gpa_sem5: null,
        gpa_sem6: null,
        hpnm_terkini: gpa1 ?? 0,
        status_akademik: "",
        kredit_diperoleh: kredits,
        peratus_siap: (kredits / 97) * 100,
        grades: allGrades,
      },
    };

    addStudent(newStudent);
    router.push(`/students/${encodeURIComponent(noPendaftaran.trim())}`);
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-[#003F87] hover:underline mb-6"
      >
        ← Kembali ke Senarai
      </Link>

      <h1 className="text-xl font-bold text-gray-900 mb-1">Tambah Pelajar Baru</h1>
      <p className="text-sm text-gray-500 mb-8">
        Isi maklumat asas. Gred semester boleh dikemaskini kemudian melalui halaman profil pelajar.
      </p>

      <form onSubmit={handleSubmit} noValidate className="space-y-8">
        {/* Section 1 — Maklumat Asas */}
        <section>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4 pb-2 border-b border-gray-100">
            Maklumat Asas
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* No. Pendaftaran */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                No. Pendaftaran <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={noPendaftaran}
                onChange={(e) => {
                  setNoPendaftaran(e.target.value);
                  if (submitted) setErrors(validate());
                }}
                placeholder="cth: 20DIT25F1028"
                className={`w-full rounded-md border px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 ${
                  errors.noPendaftaran
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                    : "border-gray-200 focus:border-[#003F87] focus:ring-[#003F87]"
                }`}
              />
              {errors.noPendaftaran && (
                <p className="mt-1 text-xs text-red-500">{errors.noPendaftaran}</p>
              )}
            </div>

            {/* Nama */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nama Pelajar <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={nama}
                onChange={(e) => {
                  setNama(e.target.value);
                  if (submitted) setErrors(validate());
                }}
                placeholder="Nama penuh"
                className={`w-full rounded-md border px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 ${
                  errors.nama
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                    : "border-gray-200 focus:border-[#003F87] focus:ring-[#003F87]"
                }`}
              />
              {errors.nama && (
                <p className="mt-1 text-xs text-red-500">{errors.nama}</p>
              )}
            </div>

            {/* Sekolah */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sekolah
              </label>
              <input
                type="text"
                value={sekolah}
                onChange={(e) => setSekolah(e.target.value)}
                placeholder="Nama sekolah (pilihan)"
                className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-800 focus:border-[#003F87] focus:outline-none focus:ring-1 focus:ring-[#003F87]"
              />
            </div>
          </div>
        </section>

        {/* Section 2 — Profil SPM */}
        <section>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4 pb-2 border-b border-gray-100">
            Profil SPM
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SPM_FIELDS.map(({ key, label, isCefr }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {label}
                </label>
                <select
                  value={spmFields[key]}
                  onChange={(e) =>
                    setSpmFields((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:border-[#003F87] focus:outline-none focus:ring-1 focus:ring-[#003F87]"
                >
                  {isCefr
                    ? CEFR_LEVELS.map((l) => (
                        <option key={l.value} value={l.value}>
                          {l.label}
                        </option>
                      ))
                    : SPM_GRADES.map((g) => (
                        <option key={g.value} value={g.value}>
                          {g.label}
                        </option>
                      ))}
                </select>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3 — Semester 1 (optional) */}
        <section>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 pb-2 border-b border-gray-100">
            Gred Semester 1 (Pilihan)
          </h2>
          <p className="text-xs text-gray-400 mb-4">
            Gred boleh ditambah kemudian melalui halaman profil pelajar.
          </p>

          <div className="space-y-2">
            {sem1Courses.map((course) => (
              <div
                key={course.code}
                className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-lg border border-gray-100 bg-gray-50 px-4 py-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono text-gray-400">{course.code}</span>
                    <span className="inline-flex items-center rounded-full bg-[#003F87]/10 text-[#003F87] text-xs px-2 py-0.5">
                      {course.credits} kredit
                    </span>
                  </div>
                  <p className="text-sm font-medium text-gray-800 mt-0.5">{course.name}</p>
                </div>
                <div className="sm:w-48 flex-shrink-0">
                  <select
                    value={sem1Grades[course.code] ?? ""}
                    onChange={(e) =>
                      setSem1Grades((prev) => ({ ...prev, [course.code]: e.target.value }))
                    }
                    className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:border-[#003F87] focus:outline-none focus:ring-1 focus:ring-[#003F87]"
                  >
                    {ACADEMIC_GRADES.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>

          {/* Live Sem 1 GPA */}
          {sem1Gpa !== null && (
            <div className="mt-3 flex justify-between items-center rounded-lg bg-[#003F87]/5 border border-[#003F87]/20 px-4 py-3">
              <span className="text-sm font-medium text-[#003F87]">GPA Semester 1 (Dikira)</span>
              <span className="text-lg font-bold text-[#003F87]">{sem1Gpa.toFixed(2)}</span>
            </div>
          )}
        </section>

        {/* Submit */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <Link
            href="/"
            className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Batal
          </Link>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg text-white text-sm font-semibold transition-colors"
            style={{ backgroundColor: "#007A3D" }}
            onMouseEnter={(e) => ((e.target as HTMLButtonElement).style.backgroundColor = "#005f30")}
            onMouseLeave={(e) => ((e.target as HTMLButtonElement).style.backgroundColor = "#007A3D")}
          >
            Tambah Pelajar
          </button>
        </div>
      </form>
    </div>
  );
}
