interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  color?: "green" | "blue" | "amber" | "red";
}

const colorMap: Record<NonNullable<KpiCardProps["color"]>, string> = {
  green: "#007A3D",
  blue: "#003F87",
  amber: "#D97706",
  red: "#DC2626",
};

export default function KpiCard({ title, value, subtitle, color = "blue" }: KpiCardProps) {
  const accent = colorMap[color];
  return (
    <div
      className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
      style={{ borderTopWidth: 4, borderTopColor: accent }}
    >
      <div className="px-4 py-4">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{title}</p>
        <p className="mt-1 text-3xl font-bold text-gray-900">{value}</p>
        {subtitle && (
          <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
