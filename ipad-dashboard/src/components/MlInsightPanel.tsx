import type { ClassificationResult } from "@/src/types/student";
import RiskBadge from "./RiskBadge";

interface MlInsightPanelProps {
  result: ClassificationResult;
  predictedCgpa: number | null;
}

function SignalIcon({ signal }: { signal: "positive" | "neutral" | "negative" }) {
  if (signal === "positive") {
    return (
      <span
        className="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold flex-shrink-0"
        style={{ backgroundColor: "#dcfce7", color: "#166534" }}
      >
        ✓
      </span>
    );
  }
  if (signal === "negative") {
    return (
      <span
        className="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold flex-shrink-0"
        style={{ backgroundColor: "#fee2e2", color: "#991b1b" }}
      >
        ✗
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold flex-shrink-0"
      style={{ backgroundColor: "#f3f4f6", color: "#57606a" }}
    >
      ~
    </span>
  );
}

function scoreColor(score: number): string {
  if (score >= 72) return "#16a34a";
  if (score >= 50) return "#d97706";
  return "#dc2626";
}

function contributionBarColor(signal: "positive" | "neutral" | "negative"): string {
  if (signal === "positive") return "#16a34a";
  if (signal === "negative") return "#dc2626";
  return "#9ca3af";
}

export default function MlInsightPanel({ result, predictedCgpa }: MlInsightPanelProps) {
  const { label, score, factors } = result;
  const color = scoreColor(score);
  // Max possible contribution sum is 100 (each factor raw 100 × weight)
  // Normalise bar widths relative to their weight × 100 max
  const maxContribution = 35; // highest single factor max (CGPA 35%)

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 overflow-hidden">
      {/* Header */}
      <div
        className="px-4 py-3 text-white text-sm font-semibold"
        style={{ backgroundColor: "#003F87" }}
      >
        Analisis ML — Penilaian Risiko
      </div>

      <div className="p-4 space-y-4">
        {/* Score gauge */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-500 font-medium">Skor Risiko</span>
            <span className="text-2xl font-bold" style={{ color }}>
              {score.toFixed(0)}
              <span className="text-sm font-normal text-gray-400"> / 100</span>
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="h-3 rounded-full transition-all duration-500"
              style={{ width: `${score}%`, backgroundColor: color }}
            />
          </div>
        </div>

        {/* Risk badge */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Status:</span>
          <RiskBadge label={label} size="md" />
        </div>

        {/* Predicted CGPA */}
        {predictedCgpa !== null && (
          <div
            className="rounded-lg px-3 py-2 text-sm flex items-center justify-between"
            style={{ backgroundColor: "#eff6ff", borderLeft: "3px solid #0071BC" }}
          >
            <span className="text-gray-600">CGPA Dijangka Akhir</span>
            <span className="font-bold" style={{ color: "#003F87" }}>
              {predictedCgpa.toFixed(2)}
            </span>
          </div>
        )}

        {/* Factors list */}
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Faktor Penyumbang
          </p>
          <div className="space-y-3">
            {factors.map((factor) => (
              <div key={factor.name}>
                <div className="flex items-center gap-2 mb-1">
                  <SignalIcon signal={factor.signal} />
                  <span className="text-xs font-semibold text-gray-700 flex-1">
                    {factor.name}
                  </span>
                  <span
                    className="text-xs font-mono font-semibold"
                    style={{ color: contributionBarColor(factor.signal) }}
                  >
                    +{factor.contribution.toFixed(1)}
                  </span>
                </div>
                {/* Mini contribution bar */}
                <div className="w-full bg-gray-200 rounded-full h-1.5 ml-7">
                  <div
                    className="h-1.5 rounded-full"
                    style={{
                      width: `${Math.min(100, (factor.contribution / maxContribution) * 100)}%`,
                      backgroundColor: contributionBarColor(factor.signal),
                    }}
                  />
                </div>
                <p className="text-xs text-gray-500 ml-7 mt-0.5">{factor.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
