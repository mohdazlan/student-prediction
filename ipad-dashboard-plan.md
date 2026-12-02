# iPAD Student Dashboard — ML Risk Prediction Plan

## Top-Level Overview

Build a **Next.js web application** (TypeScript) that serves as an academic monitoring dashboard for the DIT (Trek SAD) cohort of 27 students under PA: Hj. Mohd Azlan bin Ab. Aziz. The app will:

1. Display a **cohort overview dashboard** with key stats and ML-driven risk classifications.
2. Allow **drill-down into individual student profiles** showing full academic history and predictions.
3. Support **manual data entry** — add/edit students, grades, and GPA directly in the app.
4. Run **client-side ML classification** to label each student as `High Achiever`, `On Track`, or `At Risk` based on GPA trend, pass/fail patterns, and SPM background.

The design follows **Politeknik Malaysia institutional branding** (green/blue palette, formal-modern aesthetic).

**Data source:** Seeded from iPAD.xlsx (27 students, 6 semesters, GPA per semester, SPM profile). No backend required — data persisted in `localStorage` on first load from a seeded JSON file.

---

## Data Model

Each student record holds:
- Identity: `id`, `no_pendaftaran`, `nama`, `sekolah`
- SPM grades: `bm`, `bi`, `cefr`, `matematik`, `sejarah`, `pi_pm`, `matematik_tambahan`, `sains`, `elektif_teknikal`
- Per-semester GPA: `gpa_sem1` through `gpa_sem6` (null if not yet recorded)
- Current CGPA: `hpnm_terkini`
- Per-course grades: object keyed by course code (e.g. `MPU24031: "A+"`)
- Credits earned: `kredit_diperoleh`, completion percentage: `peratus_siap`
- ML output (computed): `risk_label`, `predicted_final_cgpa`

---

## Sub-Tasks

### Sub-Task 1 — Project Scaffold & Data Seed
**Status:** `[ ] pending`

**Intent:** Bootstrap the Next.js project with TypeScript, Tailwind CSS (using Politeknik green/blue palette), and seed all 27 students from iPAD.xlsx as a static JSON file. Set up `localStorage` persistence so data survives page reloads.

**Expected Outcomes:**
- `npx next dev` runs with no errors.
- `/src/data/students.json` contains all 27 students with full data from all 5 sheets.
- A `useStudentStore` hook reads from `localStorage`, seeding from JSON on first load, and exposes `getAll`, `getById`, `update`, `add` methods.
- Tailwind configured with custom Politeknik colors: `poly-green: #007A3D`, `poly-blue: #003F87`, `poly-lightblue: #0071BC`.

**Todo List:**
1. Run `npx create-next-app@latest ipad-dashboard --typescript --tailwind --app` to scaffold project.
2. Configure `tailwind.config.ts` with Politeknik brand color tokens.
3. Create `/src/data/students.json` by transcribing all 27 student records from iPAD.xlsx (all 5 sheets merged per student).
4. Create `/src/lib/studentStore.ts` — `useStudentStore` hook with localStorage read/write and seed-on-first-load logic.
5. Define TypeScript types in `/src/types/student.ts` covering the full data model above.

**Relevant Context:**
- iPAD.xlsx sheets: `Matriks Pencapaian` (pass/fail per course), `Matriks Gred` (letter grades + current CGPA), `Analisis PNM & HPNM` (GPA per semester), `Profil & SPM` (background), `Senarai Kursus` (course catalog: 39 courses, 97 graduation credits).
- 27 students; current semester data exists for Sem 1–3 only; Sem 4–6 columns are empty.
- Grade scale: A+=4.0, A=4.0, A-=3.67, B+=3.33, B=3.0, B-=2.67, C+=2.33, C=2.0, C-=1.67, D+=1.33, D=1.0, F=0.
- Special statuses: `Lulus` = passed (no grade conflict), `C1/C2` = carried subject (attempted, not passed), blank = not yet taken.

---

### Sub-Task 2 — ML Risk Classification Engine
**Status:** `[ ] pending`

**Intent:** Implement the client-side machine learning classification logic that labels each student as `High Achiever`, `On Track`, or `At Risk`. Since we have only 27 students (insufficient for training a neural net), use a **rule-based weighted scoring model** inspired by logistic regression — transparent, deterministic, and explainable to academic staff.

**Expected Outcomes:**
- `/src/lib/mlClassifier.ts` exports a `classifyStudent(student: Student): ClassificationResult` function.
- Returns `{ label: "High Achiever" | "On Track" | "At Risk", score: number, factors: string[] }`.
- Classification updates live whenever student data changes (edit form triggers re-classification).
- Each student's profile page shows an **explainability panel** listing the top contributing factors.

