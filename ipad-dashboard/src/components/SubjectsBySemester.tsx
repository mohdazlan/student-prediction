import type { Student, Course, GradeValue } from "@/src/types/student";

interface SubjectsBySemesterProps {
  student: Student;
  courses: Course[];
}

// Session labels per semester (adjust years as needed)
const SESSION_LABELS: Record<number, string> = {
  1: "Sesi I: 2024/2025",
  2: "Sesi II: 2024/2025",
  3: "Sesi I: 2025/2026",
  4: "Sesi II: 2025/2026",
  5: "Sesi I: 2026/2027",
  6: "Sesi II: 2026/2027",
};

function gradeStyle(grade: GradeValue | undefined): {
  bg: string;
  text: string;
  label: string;
} {
  if (!grade) {
    return { bg: "#f3f4f6", text: "#57606a", label: "Belum Diambil" };
  }
  switch (grade) {
    case "A+":
    case "A":
    case "A-":
      return { bg: "#dcfce7", text: "#166534", label: grade };
    case "B+":
    case "B":
    case "B-":
      return { bg: "#dbeafe", text: "#1e40af", label: grade };
    case "C+":
    case "C":
    case "C-":
      return { bg: "#fef9c3", text: "#854d0e", label: grade };
    case "D+":
    case "D":
      return { bg: "#ffedd5", text: "#9a3412", label: grade };
    case "F":
      return { bg: "#fee2e2", text: "#991b1b", label: grade };
    case "C1":
    case "C2":
      return { bg: "#ede9fe", text: "#5b21b6", label: grade };
    case "Lulus":
      return { bg: "#ccfbf1", text: "#0f766e", label: "Lulus" };
    case "G":
    case "E":
      return { bg: "#fee2e2", text: "#991b1b", label: grade };
    default:
      return { bg: "#f3f4f6", text: "#57606a", label: grade };
  }
}

function semesterGpaFromRecord(student: Student, sem: number): number | null {
  const field = `gpa_sem${sem}` as keyof Student["academic"];
  const val = student.academic[field] as number | null;
  return val ?? null;
}

export default function SubjectsBySemester({ student, courses }: SubjectsBySemesterProps) {
  const { grades } = student.academic;

  // Group by semester
  const bySemester: Record<number, Course[]> = {};
  for (let s = 1; s <= 6; s++) {
    bySemester[s] = courses.filter((c) => c.semester === s);
  }

  return (
    <div className="space-y-6">
      {[1, 2, 3, 4, 5, 6].map((sem) => {
        const semCourses = bySemester[sem] ?? [];
        const semGpa = semesterGpaFromRecord(student, sem);
        const isUpcoming = sem >= 4 && semGpa === null;

        return (
          <div
            key={sem}
            className={`rounded-xl border overflow-hidden ${
              isUpcoming ? "border-gray-200 opacity-75" : "border-gray-200"
            }`}
          >
            {/* Semester header */}
            <div
              className="flex items-center justify-between px-4 py-2.5"
              style={{
                backgroundColor: isUpcoming ? "#f3f4f6" : "#003F87",
                color: isUpcoming ? "#57606a" : "#ffffff",
              }}
            >
              <div>
                <span className="font-semibold text-sm">Semester {sem}</span>
                <span
                  className="text-xs ml-2"
                  style={{ opacity: 0.8 }}
                >
                  {SESSION_LABELS[sem]}
                </span>
                {isUpcoming && (
                  <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-gray-200 text-gray-500">
                    Belum Bermula
                  </span>
                )}
              </div>
              {semGpa !== null && (
                <div className="text-right">
                  <span className="text-xs" style={{ opacity: 0.8 }}>GPA</span>
                  <span className="ml-2 font-bold text-sm">{semGpa.toFixed(2)}</span>
                </div>
              )}
            </div>

            {/* Courses grid */}
            <div className="p-3 bg-white grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {semCourses.length === 0 ? (
                <p className="text-xs text-gray-400 col-span-full text-center py-2">
                  Tiada kursus
                </p>
              ) : (
                semCourses.map((course) => {
                  const gradeVal = grades[course.code];
                  const { bg, text, label } = gradeStyle(gradeVal);
                  const isEmpty = !gradeVal;

                  return (
                    <div
                      key={course.code}
                      className={`rounded-lg border p-2.5 flex flex-col gap-1 ${
                        isUpcoming ? "bg-gray-50 border-gray-200" : "bg-white border-gray-100"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-mono text-gray-400">
                          {course.code}
                        </span>
                        <span
                          className="text-xs font-semibold px-1.5 py-0.5 rounded"
                          style={{ backgroundColor: "#eff6ff", color: "#1d4ed8" }}
                        >
                          {course.credits} kredit
                        </span>
                      </div>
                      <p className="text-xs text-gray-700 font-medium leading-snug">
                        {course.name}
                      </p>
                      <div className="mt-auto">
                        <span
                          className="inline-block text-xs font-semibold px-2 py-0.5 rounded"
                          style={{
                            backgroundColor: bg,
                            color: text,
                            opacity: isEmpty && isUpcoming ? 0.6 : 1,
                          }}
                        >
                          {label}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
