"use client";

import { useMemo, useEffect } from "react";
import Link from "next/link";
import { useStudentStore } from "@/src/lib/studentStore";
import { classifyStudent } from "@/src/lib/mlClassifier";
import RiskBadge from "@/src/components/RiskBadge";
import GpaSparkline from "@/src/components/GpaSparkline";

export default function StudentsPage() {
  const { students } = useStudentStore();

  useEffect(() => {
    document.title = "Senarai Pelajar — iPAD";
  }, []);

  const rows = useMemo(
    () =>
      students.map((s) => ({
        student: s,
        classification: classifyStudent(s),
      })),
    [students]
  );

  if (students.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <p className="text-gray-400">Memuatkan data pelajar…</p>
      </div>
    );
  }

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Senarai Pelajar</h1>
          <p className="text-sm text-gray-500">
            Kohort Ambilan Sesi I: 2025/2026 — {students.length} pelajar
          </p>
        </div>
        <Link
          href="/students/new"
          className="text-sm font-medium px-4 py-2 rounded text-white transition-colors"
          style={{ backgroundColor: "#007A3D" }}
        >
          + Tambah Pelajar
        </Link>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
        <table className="min-w-full text-sm bg-white">
          <thead>
            <tr style={{ backgroundColor: "#003F87" }} className="text-white">
              <th className="px-3 py-2 text-left font-semibold w-10">Bil.</th>
              <th className="px-3 py-2 text-left font-semibold">Nama Pelajar</th>
              <th className="px-3 py-2 text-left font-semibold whitespace-nowrap">No. Pendaftaran</th>
              <th className="px-3 py-2 text-center font-semibold">Sem 1</th>
              <th className="px-3 py-2 text-center font-semibold">Sem 2</th>
              <th className="px-3 py-2 text-center font-semibold">Sem 3</th>
              <th className="px-3 py-2 text-center font-semibold">CGPA</th>
              <th className="px-3 py-2 text-center font-semibold whitespace-nowrap">Kredit</th>
              <th className="px-3 py-2 text-center font-semibold whitespace-nowrap">% Siap</th>
              <th className="px-3 py-2 text-center font-semibold whitespace-nowrap">Trend</th>
              <th className="px-3 py-2 text-center font-semibold whitespace-nowrap">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ student, classification }, idx) => {
              const { academic } = student;
              const gpaValues: (number | null)[] = [
                academic.gpa_sem1,
                academic.gpa_sem2,
                academic.gpa_sem3,
              ];
              const encodedId = encodeURIComponent(student.no_pendaftaran);
              const fmtGpa = (v: number | null) =>
                v !== null ? v.toFixed(2) : <span className="text-gray-300">—</span>;

              return (
                <tr
                  key={student.id}
                  className={`border-t border-gray-100 hover:bg-gray-50 transition-colors ${
                    idx % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                  }`}
                >
                  <td className="px-3 py-2 text-gray-400 text-xs">{idx + 1}</td>
                  <td className="px-3 py-2">
                    <Link
                      href={`/students/${encodedId}`}
                      className="font-medium text-[#003F87] hover:underline"
                    >
                      {student.nama}
                    </Link>
                  </td>
                  <td className="px-3 py-2 text-xs text-gray-600 font-mono">
                    {student.no_pendaftaran}
                  </td>
                  <td className="px-3 py-2 text-center text-gray-700">{fmtGpa(academic.gpa_sem1)}</td>
                  <td className="px-3 py-2 text-center text-gray-700">{fmtGpa(academic.gpa_sem2)}</td>
                  <td className="px-3 py-2 text-center text-gray-700">{fmtGpa(academic.gpa_sem3)}</td>
                  <td className="px-3 py-2 text-center font-semibold">
                    {academic.hpnm_terkini.toFixed(2)}
                  </td>
                  <td className="px-3 py-2 text-center text-gray-600">
                    {academic.kredit_diperoleh}
                  </td>
                  <td className="px-3 py-2 text-center text-gray-600">
                    {academic.peratus_siap.toFixed(1)}%
                  </td>
                  <td className="px-3 py-2 text-center">
                    <div className="flex justify-center">
                      <GpaSparkline gpaValues={gpaValues} />
                    </div>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <RiskBadge label={classification.label} size="sm" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