**Classification Logic (Weighted Scoring):**

| Feature | Weight | Signal |
|---|---|---|
| Current CGPA (hpnm_terkini) | 35% | ≥3.50 → High, 2.00–3.49 → Mid, <2.00 → Low |
| GPA Trend (Sem1→Sem3 slope) | 25% | Positive slope → good, negative → risk |
| Failed/Carried subjects count | 20% | 0 → good, 1 → warning, ≥2 → risk |
| SPM Maths grade | 10% | A/A- → good, B/B+ → mid, C and below → risk |
| Credit completion % | 10% | ≥50% → good, 40–49% → mid, <40% → risk |

Final score 0–100: ≥70 = High Achiever, 45–69 = On Track, <45 = At Risk.

**Todo List:**
1. Create `/src/lib/mlClassifier.ts` with the weighted scoring function.
2. Implement GPA slope calculation using simple linear regression (least squares) over available semester GPA values.
3. Count carried subjects (`C1`, `C2` values) and blank slots from `Matriks Pencapaian`.
4. Map SPM grade strings to numeric scores.
5. Combine weights into final score, produce label + factor array.
6. Write unit tests in `/src/lib/__tests__/mlClassifier.test.ts` for edge cases (all blanks, all A+, mixed).

**Relevant Context:**
- Current data: 23 students are `Anugerah Ketua Jabatan` (CGPA ≥ 3.50), 4 are `Kedudukan Baik` (CGPA 2.00–3.49), 0 at risk. Classifier must correctly reproduce this split and add nuance via trend.
- Carried subjects seen: student 3 (C1 in DFK20013), student 11 (C1 in DBM30263), student 23 (C2 in DFK20013), student 26 (C1 in DBM30263).
- Student 26 (Abg Mohd Hafizi) has the lowest CGPA at 3.35 and declining trend — expected `On Track` or borderline.

---

### Sub-Task 3 — Overview Dashboard Page
**Status:** `[ ] pending`

**Intent:** Build the main `/` page — the cohort-level overview that a lecturer sees at a glance. Shows aggregate stats, risk distribution, and a sortable/filterable student list with risk badges.

**Expected Outcomes:**
- `/app/page.tsx` renders the overview page.
- **Top KPI cards row:** Total Students, Average CGPA, Cohort Completion %, High Achievers count, At Risk count.
- **Risk Distribution chart** (donut/pie): 3 segments colored green (High Achiever), amber (On Track), red (At Risk).
- **GPA Trend chart** (line chart): Cohort average GPA across Sem 1, 2, 3 — with projected Sem 4–6 as dashed line using trend extrapolation.
- **Student table:** Name, Reg No, Current CGPA, Completion %, Risk Badge, GPA Trend sparkline. Sortable by CGPA, filterable by risk label.
- Each row links to `/students/[id]`.

**Todo List:**
1. Create the KPI summary card component at `/src/components/KpiCard.tsx`.
2. Integrate `recharts` (or `chart.js`) for donut and line charts — create `/src/components/RiskDonutChart.tsx` and `/src/components/CohortGpaTrendChart.tsx`.
3. Build the student data table with sort/filter at `/src/components/StudentTable.tsx`.
4. Create a `RiskBadge` component with color-coded labels.
5. Create a mini sparkline component for the GPA trend column.
6. Wire everything into `/app/page.tsx`, pulling data from `useStudentStore` and running `classifyStudent` on each.

**Relevant Context:**
- Current cohort stats: 27 students, avg CGPA 3.643, 52.3% average completion, 23 High Achievers.
- Politeknik header should show the program name: "Diploma Teknologi Maklumat (Aplikasi Perisian)" and "Trek: Sistem Aplikasi & Digital (SAD)".
- Navigation: Politeknik logo area top-left, nav links: Dashboard, Students, Add Student.

---

### Sub-Task 4 — Individual Student Profile Page
**Status:** `[ ] pending`

**Intent:** Build the `/students/[id]` page showing a full deep-dive for a single student — academic history, risk classification with explanation, subject-by-subject breakdown, and GPA trend chart.

**Expected Outcomes:**
- `/app/students/[id]/page.tsx` renders the individual profile.
- **Header:** Student name, registration number, school, risk badge (prominent).
- **GPA Timeline chart:** Bar chart showing GPA per completed semester, with projected semesters as faded/dashed bars.
- **ML Insight panel:** Risk label, score (0–100), and bullet list of contributing factors (e.g. "CGPA 3.83 — contributes positively", "Declining GPA trend Sem1→Sem3 — flag").
- **Subjects grid:** Grouped by semester — each course shown as a card with course code, name, grade (color-coded A=green, B=blue, C=amber, F=red), and credit hours.
- **SPM Profile card:** Table showing all SPM subjects and grades.
- **Edit button** → opens the edit modal (Sub-Task 5).

