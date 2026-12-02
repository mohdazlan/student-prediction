"use client";

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { CohortStats } from "@/src/types/student";

interface RiskDonutChartProps {
  stats: CohortStats;
}

const SEGMENTS = [
  { key: "highAchievers", label: "High Achiever", color: "#007A3D" },
  { key: "onTrack",       label: "On Track",      color: "#F59E0B" },
  { key: "atRisk",        label: "At Risk",        color: "#EF4444" },
] as const;

export default function RiskDonutChart({ stats }: RiskDonutChartProps) {
  const data = SEGMENTS.map((seg) => ({
    name: seg.label,
    value: stats[seg.key as keyof CohortStats] as number,
    color: seg.color,
  })).filter((d) => d.value > 0);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 h-full">
      <h2 className="text-sm font-semibold text-gray-700 mb-2">Taburan Risiko Pelajar</h2>
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={2}
            dataKey="value"
            label={({ name, value }) => `${value}`}
            labelLine={false}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => [`${value} pelajar`, ""] as [string, string]} />
          <Legend
            formatter={(value) => (
              <span className="text-xs text-gray-700">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
