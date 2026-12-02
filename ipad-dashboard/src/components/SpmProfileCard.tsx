import type { SpmProfile, GradeValue } from "@/src/types/student";

interface SpmProfileCardProps {
  spm: SpmProfile;
}

function gradeStyle(grade: GradeValue | string | undefined): {
  bg: string;
  text: string;
} {
  if (!grade || grade === "" || grade === "-") {
    return { bg: "#f3f4f6", text: "#57606a" };
  }
  const g = grade as string;
  if (g.startsWith("A")) return { bg: "#dcfce7", text: "#166534" };
  if (g.startsWith("B")) return { bg: "#dbeafe", text: "#1e40af" };
  if (g.startsWith("C") && !g.startsWith("C1") && !g.startsWith("C2"))
    return { bg: "#fef9c3", text: "#854d0e" };
  if (g.startsWith("D") || g === "E") return { bg: "#ffedd5", text: "#9a3412" };
  if (g === "F" || g === "G") return { bg: "#fee2e2", text: "#991b1b" };
  return { bg: "#f3f4f6", text: "#57606a" };
}

interface SpmRow {
  subject: string;
  grade: GradeValue | string;
  note?: string;
}

export default function SpmProfileCard({ spm }: SpmProfileCardProps) {
  const rows: SpmRow[] = [
    { subject: "Bahasa Melayu", grade: spm.bm },
    {
      subject: "Bahasa Inggeris",
      grade: spm.bi,
      note: spm.cefr ? `CEFR: ${spm.cefr}` : undefined,
    },
    { subject: "Matematik", grade: spm.matematik },
    { subject: "Sejarah", grade: spm.sejarah },
    { subject: "Pendidikan Islam / Moral", grade: spm.pi_pm },
    { subject: "Matematik Tambahan", grade: spm.matematik_tambahan },
    { subject: "Sains / Fizik", grade: spm.sains },
    { subject: "Elektif Teknikal", grade: spm.elektif_teknikal },
  ];

  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden">
      {/* Header */}
      <div
        className="px-4 py-3"
        style={{ backgroundColor: "#007A3D" }}
      >
        <p className="text-white text-sm font-semibold">Latar Belakang SPM</p>
        {spm.sekolah && (
          <p className="text-green-100 text-xs mt-0.5 truncate">{spm.sekolah}</p>
        )}
      </div>

      {/* Table */}
      <table className="w-full text-sm bg-white">
        <thead>
          <tr className="border-b border-gray-100">
            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500 w-2/3">
              Subjek
            </th>
            <th className="px-3 py-2 text-center text-xs font-semibold text-gray-500">
              Gred
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => {
            const { bg, text } = gradeStyle(row.grade);
            const display = row.grade || "—";
            return (
              <tr
                key={row.subject}
                className={`border-b border-gray-50 ${
                  idx % 2 === 0 ? "bg-white" : "bg-gray-50/40"
                }`}
              >
                <td className="px-3 py-2">
                  <span className="text-gray-700 text-xs">{row.subject}</span>
                  {row.note && (
                    <span className="ml-1.5 text-xs text-gray-400">{row.note}</span>
                  )}
                </td>
                <td className="px-3 py-2 text-center">
                  <span
                    className="inline-block text-xs font-semibold px-2 py-0.5 rounded"
                    style={{ backgroundColor: bg, color: text }}
                  >
                    {display}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
