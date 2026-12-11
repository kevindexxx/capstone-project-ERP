# Dokumentasi Fase 3 — Dashboard Visualisasi Penjualan & Panduan Penggunaan

> **Proyek**: Sevenluck ERP Frontend  
> **Tim**: A26-CS180 — Capstone Project Asah 2026 (Dicoding & GoTo)  
> **Mitra**: Sevenluck Apparel  
> **Ruang lingkup dokumen**: Implementasi frontend Fase 3 pada `sevenluck-frontend/` untuk FR-05 Dashboard Visualisasi Penjualan & Integrasi Data Science serta FR-07 Panduan Penggunaan & Audit UX.  
> **Tanggal dokumentasi**: 3 Desember 2026

---

## Daftar Isi

1. [Ringkasan Cakupan Fase 3](#1-ringkasan-cakupan-fase-3)
2. [Peta Integrasi API Analytics Aktual](#2-peta-integrasi-api-analytics-aktual)
3. [Prinsip Kejujuran Metrik Keuangan & Data Quality Indicator](#3-prinsip-kejujuran-metrik-keuangan--data-quality-indicator)
4. [Struktur Panduan Penggunaan & Hasil Audit 4 State UX](#4-struktur-panduan-penggunaan--hasil-audit-4-state-ux)
5. [Matriks Pengujian QA](#5-matriks-pengujian-qa)
6. [Batasan, Asumsi, dan Risiko Tersisa](#6-batasan-asumsi-dan-risiko-tersisa)
7. [Referensi File Aktual](#7-referensi-file-aktual)

---

## 1. Ringkasan Cakupan Fase 3

### 1.1 Matriks Cakupan

| Kode | Kebutuhan PRD | Status Implementasi | Bukti Implementasi Utama |
|---|---|---|---|
| **FR-05** | Dashboard visualisasi penjualan: KPI utama, tren penjualan, distribusi status pesanan, filter periode/sumber data, integrasi dataset historis Data Science, serta indikator kualitas data | **Selesai (frontend)** | `src/pages/Dashboard/DashboardPage.jsx`, `src/pages/Analytics/AnalyticsPage.jsx`, `src/components/analytics/KpiCardGrid.jsx`, `src/components/analytics/SalesTrendChart.jsx`, `src/components/analytics/OrderDistributionChart.jsx`, `src/components/analytics/DataQualityBanner.jsx`, `src/services/analytics.service.js`, `src/hooks/useAnalytics.js`, `src/constants/analyticsOptions.js` |
| **FR-07** | Panduan penggunaan aplikasi yang dapat dicari, terstruktur per alur kerja, dilengkapi aturan penting, FAQ, tautan langsung ke halaman terkait, serta audit UX pada empat state wajib | **Selesai (frontend)** | `src/pages/Guide/GuidePage.jsx`, `src/components/layout/Sidebar.jsx`, `src/routes/AppRoutes.jsx`, serta penyempurnaan state pada `EmptyState`/`ErrorState` di modul order, payment, dan tabel |

### 1.2 Peta Route Aktual

| Route | Komponen Halaman | Fungsi Fase 3 |
|---|---|---|
| `/dashboard` | `src/pages/Dashboard/DashboardPage.jsx` | Ringkasan operasional: 4 KPI, tren penjualan dua seri, distribusi status, pesanan mendesak, dan banner kualitas data. |
| `/analytics` | `src/pages/Analytics/AnalyticsPage.jsx` | Analisis penjualan lengkap: filter sumber data, preset periode/custom range, KPI, tren, distribusi status, perbandingan sumber, dan contoh data historis yang dikecualikan. |
| `/guide` | `src/pages/Guide/GuidePage.jsx` | Panduan penggunaan 6 bab + FAQ, pencarian, daftar isi aktif, dan kartu bantuan admin. |

Navigasi resmi ditetapkan di `src/components/layout/Sidebar.jsx`:

- Grup **ANALYTICS** → `Sales Analytics` (`/analytics`).
- Grup **OTHER** → `Panduan` (`/guide`).

### 1.3 Di Luar Cakupan Fase 3

- Perubahan backend, skema database, validator Joi, atau pipeline Data Science.
- Pembuatan dataset historis DS baru; frontend hanya mengonsumsi endpoint analytics yang tersedia.
- Uji E2E live terhadap backend yang sedang berjalan dan verifikasi visual manual lintas browser/perangkat nyata.
- Fitur ekspor laporan (Excel/CSV/PDF) dan analitik prediktif yang tidak termasuk kontrak PRD Fase 3.

---

## 2. Peta Integrasi API Analytics Aktual

### 2.1 Konfigurasi Dasar

| Item | Nilai Aktual |
|---|---|
| HTTP client | `src/services/api.js` (Axios instance) |
| Base URL | `VITE_API_BASE_URL`, fallback `/api/v1` (Vite dev proxy meneruskan `/api` ke `http://localhost:5055`) |
| Auth header | Bearer token dari `localStorage` key `sevenluck_token` (`TOKEN_KEY` di `src/services/api.js`) melalui request interceptor |
| Envelope sukses umum | `{ status, message, data, meta }` |
| Pembersih query | `sanitizeAnalyticsParams(params)` di `src/services/analytics.service.js` — menghapus `undefined`, `null`, dan string kosong sebelum request dikirim |
| Server state | TanStack Query v5 dengan `staleTime` 60 detik (`STALE_TIME` di `src/hooks/useAnalytics.js`) |

### 2.2 Endpoint, Service, Hook, dan Strategi Fallback

| Endpoint | Method | Service Function | TanStack Query Hook | Strategi Fallback Bila Dataset Historis DS Belum Tersedia |
|---|---|---|---|---|
| `/analytics/summary` | `GET` | `getAnalyticsSummary(params)` di `src/services/analytics.service.js` | `useAnalyticsSummary(params)` di `src/hooks/useAnalytics.js` | Normalizer `normalizeSummary` selalu mengembalikan objek valid dengan `kpi` bernilai `0`, `source` default `{ historical: true, operational: true }`, dan array tren/status kosong. UI menampilkan KPI operasional tetap normal; `historical_sales_trend` kosong tidak membuat halaman error. |
| `/analytics/sales-trend` | `GET` | `getSalesTrend(params)` di `src/services/analytics.service.js` | `useSalesTrend(params)` di `src/hooks/useAnalytics.js` | `normalizeSalesTrend` mengembalikan dua array kosong. `SalesTrendChart` menampilkan `EmptyState` dengan salinan berbeda per sumber (`combined`, `operational`, `historical`). Pada sumber `combined`, seri operasional tetap dirender walau seri historis kosong. |
| `/analytics/order-status` | `GET` | `getOrderStatusDistribution(params)` di `src/services/analytics.service.js` | `useOrderStatus(params)` di `src/hooks/useAnalytics.js` | `normalizeStatusList` mengisi default `Baru`, `Diproses`, `Selesai` dengan `count: 0` bila respons kosong, sehingga donut menampilkan `EmptyState` yang informatif, bukan error. Distribusi status selalu berasal dari data operasional ERP, bukan dataset historis. |
| `/analytics/data-quality` | `GET` | `getDataQuality(params)` di `src/services/analytics.service.js` | `useDataQuality(params)` di `src/hooks/useAnalytics.js` | `normalizeDataQuality` mengembalikan `total_records: 0`, `verified_records_count: 0`, `unverified_records_count: 0`, `excluded_records: []`. `DataQualityBanner` menampilkan state “Belum ada data historis pada periode ini” tanpa melempar error ke pohon komponen. |

### 2.3 Kontrak Parameter Query

`buildAnalyticsParams` di `src/constants/analyticsOptions.js` membentuk query berikut:

| Parameter | Nilai yang Dikirim | Sumber Nilai |
|---|---|---|
| `start_date` | `YYYY-MM-DD` atau dihilangkan | Preset periode (`getPeriodDateRange`) atau input custom range. |
| `end_date` | `YYYY-MM-DD` atau dihilangkan | Preset periode (`getPeriodDateRange`) atau input custom range. |
| `source` | `combined` \| `operational` \| `historical` | `DATA_SOURCES`; default `combined` (`DEFAULT_DATA_SOURCE`). |
| `period` | `day` \| `week` \| `month` | Granularitas bucket tren (`getPeriodGranularity`); **bukan** preset rentang tanggal. |

Preset periode (`PERIOD_PRESETS`):

| Preset | Label UI | Granularitas `period` | Rentang Tanggal |
|---|---|---|---|
| `day` | Hari Ini | `day` | Hari ini |
| `week` | Minggu Ini | `day` | Senin–Minggu berjalan (minggu dimulai Senin, waktu lokal) |
| `month` | Bulan Ini | `day` | Tanggal 1 s.d. akhir bulan berjalan |
| `all_time` | Semua Waktu | `month` | Tanpa `start_date`/`end_date` (dipakai di luar filter UI Analytics) |
| `custom` | Custom Range | `day` | Diisi pengguna; default 30 hari terakhir |

Catatan implementasi:

- Halaman `/analytics` hanya menampilkan preset `day`, `week`, `month`, dan `custom` (`SELECTABLE_PRESETS`).
- `CUSTOM_RANGE_DAYS = 30`; tombol **30 Hari Terakhir** mengisi rentang lewat `getLastDaysRange()`.
- Tanggal terbalik otomatis dikoreksi: `start_date` yang melebihi `end_date` disamakan, begitu pula sebaliknya, dan `useEffect` menjaga URL yang dibuat manual.
- Semua filter disimpan di URL (`source`, `preset`, `start_date`, `end_date`) melalui `useSearchParams`, sehingga tampilan dapat dibagikan dan dimuat ulang.
- Tombol **Reset filter** mengembalikan `source=combined`, `preset=month`, dan menghapus rentang tanggal.

### 2.4 Normalisasi Data dan Query Key

| Hook | Fungsi Normalisasi | Bentuk Data yang Dikonsumsi UI |
|---|---|---|
| `useAnalyticsSummary` | `normalizeSummary` | `{ source, kpi, historical_sales_trend, operational_sales_trend, status_breakdown, data_quality }` |
| `useSalesTrend` | `normalizeSalesTrend` | `{ source, period, historical_sales_trend, operational_sales_trend }`; setiap titik `{ period, order_count, verified_revenue }` |
| `useOrderStatus` | `normalizeOrderStatus` | `{ source, data: [{ status, count }] }` |
| `useDataQuality` | `normalizeDataQuality` | `{ total_records, verified_records_count, unverified_records_count, excluded_records, note }` |

`analyticsKeys` di `src/hooks/useAnalytics.js`:

```js
analyticsKeys = {
  all: ["analytics"],
  summary: (params) => [...all, "summary", sanitizeAnalyticsParams(params)],
  salesTrend: (params) => [...all, "sales-trend", sanitizeAnalyticsParams(params)],
  orderStatus: (params) => [...all, "order-status", sanitizeAnalyticsParams(params)],
  dataQuality: (params) => [...all, "data-quality", sanitizeAnalyticsParams(params)],
}
```

Setiap hook memakai `placeholderData` berupa objek kosong ternormalisasi (`EMPTY_SUMMARY`, `EMPTY_SALES_TREND`, `EMPTY_ORDER_STATUS`, `EMPTY_DATA_QUALITY`), sehingga komponen tidak pernah menerima `undefined` dan dapat membedakan state loading (`isPending`/`isPlaceholderData`) dari state sukses kosong.

### 2.5 Alur Fallback Historis di Halaman Analytics

1. `historicalIncluded = source !== "operational"` dan `operationalIncluded = source !== "historical"`.
2. `hasHistoricalData` bernilai benar bila ada titik historis dengan `verified_revenue > 0` atau `order_count > 0`.
3. `showHistoricalFallback = historicalIncluded && !trendLoading && !trendQuery.isError && !hasHistoricalData`.
4. Saat kondisi tersebut benar, halaman menampilkan banner:
   - sumber `historical` → banner amber “Dataset historis DS belum tersedia pada periode ini”;
   - sumber `combined` → banner sky “Data operasional ERP tetap ditampilkan secara normal”.
5. `DataQualityBanner` tetap dirender terpisah dan menangani kondisi error, loading, filter operasional, data belum terverifikasi, dataset kosong, dan data terverifikasi.

Dengan demikian, tidak ada request yang gagal total hanya karena dataset DS kosong; data operasional ERP tetap dapat dipakai.

---

## 3. Prinsip Kejujuran Metrik Keuangan & Data Quality Indicator

### 3.1 Pemisahan `Total Order Value` dan `Payment Received`

Empat kartu KPI di `src/components/analytics/KpiCardGrid.jsx` sengaja tidak menggabungkan nilai pesanan dengan uang masuk:

| KPI | Sumber Nilai | Arti Bisnis | Hint UI Aktual |
|---|---|---|---|
| **Total Orders** | `kpi.total_orders` | Jumlah pesanan yang tercatat pada periode | “Pesanan tercatat pada periode ini” |
| **Total Order Value** | `kpi.total_order_value` | Nilai **bruto** seluruh pesanan | “Total nilai bruto pesanan” |
| **Payment Received** | `kpi.payment_received` | Uang yang benar-benar diterima, **hanya transaksi Confirmed** | “Hanya transaksi Confirmed” |
| **Outstanding Payment** | `kpi.outstanding_payment` | Sisa tagihan pelanggan yang belum terbayar | “Sisa tagihan yang belum terbayar” |

Aturan yang dipegang:

- `Total Order Value` **bukan** uang tunai yang sudah masuk.
- `Payment Received` **tidak** menghitung transaksi `Pending` maupun `Rejected`.
- `Outstanding Payment` adalah kewajiban pelanggan, bukan pendapatan.
- Selisih antara nilai pesanan dan pembayaran diterima dapat berasal dari DP yang belum lunas, transaksi Pending, atau sisa tagihan.
- Semua angka finansial memakai `formatRupiah` dan kelas `font-mono-num` (`src/index.css`) yang menerapkan JetBrains Mono, `tabular-nums`, serta `font-feature-settings: "tnum" 1, "zero" 1` agar digit tidak bergeser.

### 3.2 Pemisahan Seri Operasional dan Historis

`SalesTrendChart` dan `DashboardPage` merender dua seri terpisah:

- **Operasional ERP** — data transaksi internal (`operational_sales_trend`), warna indigo.
- **Historis Tervalidasi** — data DS yang lolos verifikasi (`historical_sales_trend`), warna emerald.

Keduanya **tidak pernah dijumlahkan** menjadi satu angka. Pada sumber `combined`, dua garis/batang ditampilkan berdampingan; pada sumber `operational` hanya seri operasional; pada sumber `historical` hanya seri historis. Tooltip menampilkan nominal dan jumlah pesanan per seri.

### 3.3 Mekanisme Data Quality Indicator

`src/components/analytics/DataQualityBanner.jsx` membaca `useDataQuality(params)` dan selalu menampilkan salah satu state berikut tanpa melempar error:

| Kondisi | Tampilan | Pesan / Aksi |
|---|---|---|
| Request gagal (`isError`) | Kartu netral dengan ikon info | “Informasi kualitas data historis belum dapat dimuat.” + tombol **Coba Lagi** (`refetch`). Data operasional tetap ditampilkan. |
| Loading (`isPending`/`isPlaceholderData`) | Skeleton dua baris | `aria-busy="true"`, label “Memuat kualitas data historis”. |
| Filter `source === "operational"` | Kartu netral | “Filter operasional aktif. Indikator kualitas data historis DS tidak disertakan pada tampilan ini.” |
| `unverified_records_count > 0` | Banner amber dengan ikon peringatan | Menyebut jumlah transaksi historis yang belum terverifikasi dan dikecualikan dari omzet. Menjelaskan nominal kosong/tidak wajar/belum dikonfirmasi tidak masuk omzet tervalidasi. |
| `total_records === 0` | Kartu netral | “Belum ada data historis pada periode ini.” Ringkasan operasional tetap ditampilkan. |
| Data historis ada dan seluruhnya terverifikasi | Pill emerald | “Kualitas data historis terverifikasi · N data tervalidasi”. |

Di `/analytics`, kartu **Ringkasan Perbandingan Sumber Data** melengkapi indikator dengan:

- **Operasional ERP**: total pesanan, total nilai pesanan, payment received.
- **Historis Data Science**: total record historis, omzet tervalidasi (`kpi.validated_historical_revenue`), data terverifikasi, dan data belum terverifikasi.
- Catatan eksplisit bahwa nilai operasional dan historis ditampilkan terpisah agar tidak terjadi perhitungan ganda.
- Hingga 3 contoh data historis yang dikecualikan (`excluded_records`) beserta referensi sumber, tanggal transaksi, dan `anomaly_note`.

---

## 4. Struktur Panduan Penggunaan & Hasil Audit 4 State UX

### 4.1 Struktur Halaman `/guide`

`src/pages/Guide/GuidePage.jsx` disusun sebagai berikut:

1. **PageHeader** — judul “Panduan Penggunaan Sistem”, deskripsi singkat, dan badge `6 bab · 10 FAQ`.
2. **Panel pencarian** — input pencarian, penghitung hasil (`N bab · N FAQ cocok`), tombol hapus pencarian, dan kata kunci cepat: `DP`, `Invoice`, `PDF`, `Tolak`, `Status`.
3. **Sidebar Daftar Isi** (kolom kiri pada `lg`) — 6 bab + FAQ, indikator aktif, dan tautan bantuan admin.
4. **Konten utama** (kolom kanan pada `lg`) — kartu bab berurutan dan kartu FAQ accordion.
5. **Kartu bantuan** — tombol **Hubungi Admin Internal** via WhatsApp (`getWhatsAppNumber(BUSINESS_INFO.contact)`) atau teks kontak bila nomor tidak tersedia.

### 4.2 Enam Bab Panduan

| No. | Judul Bab | Fokus |
|---|---|---|
| 01 | Login & Keamanan Sesi Internal | Login, password, logout, keamanan akun staf. |
| 02 | Pencatatan & Edit Pesanan Multi-Item | Data pelanggan, item produk, rincian ukuran, simpan/edit. |
| 03 | Pembaruan Status Pengerjaan & Aturan DP Minimal 50% | Alur Baru → Diproses → Selesai dan syarat DP. |
| 04 | Pencatatan & Verifikasi Pembayaran (Pending, Confirmed, Rejected) | DP/pelunasan, verifikasi, arti status. |
| 05 | Pembuatan Pratinjau & Cetak PDF Invoice | Pratinjau, cetak/simpan PDF, konsistensi nomor invoice. |
| 06 | Membaca Dashboard Penjualan & Indikator Kualitas Data | KPI, sumber data, tren, dan banner kualitas data. |

Setiap bab berisi:

- ringkasan,
- langkah bernomor,
- kotak **Aturan Penting**,
- tautan langsung ke halaman terkait (`/dashboard`, `/orders`, `/payments`, `/invoices`, `/analytics`).

### 4.3 FAQ dan Perilaku Pencarian

- Terdapat **10 FAQ** (`FAQS`) mencakup DP 50%, PDF invoice, perbedaan `Total Order Value` vs `Payment Received`, arti Pending/Confirmed/Rejected, transaksi Pending, data historis kosong, edit pesanan, multi-item, invoice tidak ditemukan, dan kegagalan login.
- Pencarian memecah query per token dan mencocokkan **semua token** (`matchesQuery`) pada judul, ringkasan, langkah, aturan, pertanyaan, jawaban, dan kata kunci.
- Daftar isi ikut terfilter; FAQ otomatis terbuka saat pencarian aktif.
- Bila tidak ada hasil, `EmptyState` “Panduan tidak ditemukan” tampil dengan tombol **Hapus pencarian**.
- Navigasi daftar isi memakai `IntersectionObserver` pada elemen `<main>` dengan `rootMargin: "-12% 0px -70% 0px"`, `scrollIntoView({ behavior: "smooth" })`, serta `aria-current="location"` untuk item aktif.
- FAQ memakai `aria-expanded`, `aria-controls`, dan `role="region"` pada panel jawaban.

### 4.4 Hasil Audit 4 State Wajib UX

Audit dilakukan pada permukaan yang memuat data server. Empat state wajib: **loading**, **empty**, **error**, dan **success**.

| Permukaan | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Dashboard — KPI | `KpiCardGrid` skeleton 4 kartu | Nilai `0` dari placeholder (bukan error) | `ErrorState` “Gagal memuat ringkasan” + **Coba Lagi** | 4 kartu KPI terisi |
| Dashboard — Tren Penjualan | `ChartSkeleton` (area chart) | `EmptyState` “Belum ada data tren” | `ErrorState` “Gagal memuat tren” + retry | Area chart dua seri |
| Dashboard — Distribusi Status | `StatusListSkeleton` | `EmptyState` “Belum ada pesanan” | `ErrorState` “Gagal memuat status” + retry | Bar progres per status |
| Dashboard — Perlu Tindakan | `UrgentListSkeleton` | `EmptyState` “Tidak ada pesanan mendesak” | `ErrorState` “Gagal memuat tindakan” + retry | Daftar pesanan deadline ≤ 2 hari |
| Analytics — KPI | `KpiCardGrid` skeleton | Nilai `0` | `ErrorState` “Gagal memuat ringkasan analitik” + retry | 4 kartu KPI |
| Analytics — Tren | `ChartSkeleton` | `EmptyState` sesuai sumber | `ErrorState` + retry | Line/bar chart + toggle |
| Analytics — Distribusi | `DistributionSkeleton` | `EmptyState` sesuai sumber | `ErrorState` + retry | Donut + legend |
| Analytics — Kualitas Data | Skeleton banner | “Belum ada data historis pada periode ini.” | Banner info + **Coba Lagi** | Pill emerald atau banner amber unverified |
| Guide — Pencarian | Tidak ada fetch (konten statis) | `EmptyState` “Panduan tidak ditemukan” + hapus pencarian | Tidak berlaku | 6 bab + FAQ terfilter |
| Order Detail — Item | Skeleton halaman | `EmptyState` “Rincian item belum tersedia” + **Edit Pesanan** | `ErrorState` halaman + retry | Daftar item + total |
| Order — Ringkasan/Riwayat Pembayaran | `SummarySkeleton` / `HistorySkeleton` | `EmptyState` “Belum ada transaksi pembayaran” + **Catat Pembayaran** (disabled saat lunas) | `ErrorNotice` + retry | Ringkasan DP, progres, tabel riwayat |
| Order — Timeline Status | `TimelineSkeleton` | `EmptyState` “Belum ada riwayat perubahan status” + **Muat Ulang** | `ErrorState` + retry | Timeline audit |
| Payments — Detail Transaksi | `DetailSkeleton` | `EmptyState` “Detail transaksi tidak tersedia” + **Muat Ulang** | State error modal + retry | Detail lengkap |
| Payments — Pilih Pesanan | `PickerSkeleton` | `EmptyState` “Tidak ada pesanan yang bisa dibayar” + **Hapus Pencarian**/**Muat Ulang** | `ErrorState` + retry | Daftar pesanan dapat dibayar |
| Form Pembayaran — Ringkasan | `SummarySkeleton` | Ringkasan belum tersedia | `Alert` “Ringkasan pembayaran gagal dimuat” + retry | Total, terkonfirmasi, sisa tagihan |

### 4.5 Perbaikan Ringan Hasil Audit

| Area | File | Perbaikan |
|---|---|---|
| Item pesanan kosong | `src/pages/Orders/OrderDetailPage.jsx` | `EmptyState` + tombol **Edit Pesanan** menggantikan ruang kosong tanpa aksi. |
| Riwayat pembayaran kosong | `src/components/orders/OrderPaymentsSection.jsx` | `EmptyState` + **Catat Pembayaran**; tombol disabled saat pesanan lunas. |
| Riwayat status kosong | `src/components/orders/OrderStatusTimeline.jsx` | `EmptyState` + **Muat Ulang**. |
| Pencarian pesanan kosong | `src/components/payments/OrderPickerModal.jsx` | `EmptyState` + **Hapus Pencarian** / **Muat Ulang**. |
| Detail pembayaran kosong | `src/components/payments/PaymentDetailModal.jsx` | `EmptyState` + **Muat Ulang**. |
| Ringkasan pembayaran gagal dimuat | `src/components/forms/RecordPaymentModal.jsx` | Skeleton ringkasan + `Alert` retry agar form tidak menampilkan angka menyesatkan. |
| Tabel orders di layar sempit | `src/components/tables/OrdersTable.jsx` | Wrapper `overflow-x-auto` + `min-w-[860px]` mencegah kolom terhimpit. |
| Kode pesanan mendesak | `src/pages/Dashboard/DashboardPage.jsx` | Memakai `font-mono-num` agar kode mudah dipindai. |
| Kegagalan login | `src/pages/Login/LoginPage.jsx` | Menambahkan `toast.error` selain pesan inline. |
| Transisi status | `src/components/orders/OrderStatusCard.jsx` | Dialog konfirmasi sebelum perubahan status. |
| Verifikasi pembayaran | `src/pages/Payments/PaymentsPage.jsx`, `src/components/orders/OrderPaymentsSection.jsx` | `ConfirmModal` sebelum Confirm/Reject. |
| Umpan balik mutasi | `src/hooks/useOrders.js`, `src/hooks/usePayments.js` | Toast sukses/gagal terpusat + invalidasi cache terkait. |

### 4.6 Catatan Responsif

- Guide memakai `grid-cols-1` lalu `lg:grid-cols-12`; sidebar `lg:col-span-4`, konten `lg:col-span-8`, sehingga daftar isi dan kartu bab bertumpuk rapi di mobile.
- Kartu bab dan FAQ memakai padding `px-4`/`sm:px-5` serta tombol lebar penuh di layar kecil.
- Dashboard dan Analytics memakai grid `grid-cols-1` → `lg:grid-cols-12` dengan chart `lg:col-span-7` dan `lg:col-span-5`.
- Verifikasi visual manual pada 360/375/768/1280 px belum dapat dijalankan dalam lingkungan ini karena backend/browser live tidak tersedia; audit dilakukan pada level kode dan kelas responsif.

---

## 5. Matriks Pengujian QA

### 5.1 Legenda Status

| Status | Arti |
|---|---|
| **Lulus (statis)** | Perilaku terverifikasi melalui inspeksi kode, build produksi, dan konsistensi kontrak data. |
| **Sebagian** | Implementasi tersedia, tetapi sebagian hasil bergantung pada data/endpoint live. |
| **Menunggu E2E** | Skenario memerlukan backend aktif dan/atau browser untuk verifikasi akhir. |

### 5.2 Skenario Dashboard & Analytics (PRD Bagian 9.7)

| ID | Skenario Uji | Ekspektasi | Status Implementasi | Hasil Uji |
|---|---|---|---|---|
| **TC-DASH-01** | Membuka `/dashboard` dan memuat KPI utama | Empat kartu tampil: Total Orders, Total Order Value, Payment Received, Outstanding Payment; nilai mengikuti periode default “Bulan Ini”. | Selesai | **Lulus (statis)** — `KpiCardGrid` merender 4 KPI; `DASHBOARD_PERIOD_OPTIONS` default `month`. Angka aktual menunggu E2E. |
| **TC-DASH-02** | Mengubah filter periode dashboard (Hari Ini/Minggu Ini/Bulan Ini) | KPI, tren, dan distribusi status ikut berubah sesuai `start_date`/`end_date`/`period`. | Selesai | **Lulus (statis)** — `buildAnalyticsParams` dipakai ulang oleh ketiga query. Perubahan data aktual menunggu E2E. |
| **TC-DASH-03** | Memeriksa grafik tren penjualan | Dua seri terpisah: Operasional ERP (indigo) dan Historis Tervalidasi (emerald); tidak dijumlahkan. | Selesai | **Lulus (statis)** — `buildTrendSeries` memisahkan `operational` dan `historical`; tooltip menampilkan masing-masing. |
| **TC-DASH-04** | Memeriksa distribusi status pesanan | Status Baru/Diproses/Selesai tampil dengan jumlah dan persentase; total pesanan sesuai respons. | Selesai | **Lulus (statis)** — `useOrderStatus` menormalisasi dan mengurutkan `WORK_STATUSES`; `DashboardPage` menghitung persentase. |
| **TC-DASH-05** | Memeriksa panel “Perlu Tindakan Segera” | Hanya pesanan dengan deadline ≤ 2 hari/terlambat yang tampil (maks. 4), dan tautan menuju detail pesanan. | Selesai | **Lulus (statis)** — `urgentParams` memakai `deadline_end` H+2, `sort=deadline_asc`, `limit=50`; data difilter `getDeadlineWarning`. |
| **TC-DASH-06** | Menguji state loading, empty, dan error pada dashboard | Skeleton saat memuat; empty state informatif; error state dengan tombol retry; tidak ada layar kosong tanpa penjelasan. | Selesai | **Lulus (statis)** — skeleton lokal + `EmptyState`/`ErrorState` pada KPI, tren, status, dan urgent. |
| **TC-DASH-07** | Menguji Data Quality Indicator pada berbagai kondisi dataset historis | Banner membedakan: gagal muat, loading, filter operasional, ada data unverified, dataset kosong, dan seluruh data terverifikasi. | Selesai | **Lulus (statis)** — enam cabang state di `DataQualityBanner`; E2E dengan dataset nyata menunggu backend. |

### 5.3 Skenario Panduan Penggunaan (PRD Bagian 9.7)

| ID | Skenario Uji | Ekspektasi | Status Implementasi | Hasil Uji |
|---|---|---|---|---|
| **TC-GUIDE-01** | Membuka menu **Panduan** dari sidebar | Route `/guide` tampil; 6 bab dan 10 FAQ tersedia; judul bab sesuai alur kerja utama. | Selesai | **Lulus (statis)** — `navGroups` grup OTHER → `/guide`; `CHAPTERS.length = 6`, `FAQS.length = 10`. |
| **TC-GUIDE-02** | Mencari panduan dengan kata kunci dan kata kunci cepat | Bab/FAQ terfilter; penghitung hasil diperbarui; kata kunci `DP`, `Invoice`, `PDF`, `Tolak`, `Status` berfungsi; hasil kosong menampilkan aksi hapus pencarian. | Selesai | **Lulus (statis)** — `matchesQuery` multi-token, `QUICK_SEARCHES`, `EmptyState` + **Hapus pencarian**. |
| **TC-GUIDE-03** | Menguji navigasi daftar isi, tautan halaman, FAQ, dan bantuan admin | Klik topik menggulir halus ke bagian terkait; indikator aktif mengikuti posisi baca; FAQ dapat dibuka/tutup; tautan halaman mengarah ke route yang benar; tombol admin membuka WhatsApp atau menampilkan kontak. | Selesai | **Lulus (statis)** — `IntersectionObserver`, `scrollIntoView`, `aria-current`, `FaqItem`, dan `ADMIN_WHATSAPP`. Verifikasi interaksi browser menunggu E2E. |

### 5.4 Verifikasi Build

| Item | Hasil |
|---|---|
| Perintah | `npm run build` di `sevenluck-frontend/` |
| Status | Lihat laporan eksekusi pada akhir pekerjaan Fase 3 (build produksi harus 0 error). |
| Catatan | Peringatan ukuran chunk > 500 kB sudah ada sejak fase sebelumnya dan bersifat non-blocking. |

---

## 6. Batasan, Asumsi, dan Risiko Tersisa

1. **Belum ada E2E live.** Seluruh skenario di atas diverifikasi secara statis; hasil aktual bergantung pada ketersediaan backend pada port `5055` dan akun staf internal.
2. **Dataset historis DS bersifat eksternal.** Frontend tidak menjamin ketersediaan data; mekanisme fallback memastikan data operasional tetap dapat dilihat.
3. **Angka KPI berasal dari server.** Frontend tidak menghitung ulang total pesanan, nilai pesanan, pembayaran diterima, atau sisa tagihan agar tidak terjadi duplikasi logika keuangan.
4. **Filter `all_time` tidak diekspos di UI Analytics.** Preset tersebut tetap tersedia di konstanta untuk pemakaian internal/dashboard; UI Analytics memakai `day`, `week`, `month`, dan `custom`.
5. **Verifikasi visual responsif** pada 360/375/768/1280 px dan pengujian cetak PDF belum dijalankan pada lingkungan ini.
6. **Peringatan bundle** (> 500 kB) berasal dari dependensi chart dan UI; tidak menggagalkan build.

---

## 7. Referensi File Aktual

### Halaman

- `src/pages/Dashboard/DashboardPage.jsx`
- `src/pages/Analytics/AnalyticsPage.jsx`
- `src/pages/Guide/GuidePage.jsx`
- `src/pages/Orders/OrderDetailPage.jsx`
- `src/pages/Login/LoginPage.jsx`

### Komponen Analytics

- `src/components/analytics/KpiCardGrid.jsx`
- `src/components/analytics/SalesTrendChart.jsx`
- `src/components/analytics/OrderDistributionChart.jsx`
- `src/components/analytics/DataQualityBanner.jsx`

### Komponen Shared & Domain

- `src/components/shared/EmptyState.jsx`
- `src/components/shared/ErrorState.jsx`
- `src/components/shared/ConfirmModal.jsx`
- `src/components/shared/LoadingSkeleton.jsx`
- `src/components/orders/OrderStatusCard.jsx`
- `src/components/orders/OrderStatusTimeline.jsx`
- `src/components/orders/OrderPaymentsSection.jsx`
- `src/components/payments/PaymentDetailModal.jsx`
- `src/components/payments/OrderPickerModal.jsx`
- `src/components/forms/RecordPaymentModal.jsx`
- `src/components/tables/OrdersTable.jsx`

### State, Service, dan Konstanta

- `src/services/analytics.service.js`
- `src/hooks/useAnalytics.js`
- `src/hooks/useOrders.js`
- `src/hooks/usePayments.js`
- `src/constants/analyticsOptions.js`

### Navigasi, Route, dan Gaya

- `src/components/layout/Sidebar.jsx`
- `src/routes/AppRoutes.jsx`
- `src/main.jsx`
- `src/index.css` (`.font-mono-num`)
