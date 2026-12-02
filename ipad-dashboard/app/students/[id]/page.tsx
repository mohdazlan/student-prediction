"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useMemo, useState, useEffect, Suspense } from "react";
import { useStudentStore } from "@/src/lib/studentStore";
import { classifyStudent, predictFutureCgpa } from "@/src/lib/mlClassifier";
import RiskBadge from "@/src/components/RiskBadge";
import GpaBarChart from "@/src/components/GpaBarChart";
import MlInsightPanel from "@/src/components/MlInsightPanel";
import SubjectsBySemester from "@/src/components/SubjectsBySemester";
import SpmProfileCard from "@/src/components/SpmProfileCard";
import EditStudentModal from "@/src/components/EditStudentModal";
import coursesData from "@/src/data/courses.json";
import type { Course, Student } from "@/src/types/student";

const courses = coursesData as Course[];

function StudentProfile() {
  const params = useParams<{ id: string }>();
  const rawId = params?.id ?? "";
  const no_pendaftaran = decodeURIComponent(rawId);

  const { getStudentById, updateStudent } = useStudentStore();
  const student = getStudentById(no_pendaftaran);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    if (student) {
      document.title = `Profil ${student.nama} — iPAD`;
    }
  }, [student]);

  const result = useMemo(
    () => (student ? classifyStudent(student) : null),
    [student]
  );
  const predictedCgpa = useMemo(
    () => (student ? predictFutureCgpa(student) : null),
    [student]
  );

  // Loading state — store seeded asynchronously on mount
  if (!student && no_pendaftaran) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-400 text-sm mb-4">Memuat…</p>
        <Link
          href="/"
          className="text-sm text-[#003F87] hover:underline"
        >
          ← Kembali ke Senarai
        </Link>
      </div>
    );
  }

  if (!student || !result) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-lg font-semibold text-gray-700 mb-2">
          Pelajar tidak dijumpai
        </p>
        <p className="text-sm text-gray-400 mb-6">
          No. Pendaftaran: <span className="font-mono">{no_pendaftaran}</span>
        </p>
        <Link
          href="/"
          className="inline-block px-4 py-2 rounded text-white text-sm font-medium"
          style={{ backgroundColor: "#003F87" }}
        >
          ← Kembali ke Senarai
        </Link>
      </div>
    );
  }

  return (
    <>
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Back button */}
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-[#003F87] hover:underline"
      >
        ← Kembali ke Senarai
      </Link>

      {/* Header card */}
      <div className="rounded-xl border border-gray-200 bg-white px-6 py-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-gray-900">{student.nama}</h1>
            <p className="text-sm font-mono text-gray-500">{student.no_pendaftaran}</p>
            {student.spm.sekolah && (
              <p className="text-sm text-gray-500">{student.spm.sekolah}</p>
            )}
          </div>
          <div className="flex flex-col items-end gap-2">
            <RiskBadge label={result.label} size="md" />
            <div className="text-right">
              <p className="text-xs text-gray-400">CGPA Semasa</p>
              <p
                className="text-2xl font-bold"
                style={{ color: "#003F87" }}
              >
                {student.academic.hpnm_terkini.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Quick stats strip */}
        <div className="mt-4 flex flex-wrap gap-4 pt-4 border-t border-gray-100">
          <div className="text-center">
            <p className="text-xs text-gray-400">Kredit Diperoleh</p>
            <p className="text-sm font-semibold text-gray-700">
              {student.academic.kredit_diperoleh} / 97
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400">% Siap</p>
            <p className="text-sm font-semibold text-gray-700">
              {student.academic.peratus_siap.toFixed(1)}%
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400">Status Akademik</p>
            <p className="text-sm font-semibold text-gray-700">
              {student.academic.status_akademik || "—"}
            </p>
          </div>
          {predictedCgpa !== null && (
            <div className="text-center">
              <p className="text-xs text-gray-400">CGPA Dijangka Akhir</p>
              <p
                className="text-sm font-semibold"
                style={{ color: "#0071BC" }}
              >
                {predictedCgpa.toFixed(2)}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Left column — 60% (3/5) */}
        <div className="lg:col-span-3 space-y-6">
          {/* GPA Bar Chart */}
          <div className="rounded-xl border border-gray-200 bg-white px-5 py-4 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">
              Prestasi GPA Per Semester
            </h2>
            <GpaBarChart student={student} />
          </div>

          {/* Subjects by semester */}
          <div className="rounded-xl border border-gray-200 bg-white px-5 py-4 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">
              Kursus Mengikut Semester
            </h2>
            <SubjectsBySemester student={student} courses={courses} />
          </div>
        </div>

        {/* Right column — 40% (2/5) */}
        <div className="lg:col-span-2 space-y-5">
          {/* ML Insight panel */}
          <MlInsightPanel result={result} predictedCgpa={predictedCgpa} />

          {/* SPM Profile card */}
          <SpmProfileCard spm={student.spm} />

          {/* Edit button */}
          <button
            onClick={() => setEditOpen(true)}
            className="w-full py-2.5 rounded-lg border border-[#003F87] text-sm font-medium text-[#003F87] hover:bg-[#003F87] hover:text-white transition-colors"
          >
            ✏️ Kemaskini Maklumat
          </button>
        </div>
      </div>
    </div>

    {/* Edit modal */}
    {editOpen && (
      <EditStudentModal
        student={student}
        courses={courses}
        onSave={(updates: Partial<Student>) => {
          updateStudent(student.id, updates);
          setEditOpen(false);
        }}
        onClose={() => setEditOpen(false)}
      />
    )}
    </>
  );
}

export default function StudentProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <p className="text-gray-400 text-sm">Memuat profil pelajar…</p>
        </div>
      }
    >
      <StudentProfile />
    </Suspense>
  );
}
