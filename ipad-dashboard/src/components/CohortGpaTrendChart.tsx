"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

interface CohortGpaTrendChartProps {
  avgGpaTrend: number[];
}

const SEM_LABELS = ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6"];

export default function CohortGpaTrendChart({ avgGpaTrend }: CohortGpaTrendChartProps) {
  // Build data: semesters with real data (gpa > 0) are "actual", rest are projected
  const data = SEM_LABELS.map((label, i) => {
    const gpa = avgGpaTrend[i] ?? 0;
    const hasData = gpa > 0;
    return {
      name: label,
      actual: hasData ? gpa : null,
      projected: !hasData ? gpa : null,
    };
  });

  // Find the last index with actual data to extend the projected line
  const lastActualIdx = data.reduce((last, d, i) => (d.actual !== null ? i : last), -1);
  // Bridge: add the last actual point as the first projected point
  if (lastActualIdx >= 0 && lastActualIdx < data.length - 1) {
    data[lastActualIdx] = {
      ...data[lastActualIdx],
      projected: data[lastActualIdx].actual,
    };
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 h-full">
      <h2 className="text-sm font-semibold text-gray-700 mb-2">Trend Purata GPA Kohort</h2>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis domain={[2.0, 4.0]} tick={{ fontSize: 11 }} tickCount={5} />
          <Tooltip
            formatter={(value) => {
              const v = typeof value === "number" ? value.toFixed(3) : "—";
              return [v, "Purata GPA"] as [string, string];
            }}
          />
          <ReferenceLine y={3.5} stroke="#007A3D" strokeDasharray="4 2" label={{ value: "3.50", position: "right", fontSize: 10 }} />
          {/* Solid line for actual data */}
          <Line
            type="monotone"
            dataKey="actual"
            stroke="#003F87"
            strokeWidth={2}
            dot={{ r: 4, fill: "#003F87" }}
            connectNulls={false}
            name="Purata GPA"
          />
          {/* Dashed line for projected */}
          <Line
            type="monotone"
            dataKey="projected"
            stroke="#0071BC"
            strokeWidth={2}
            strokeDasharray="6 3"
            dot={{ r: 3, fill: "#0071BC", strokeDasharray: "0" }}
            connectNulls={false}
            name="Unjuran"
          />
        </LineChart>
      </ResponsiveContainer>
      <p className="text-xs text-gray-400 mt-1">
        <span className="inline-block w-6 border-t-2 border-[#003F87] mr-1 align-middle" />
        Sebenar &nbsp;
        <span className="inline-block w-6 border-t-2 border-dashed border-[#0071BC] mr-1 align-middle" />
        Unjuran
      </p>
    </div>
  );
}
