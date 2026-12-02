"use client";

import { LineChart, Line, ResponsiveContainer } from "recharts";

interface GpaSparklineProps {
  gpaValues: (number | null)[];
}

export default function GpaSparkline({ gpaValues }: GpaSparklineProps) {
  const data = gpaValues
    .map((v, i) => ({ sem: i + 1, gpa: v }))
    .filter((d): d is { sem: number; gpa: number } => d.gpa !== null);

  if (data.length < 2) {
    return <span className="text-xs text-gray-400">—</span>;
  }

  const first = data[0].gpa;
  const last = data[data.length - 1].gpa;
  const color = last >= first ? "#007A3D" : "#EF4444";

  return (
    <ResponsiveContainer width={80} height={28}>
      <LineChart data={data}>
        <Line
          type="monotone"
          dataKey="gpa"
          stroke={color}
          strokeWidth={1.5}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
