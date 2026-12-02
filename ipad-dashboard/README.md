# iPAD — Sistem Pemantauan Akademik Pelajar

Dashboard pemantauan akademik dengan ML prediction untuk pelajar Program Diploma Teknologi Maklumat (Aplikasi Perisian) Trek Sistem Aplikasi & Digital (SAD).

**PA:** Hj. Mohd Azlan bin Ab. Aziz  
**Kohort:** Ambilan Sesi I: 2025/2026 (27 pelajar)

---

## Cara Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000

Untuk build pengeluaran:

```bash
npm run build
npm run start
```

---

## Cara Kemaskini Data

1. **Edit gred pelajar sedia ada:** Klik nama pelajar → butang "✏️ Kemaskini Maklumat"
2. **Tambah pelajar baru:** Klik "Tambah Pelajar" di navigation
3. Data disimpan secara automatik dalam `localStorage` pelayar

> **Nota:** Data disimpan dalam `localStorage` — tidak akan hilang selepas reload, tetapi akan hilang jika cache pelayar dibersihkan.

---

## Teknologi

| Teknologi | Versi | Kegunaan |
|-----------|-------|---------|
| Next.js | 15/16 | App Router, SSR/CSR |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | v4 | Styling |
| Recharts | 2.x | Visualisasi carta |
| localStorage | — | Penyimpanan data pelajar |

---

## Model ML — Klasifikasi Risiko

Penilaian risiko berdasarkan 5 faktor (Weighted Scoring Model):

| Faktor | Pemberat |
|--------|----------|
| CGPA Semasa (`hpnm_terkini`) | 35% |
| Trend GPA (Sem1→Sem3 slope) | 25% |
| Kursus Gagal/Tangguh (C1/C2) | 20% |
| Gred SPM Matematik | 10% |
| % Kredit Siap | 10% |

**High Achiever:** Skor ≥ 72  
**On Track:** Skor 50–71  
**At Risk:** Skor < 50

---

## Struktur Projek

```
app/
  page.tsx                    # Dashboard overview
  students/
    page.tsx                  # Senarai pelajar
    new/page.tsx              # Tambah pelajar baru
    [id]/page.tsx             # Profil pelajar individual

src/
  components/
    Header.tsx                # Navigasi utama (hamburger pada mobile)
    Footer.tsx                # Footer dengan masa kemaskini
    KpiCard.tsx               # Kad metrik KPI
    StudentTable.tsx          # Jadual pelajar (sort/filter)
    RiskBadge.tsx             # Label risiko berwarna
    GpaSparkline.tsx          # Mini carta trend GPA
    GpaBarChart.tsx           # Carta bar GPA per semester
    RiskDonutChart.tsx        # Carta donut taburan risiko
    CohortGpaTrendChart.tsx   # Carta trend GPA kohort
    MlInsightPanel.tsx        # Panel penjelasan ML
    SubjectsBySemester.tsx    # Kursus mengikut semester
    SpmProfileCard.tsx        # Kad profil SPM
    EditStudentModal.tsx      # Modal kemaskini gred
  data/
    students.json             # Data seed 27 pelajar
    courses.json              # Katalog 39 kursus
  lib/
    studentStore.ts           # localStorage data layer
    mlClassifier.ts           # Enjin klasifikasi risiko
  types/
    student.ts                # TypeScript interfaces
```

---

## Warna Branding Politeknik

| Token | Hex | Kegunaan |
|-------|-----|---------|
| `poly-green` | `#007A3D` | Header, butang utama |
| `poly-blue` | `#003F87` | Pautan, jadual header |
| `poly-lightblue` | `#0071BC` | Aksen, nilai projected |