**Todo List:**
1. Create `/app/students/[id]/page.tsx` with dynamic routing.
2. Build `GpaBarChart` component with projected semesters shown differently.
3. Build `MlInsightPanel` component that renders the `ClassificationResult` factors.
4. Build `SubjectsBySemester` component: groups courses from `Senarai Kursus` catalog, displays grade for each with color coding.
5. Build `SpmProfileCard` component.
6. Add back-navigation to cohort overview.

**Relevant Context:**
- Sem 4–6 GPA values (`gpa_sem4`, `gpa_sem5`, `gpa_sem6`) will be null/undefined for all 27 students currently — show projected value from ML trend extrapolation with visual distinction.
- Course catalog is in `/src/data/students.json` or a separate `/src/data/courses.json` — 39 courses across 6 semesters.

---

### Sub-Task 5 — Edit Student & Grade Entry Forms
**Status:** `[ ] pending`

**Intent:** Allow manual data entry — the PA (Hj. Mohd Azlan) can update grades semester by semester as results come in, and add new students if the cohort grows.

**Expected Outcomes:**
- **Edit Student modal** (`/src/components/EditStudentModal.tsx`): Tabs for (1) Profile & SPM, (2) Semester 1 Grades, (3) Semester 2 Grades, … (6) Semester 6 Grades. Each tab shows a dropdown grade selector per course. Save updates `localStorage` and re-runs ML classification.
- **Add Student page** (`/app/students/new/page.tsx`): Full form to create a new student record from scratch.
- Changes persist immediately to `localStorage`.

**Todo List:**
1. Create `EditStudentModal` with tabbed semester navigation.
2. Each semester tab lists courses from the catalog with a grade dropdown (A+, A, A-, B+, B, B-, C+, C, C-, D+, D, F, blank, Lulus, C1, C2).
3. Add computed fields: auto-calculate GPA from grades when grades are entered.
4. Create Add Student page with validation (required fields: nama, no_pendaftaran).
5. Hook form saves into `useStudentStore.update()` and trigger `classifyStudent` refresh.

**Relevant Context:**
- GPA auto-calculation: sum (grade_point × credit_hours) / total_credit_hours for the semester.
- Grade point scale: A+ and A = 4.0, A- = 3.67, B+ = 3.33, B = 3.0, B- = 2.67, C+ = 2.33, C = 2.0, C- = 1.67, D+ = 1.33, D = 1.0, F = 0.
- CGPA is weighted average across all completed semesters.

---

### Sub-Task 6 — Polish, Responsiveness & Deployment Config
**Status:** `[ ] pending`

**Intent:** Finalize the UI with Politeknik branding, ensure the app is mobile-responsive for tablet use (iPad-first, given the product name iPAD), and set up for `next build` static export.

**Expected Outcomes:**
- App renders correctly on tablet (768px) and desktop (1280px+).
- Politeknik header with logo placeholder, program title, and PA name.
- `next build` produces no errors.
- `README.md` documents: how to run locally, how to add students, how to update grades.

**Todo List:**
1. Add a `Header` component with Politeknik branding (color `poly-green` top bar, program name, PA name).
2. Audit all pages for mobile/tablet responsiveness — tables become cards on small screens.
3. Add a `Footer` component with version and last-updated timestamp from localStorage.
4. Configure `next.config.ts` for static export (`output: "export"`) so it can be deployed as a static site.
5. Write `README.md`.

---

## Implementation Order

```
Sub-Task 1 → Sub-Task 2 → Sub-Task 3 → Sub-Task 4 → Sub-Task 5 → Sub-Task 6
```

Each sub-task builds on the previous. Sub-Tasks 3 and 4 can share components but should be developed in order.

## Key Files Reference

| File | Purpose |
|---|---|
| `/src/data/students.json` | Seeded data for all 27 students |
| `/src/data/courses.json` | Course catalog (39 courses, 6 semesters) |
| `/src/types/student.ts` | TypeScript interfaces |
| `/src/lib/studentStore.ts` | localStorage data layer |
| `/src/lib/mlClassifier.ts` | Risk classification engine |
| `/src/components/KpiCard.tsx` | Summary metric card |
| `/src/components/StudentTable.tsx` | Sortable/filterable student list |
| `/src/components/RiskBadge.tsx` | Color-coded risk label |
| `/src/components/EditStudentModal.tsx` | Grade entry form |
| `/app/page.tsx` | Overview dashboard |
| `/app/students/[id]/page.tsx` | Individual student profile |
| `/app/students/new/page.tsx` | Add new student |
