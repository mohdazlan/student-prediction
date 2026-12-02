"use client";

import { useMemo, useState, useEffect } from "react";
import { useStudentStore } from "@/src/lib/studentStore";
import { classifyStudent, getCohortStats } from "@/src/lib/mlClassifier";
import KpiCard from "@/src/components/KpiCard";
import RiskDonutChart from "@/src/components/RiskDonutChart";
import CohortGpaTrendChart from "@/src/components/CohortGpaTrendChart";
import StudentTable from "@/src/components/StudentTable";

export default function OverviewPage() {
  const { students } = useStudentStore();
  const [today, setToday] = useState("");

  useEffect(() => {
    document.title = "Dashboard Pemantauan — iPAD DIT Trek SAD";
    setToday(
      new Date().toLocaleDateString("ms-MY", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    );
  }, []);

  const { rows, stats } = useMemo(() => {
    if (students.length === 0) return { rows: [], stats: getCohortStats([]) };
    const rows = students.map((s) => ({
      student: s,
      classification: classifyStudent(s),
    }));
    const stats = getCohortStats(students);
    return { rows, stats };
  }, [students]);

  if (students.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-64 gap-3">
        <p className="text-gray-400">Memuatkan data pelajar…</p>
        <p className="text-xs text-gray-300">
          Jika data tidak muncul, cuba muat semula halaman ini.
        </p>
      </div>
    );
  }

  const anugerahCount = rows.filter(
    (r) => r.student.academic.hpnm_terkini >= 3.5
  ).length;

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-6 space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">
          Dashboard Pemantauan Pelajar
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Kohort Ambilan Sesi I: 2025/2026 &nbsp;·&nbsp; Kemaskini: {today}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <KpiCard
          title="Jumlah Pelajar"
          value={stats.total}
          subtitle="Kohort aktif"
          color="blue"
        />
        <KpiCard
          title="Purata CGPA"
          value={stats.averageCgpa.toFixed(3)}
          subtitle="Kesemua semester"
          color="green"
        />
        <KpiCard
          title="% Siap Kohort"
          value={`${stats.averageCompletion.toFixed(1)}%`}
          subtitle="Purata kredit siap"
          color="blue"
        />
        <KpiCard
          title="Anugerah KJ"
          value={anugerahCount}
          subtitle="CGPA ≥ 3.50"
          color="green"
        />
        <KpiCard
          title="Pelajar Berisiko"
          value={stats.atRisk}
          subtitle="Perlu perhatian"
          color={stats.atRisk > 0 ? "red" : "green"}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <RiskDonutChart stats={stats} />
        </div>
        <div className="lg:col-span-3">
          <CohortGpaTrendChart avgGpaTrend={stats.avgGpaTrend} />
        </div>
      </div>

      {/* Student table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <h2 className="text-base font-semibold text-gray-800 mb-3">Senarai Pelajar</h2>
        <StudentTable rows={rows} />
      </div>
    </div>
  );
}
