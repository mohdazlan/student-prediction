import type { RiskLabel } from "@/src/types/student";

interface RiskBadgeProps {
  label: RiskLabel;
  size?: "sm" | "md";
}

const styles: Record<RiskLabel, { bg: string; text: string; border: string }> = {
  "High Achiever": {
    bg: "#DCFCE7",
    text: "#166534",
    border: "#86EFAC",
  },
  "On Track": {
    bg: "#FEF9C3",
    text: "#854D0E",
    border: "#FDE047",
  },
  "At Risk": {
    bg: "#FEE2E2",
    text: "#991B1B",
    border: "#FCA5A5",
  },
};

export default function RiskBadge({ label, size = "md" }: RiskBadgeProps) {
  const s = styles[label];
  const padding = size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";
  return (
    <span
      className={`inline-block rounded-full font-semibold border ${padding}`}
      style={{ backgroundColor: s.bg, color: s.text, borderColor: s.border }}
    >
      {label}
    </span>
  );
}
