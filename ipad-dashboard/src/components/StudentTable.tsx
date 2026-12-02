"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import type { Student, RiskLabel, ClassificationResult } from "@/src/types/student";
import RiskBadge from "./RiskBadge";
import GpaSparkline from "./GpaSparkline";

interface StudentRow {
  student: Student;
  classification: ClassificationResult;
}

interface StudentTableProps {
  rows: StudentRow[];
}

type SortKey = "nama" | "cgpa";
type SortDir = "asc" | "desc";

const RISK_FILTERS: { label: string; value: RiskLabel | "Semua" }[] = [
  { label: "Semua", value: "Semua" },
  { label: "High Achiever", value: "High Achiever" },
  { label: "On Track", value: "On Track" },
  { label: "At Risk", value: "At Risk" },
];

export default function StudentTable({ rows }: StudentTableProps) {
  const [filterRisk, setFilterRisk] = useState<RiskLabel | "Semua">("Semua");
  const [sortKey, setSortKey] = useState<SortKey>("nama");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "cgpa" ? "desc" : "asc");
    }
  };

  const filtered = useMemo(() => {
    let result = rows;
    if (filterRisk !== "Semua") {
      result = result.filter((r) => r.classification.label === filterRisk);
    }
    result = [...result].sort((a, b) => {
      if (sortKey === "cgpa") {
        const diff = a.student.academic.hpnm_terkini - b.student.academic.hpnm_terkini;
        return sortDir === "asc" ? diff : -diff;
      }
      // nama
      const diff = a.student.nama.localeCompare(b.student.nama, "ms");
      return sortDir === "asc" ? diff : -diff;
    });
    return result;
  }, [rows, filterRisk, sortKey, sortDir]);

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <span className="text-gray-300 ml-1">↕</span>;
    return <span className="ml-1">{sortDir === "asc" ? "↑" : "↓"}</span>;
  };

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-wrap gap-3 items-center mb-3">
        <div className="flex items-center gap-2">
          <label htmlFor="risk-filter" className="text-sm text-gray-600 font-medium">
            Tapis:
          </label>
          <select
            id="risk-filter"
            value={filterRisk}
            onChange={(e) => setFilterRisk(e.target.value as RiskLabel | "Semua")}
            className="text-sm border border-gray-300 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-[#007A3D]"
          >
            {RISK_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600 font-medium">Susun:</span>
          <button
            onClick={() => handleSort("nama")}
            className={`text-xs px-3 py-1 rounded border transition-colors ${
              sortKey === "nama"
                ? "bg-[#003F87] text-white border-[#003F87]"
                : "bg-white text-gray-600 border-gray-300 hover:border-[#003F87]"
            }`}
          >
            Nama <SortIcon col="nama" />
          </button>
          <button
            onClick={() => handleSort("cgpa")}
            className={`text-xs px-3 py-1 rounded border transition-colors ${
              sortKey === "cgpa"
                ? "bg-[#003F87] text-white border-[#003F87]"
                : "bg-white text-gray-600 border-gray-300 hover:border-[#003F87]"
            }`}
          >
            CGPA <SortIcon col="cgpa" />
          </button>
        </div>

        <span className="ml-auto text-xs text-gray-400">
          {filtered.length} / {rows.length} pelajar
        </span>
      </div>

      {/* Table — overflow-x-auto for horizontal scroll on small screens */}
      <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
        <table className="min-w-full text-sm bg-white">
          <thead>
            <tr style={{ backgroundColor: "#003F87" }} className="text-white">
              <th className="px-3 py-2 text-left font-semibold w-10">Bil.</th>
              <th className="px-3 py-2 text-left font-semibold">Nama Pelajar</th>
              {/* Hide reg no on mobile */}
              <th className="hidden sm:table-cell px-3 py-2 text-left font-semibold whitespace-nowrap">No. Pendaftaran</th>
              <th className="px-3 py-2 text-center font-semibold">CGPA</th>
              {/* Hide % siap on mobile */}
              <th className="hidden sm:table-cell px-3 py-2 text-center font-semibold whitespace-nowrap">% Siap</th>
              {/* Hide sparkline on mobile */}
              <th className="hidden sm:table-cell px-3 py-2 text-center font-semibold whitespace-nowrap">Trend GPA</th>
              <th className="px-3 py-2 text-center font-semibold whitespace-nowrap">Status Risiko</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-gray-400">
                  Tiada pelajar ditemui.
                </td>
              </tr>
            ) : (
              filtered.map(({ student, classification }, idx) => {
                const gpaValues: (number | null)[] = [
                  student.academic.gpa_sem1,
                  student.academic.gpa_sem2,
                  student.academic.gpa_sem3,
                ];
                const encodedId = encodeURIComponent(student.no_pendaftaran);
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
                    <td className="hidden sm:table-cell px-3 py-2 text-xs text-gray-600 font-mono">
                      {student.no_pendaftaran}
                    </td>
                    <td className="px-3 py-2 text-center font-semibold">
                      {student.academic.hpnm_terkini.toFixed(2)}
                    </td>
                    <td className="hidden sm:table-cell px-3 py-2 text-center text-gray-600">
                      {student.academic.peratus_siap.toFixed(1)}%
                    </td>
                    <td className="hidden sm:table-cell px-3 py-2 text-center">
                      <div className="flex justify-center">
                        <GpaSparkline gpaValues={gpaValues} />
                      </div>
                    </td>
                    <td className="px-3 py-2 text-center">
                      <RiskBadge label={classification.label} size="sm" />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
