"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { Student } from "@/src/types/student";
import { predictFutureCgpa } from "@/src/lib/mlClassifier";

interface GpaBarChartProps {
  student: Student;
}

interface SemData {
  label: string;
  gpa: number | null;
  projected: boolean;
}

const POLY_BLUE = "#003F87";
const POLY_LIGHTBLUE = "#0071BC";

function buildChartData(student: Student): SemData[] {
  const { academic } = student;
  const actual: (number | null)[] = [
    academic.gpa_sem1,
    academic.gpa_sem2,
    academic.gpa_sem3,
    academic.gpa_sem4,
    academic.gpa_sem5,
    academic.gpa_sem6,
  ];

  const predictedCgpa = predictFutureCgpa(student);
  const lastActualIdx = actual.reduce(
    (last, v, i) => (v !== null ? i : last),
    -1
  );

  // Build a linear projection per remaining semester based on trend
  const availablePoints = actual
    .map((v, i) => (v !== null ? { x: i + 1, y: v } : null))
    .filter(Boolean) as { x: number; y: number }[];

  let slope = 0;
  let intercept = 0;
  if (availablePoints.length >= 2) {
    const n = availablePoints.length;
    const sumX = availablePoints.reduce((s, p) => s + p.x, 0);
    const sumY = availablePoints.reduce((s, p) => s + p.y, 0);
    const sumXY = availablePoints.reduce((s, p) => s + p.x * p.y, 0);
    const sumX2 = availablePoints.reduce((s, p) => s + p.x * p.x, 0);
    const denom = n * sumX2 - sumX * sumX;
    if (denom !== 0) {
      slope = (n * sumXY - sumX * sumY) / denom;
      intercept = (sumY - slope * sumX) / n;
    } else {
      intercept = sumY / n;
    }
  }

  return actual.map((v, i) => {
    const semNum = i + 1;
    const isProjected = v === null && predictedCgpa !== null;
    let gpa: number | null = v;
    if (isProjected && availablePoints.length >= 2) {
      const raw = slope * semNum + intercept;
      gpa = parseFloat(Math.min(4.0, Math.max(0.0, raw)).toFixed(2));
    }
    return {
      label: `Sem ${semNum}${isProjected ? "*" : ""}`,
      gpa,
      projected: isProjected,
    };
  });
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: { value: number; payload: SemData }[];
  label?: string;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const { value, payload: data } = payload[0];
  return (
    <div className="bg-white border border-gray-200 rounded shadow px-3 py-2 text-xs">
      <p className="font-semibold text-gray-700">
        {data.projected ? "Dijangka" : "GPA"}: {value.toFixed(2)}
      </p>
      {data.projected && (
        <p className="text-gray-400">Unjuran berdasarkan tren</p>
      )}
    </div>
  );
}

export default function GpaBarChart({ student }: GpaBarChartProps) {
  const data = buildChartData(student);

  return (
    <div>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#57606a" }} />
          <YAxis domain={[0, 4.0]} tickCount={5} tick={{ fontSize: 12, fill: "#57606a" }} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={3.5} stroke="#16a34a" strokeDasharray="4 4" label={{ value: "3.50 Anugerah", position: "insideTopRight", fontSize: 10, fill: "#16a34a" }} />
          <Bar dataKey="gpa" radius={[3, 3, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.projected ? POLY_LIGHTBLUE : POLY_BLUE}
                fillOpacity={entry.projected ? 0.4 : 1}
                stroke={entry.projected ? POLY_LIGHTBLUE : "none"}
                strokeDasharray={entry.projected ? "4 2" : "0"}
                strokeWidth={entry.projected ? 1.5 : 0}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="text-xs text-gray-400 mt-1">
        * Sem 4–6 adalah unjuran berdasarkan tren linear &nbsp;|&nbsp;
        <span className="inline-block w-3 h-3 rounded-sm align-middle" style={{ backgroundColor: POLY_BLUE }} /> Sebenar &nbsp;
        <span className="inline-block w-3 h-3 rounded-sm align-middle opacity-40" style={{ backgroundColor: POLY_LIGHTBLUE }} /> Dijangka
      </p>
    </div>
  );
}
