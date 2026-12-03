# Sevenluck ERP — Frontend

Aplikasi web frontend untuk **Sevenluck ERP**, sistem manajemen pesanan dan penjualan milik **Sevenluck Apparel**. Antarmuka dibangun dengan pendekatan _modern minimalist business ERP_: hierarki surface yang bersih, aksen indigo, tipografi tegas, dan angka finansial yang mudah dipindai.

> **Capstone Project Asah 2026 — Dicoding & GoTo**

## Informasi Tim

| Item | Keterangan |
|---|---|
| **ID Tim** | A26-CS180 |
| **Mitra** | Sevenluck Apparel |
| **Program** | Capstone Project Asah 2026 (Dicoding & GoTo) |
| **Tema** | ERP Order Management & Sales Management |
| **Status** | Fase 0, Fase 1, Fase 2, dan Fase 3 selesai pada level implementasi frontend; uji E2E live menunggu backend |
| **Dokumentasi Fase 0** | [`docs/PHASE_0_DOCUMENTATION.md`](docs/PHASE_0_DOCUMENTATION.md) |
| **Dokumentasi Fase 1** | [`docs/PHASE_1_DOCUMENTATION.md`](docs/PHASE_1_DOCUMENTATION.md) |
| **Dokumentasi Fase 2** | [`docs/PHASE_2_DOCUMENTATION.md`](docs/PHASE_2_DOCUMENTATION.md) |
| **Dokumentasi Fase 3** | [`docs/PHASE_3_DOCUMENTATION.md`](docs/PHASE_3_DOCUMENTATION.md) |

> Anggota tim: _isi sesuai daftar resmi tim A26-CS180._

## Progres Fase & Modul

| Fase | Cakupan | Status | Dokumentasi |
|---|---|---|---|
| **Fase 0** | System foundation, design system, app shell responsif, routing MVP, API client, dan penanganan `401` | **Selesai** (implementasi frontend) | [`docs/PHASE_0_DOCUMENTATION.md`](docs/PHASE_0_DOCUMENTATION.md) |
| **Fase 1** | FR-00 Authentication, FR-01 Order Form Multi-Item, FR-02 Order List/Search/Filter/Detail/Status/History | **Selesai** (implementasi frontend); E2E live menunggu endpoint backend | [`docs/PHASE_1_DOCUMENTATION.md`](docs/PHASE_1_DOCUMENTATION.md) |
| **Fase 2** | FR-03 Payment Management dan FR-04 Dynamic Invoice Preview & Print PDF | **Selesai** (implementasi frontend); E2E live dan verifikasi cetak manual menunggu backend | [`docs/PHASE_2_DOCUMENTATION.md`](docs/PHASE_2_DOCUMENTATION.md) |
| **Fase 3** | FR-05 Dashboard Visualisasi Penjualan & Integrasi Data Science, FR-07 Panduan Penggunaan & Audit UX | **Selesai** (implementasi frontend); E2E live dan verifikasi visual menunggu backend | [`docs/PHASE_3_DOCUMENTATION.md`](docs/PHASE_3_DOCUMENTATION.md) |
| **Fase berikutnya** | Penyempurnaan pasca-capstone, pengujian E2E live, dan deployment produksi | Belum dimulai | — |

> Fase 1 mencakup penyempurnaan Fase 1.5: kartu status, timeline riwayat, peringatan DP 50%, penanganan error `422`, dan smoke test responsif pada 375–1440 px.
>
> Fase 2 mencakup pencatatan dan verifikasi pembayaran (DP, Pelunasan, Pending/Confirmed/Rejected, pencegahan overpayment), direktori invoice, pratinjau invoice dinamis, serta cetak/simpan PDF A4 dengan CSS `@media print`.
>
> Fase 3 mencakup dashboard KPI, tren penjualan dua seri (operasional vs historis tervalidasi), distribusi status, filter sumber/periode, indikator kualitas data historis DS, serta panduan penggunaan 6 bab + 10 FAQ dengan pencarian dan audit empat state UX.

## Tech Stack Final

| Kategori | Teknologi | Versi | Peran |
|---|---|---|---|
| UI Library | **React** | `^19.1.0` | Komponen antarmuka |
| Build Tool | **Vite** | `^7.0.0` | Dev server & bundling |
| Bahasa | **JavaScript (ES2022)** | — | Tanpa TypeScript, konsisten dengan backend Express |
| Styling | **Tailwind CSS** | `^4.1.0` | Utility-first CSS, konfigurasi CSS-first via `@theme` |
| Komponen UI | **shadcn/ui** (new-york, JS) | — | Primitif aksesibel berbasis Radix UI |
| Ikon | **Lucide React** | `^0.540.0` | Ikon konsisten |
| HTTP Client | **Axios** | `^1.10.0` | Instance API terpusat + interceptor |
| Form | **React Hook Form** | `^7.61.0` | Fondasi form (dipakai penuh di Fase 1) |
| Server State | **TanStack Query** | `^5.83.0` | Cache, fetching, dan invalidasi data server |
| Routing | **React Router DOM** | `^7.6.0` | Client-side routing |
| Grafik | **Recharts** | `^3.1.0` | Visualisasi tren penjualan dan distribusi status pada dashboard/analytics |
| Notifikasi | **Sonner** | `^2.0.7` | Toast notification global |

Konfigurasi React berjalan pada React 19 + Vite 7. Tailwind CSS v4 memakai konfigurasi CSS-first (`@theme inline`) sehingga tidak ada `tailwind.config.js`.

## Instalasi & Menjalankan Lokal

**Prasyarat:** Node.js `20.19+` atau `22.12+` (kebutuhan Vite 7) dan npm.

```bash
# 1. Clone repository
git clone <URL_REPOSITORY>
cd capstone-project-ERP/sevenluck-frontend

# 2. Install dependency
npm install

# 3. Salin environment variable
cp .env.example .env
# Windows PowerShell:
# Copy-Item .env.example .env

# 4. Jalankan development server
npm run dev
```

Dev server default berjalan di `http://localhost:5173`.

### Build Produksi

```bash
npm run build     # menghasilkan folder dist/
npm run preview   # pratinjau hasil build secara lokal
```

### Troubleshooting: Rollup Diblokir Windows

Jika `npm run dev` atau `npm run build` gagal dengan pesan seperti:

```text
Error: An Application Control policy has blocked this file.
...@rollup\rollup-win32-x64-msvc\rollup.win32-x64-msvc.node
```

penyebabnya adalah **Smart App Control / WDAC Windows** yang memblokir binary native Rollup yang tidak ditandatangani. Proyek ini sudah memakai build WASM resmi Rollup (`"rollup": "npm:@rollup/wasm-node@^4.69.2"` pada `devDependencies`) agar tetap berjalan tanpa menonaktifkan keamanan Windows. Tidak ada aksi tambahan yang diperlukan setelah `npm install`.

> Build WASM sedikit lebih lambat daripada native. Jika lingkungan Anda mengizinkan binary native (misalnya di macOS/Linux atau Windows tanpa Smart App Control), alias ini boleh diganti kembali menjadi `"rollup": "^4.69.2"`.

### Menjalankan Bersamaan dengan Backend (Port `5055`)

Frontend development server berjalan di `http://localhost:5173` dan backend **wajib berjalan pada port `5055`**. Ada dua cara menghubungkan keduanya:

1. **Langsung ke backend (disarankan).** Isi `.env` frontend:

   ```env
   VITE_API_BASE_URL=http://localhost:5055/api/v1
   ```

2. **Lewat proxy Vite.** Kosongkan `VITE_API_BASE_URL` agar `src/services/api.js` memakai fallback `/api/v1`. Vite mem-proxy seluruh request `/api` ke `http://localhost:5055` sesuai `vite.config.js`.

Langkah menjalankan:

```bash
# Terminal 1 — backend Sevenluck
# Jalankan dari folder sevenluck-backend dengan PORT=5055
# (lihat dokumentasi backend untuk perintah spesifiknya)

# Terminal 2 — frontend Sevenluck
cd capstone-project-ERP/sevenluck-frontend
cp .env.example .env        # Windows: Copy-Item .env.example .env
npm install
npm run dev
```

Pastikan `.env` backend memuat `PORT=5055` dan `.env` frontend memuat `VITE_API_BASE_URL=http://localhost:5055/api/v1`. Nilai keduanya harus sejalan. Agar CORS lolos, `FRONTEND_URL` di backend harus memuat origin frontend (`http://localhost:5173`). Untuk produksi, `VITE_API_BASE_URL` wajib berisi URL absolut yang dapat diakses publik.

Verifikasi cepat:

- Buka `http://localhost:5173/login`.
- Login dengan akun staf internal dari backend.
- Setelah berhasil, buka `/orders`; bila daftar pesanan tampil, koneksi frontend–backend pada port `5055` sudah benar.
- Jika muncul pesan “Tidak dapat terhubung ke server”, periksa kembali port backend, nilai `VITE_API_BASE_URL`, dan konfigurasi CORS.

## Environment Variables

| Variabel | Wajib | Nilai pada `.env.example` | Deskripsi |
|---|---|---|---|
| `VITE_API_BASE_URL` | Disarankan | `http://localhost:5055/api/v1` | Base URL REST API backend. Jika tidak diisi, `src/services/api.js` memakai fallback `/api/v1` yang di-proxy Vite ke `http://localhost:5055` saat development. |

Catatan:

- Hanya variabel berawalan `VITE_` yang diekspos ke browser oleh Vite.
- Jangan menyimpan kredensial rahasia di file `.env` frontend karena nilainya ikut ter-bundle ke sisi klien.
- `.env`, `.env.local`, dan `*.local` sudah diabaikan oleh `.gitignore`.

## Struktur Direktori

```text
sevenluck-frontend/
├─ docs/
│  ├─ PHASE_0_DOCUMENTATION.md    # Fondasi, design system, app shell, routing
│  ├─ PHASE_1_DOCUMENTATION.md    # Autentikasi, form pesanan, order management, QA
│  ├─ PHASE_2_DOCUMENTATION.md    # Payment management, invoice dinamis, cetak PDF, QA
│  └─ PHASE_3_DOCUMENTATION.md    # Dashboard analytics, data quality, panduan, audit UX, QA
├─ src/
│  ├─ components/
│  │  ├─ analytics/               # KpiCardGrid, SalesTrendChart, OrderDistributionChart, DataQualityBanner
│  │  ├─ forms/                   # OrderForm (multi-item + size breakdown), RecordPaymentModal
│  │  ├─ invoices/                # InvoiceDocument (dokumen cetak)
│  │  ├─ layout/                  # App shell: MainLayout, Sidebar, Topbar
│  │  ├─ orders/                  # OrderStatusCard, OrderStatusTimeline, OrderPaymentsSection
│  │  ├─ payments/                # PaymentTypeBadge, PaymentDetailModal, OrderPickerModal
│  │  ├─ shared/                  # PageHeader, EmptyState, ErrorState, Pagination, dll.
│  │  ├─ tables/                  # OrdersTable, PaymentsTable, InvoicesTable + versi mobile
│  │  └─ ui/                      # Primitif shadcn/ui
│  ├─ constants/                  # Opsi enum pesanan & pembayaran + analyticsOptions (preset/sumber)
│  ├─ contexts/                   # AuthContext (sesi, login, logout, event 401)
│  ├─ hooks/                      # useAuth, useOrders, usePayments, useInvoice, useAnalytics, useDebounce
│  ├─ pages/                      # Halaman per fitur
│  │  ├─ Analytics/               # AnalyticsPage
│  │  ├─ Dashboard/               # DashboardPage
│  │  ├─ Guide/                   # GuidePage
│  │  ├─ Invoices/                # InvoicesPage, InvoicePreviewPage
│  │  ├─ Login/
│  │  ├─ Orders/                  # OrdersPage, Create/Edit, OrderDetailPage
│  │  ├─ Payments/                # PaymentsPage
│  │  └─ NotFoundPage.jsx
│  ├─ routes/                     # AppRoutes, ProtectedRoute, PublicOnlyRoute
│  ├─ services/                   # api.js, auth, orders, payments, invoices, analytics
│  ├─ utils/                      # Formatter, error handler, helper order/payment/invoice
│  ├─ App.jsx                     # BrowserRouter + AuthProvider
│  ├─ main.jsx                    # Entry point + QueryClientProvider + Toaster
│  └─ index.css                   # Design token Tailwind v4, utility global & .font-mono-num
├─ .env.example
├─ components.json                # Konfigurasi shadcn/ui
├─ index.html                     # Font, meta, dan root element
├─ jsconfig.json                  # Alias @/* untuk editor
├─ package.json
└─ vite.config.js                 # Plugin React, Tailwind, alias @, proxy /api
```

| Folder | Tanggung Jawab |
|---|---|
| `src/components/analytics/` | `KpiCardGrid` (4 KPI dengan pemisahan nilai pesanan vs uang masuk), `SalesTrendChart` (dua seri + toggle garis/batang), `OrderDistributionChart` (donut status), dan `DataQualityBanner` (indikator kualitas data historis). |
| `src/components/forms/` | `OrderForm` dengan `useFieldArray`, validasi item, `size_breakdown`, dan ringkasan subtotal; `RecordPaymentModal` untuk pencatatan pembayaran dengan validasi nominal/overpayment serta bantuan isi DP 50% dan lunas. |
| `src/components/invoices/` | `InvoiceDocument`: dokumen invoice presentational siap cetak (header bisnis, item, ringkasan pembayaran, footer). |
| `src/components/layout/` | Kerangka aplikasi: sidebar desktop, topbar mobile, breadcrumb, dan slot konten. |
| `src/components/orders/` | `OrderStatusCard` (transisi status), `OrderStatusTimeline` (riwayat), dan `OrderPaymentsSection` (ringkasan/riwayat pembayaran pesanan). |
| `src/components/payments/` | `PaymentTypeBadge`, `PaymentDetailModal`, dan `OrderPickerModal` untuk domain pembayaran. |
| `src/components/shared/` | Komponen reusable lintas halaman: header, empty/error/loading state, pagination, modal konfirmasi, badge status. |
| `src/components/tables/` | `OrdersTable`, `PaymentsTable`, `InvoicesTable` untuk desktop; `OrdersMobileList`, `PaymentsMobileList`, `InvoicesMobileList` untuk mobile. |
| `src/components/ui/` | Primitif UI shadcn/ui: `Badge`, `Button`, `Card`, `Dialog`, `Input`, `Select`, `Sheet`, `Skeleton`, `Textarea`. |
| `src/constants/` | Opsi enum pesanan (`orderOptions.js`), pembayaran (`paymentOptions.js`, termasuk `BUSINESS_INFO`), dan analytics (`analyticsOptions.js`: preset periode, sumber data, warna chart, pembentuk query) yang sinkron dengan validator Joi backend. |
| `src/contexts/` | `AuthContext`: sesi, login, logout, verifikasi token, dan event `401`. |
| `src/hooks/` | `useAuth`, `useOrders`, `usePayments`, `useInvoice`, `useAnalytics`, dan `useDebounce`. |
| `src/pages/` | Satu folder per domain fitur, berisi halaman yang dipetakan ke route, termasuk `Dashboard`, `Analytics`, dan `Guide`. |
| `src/routes/` | `AppRoutes`, `ProtectedRoute`, dan `PublicOnlyRoute`. |
| `src/services/` | `api.js`, `auth.service.js`, `orders.service.js`, `payments.service.js`, `invoices.service.js`, dan `analytics.service.js`. |
| `src/utils/` | Formatter, error handler, helper daftar/detail pesanan, helper pembayaran (`paymentList.js`), helper invoice (`invoiceList.js`), dan `cn.js`. |

## Status Implementasi

**Fase 0 (selesai):**

- Fondasi Vite + React 19 + Tailwind CSS v4 + alias `@`.
- Design token light/dark, tipografi Plus Jakarta Sans & JetBrains Mono.
- Primitif UI dan komponen shared.
- App shell responsif (sidebar desktop + Sheet mobile) dan breadcrumb dinamis.
- Seluruh route MVP beserta halaman 404.
- API client terpusat, penyimpanan token, dan penanganan sesi `401`.
- Dokumentasi arsitektur dan design system.

**Fase 1 (selesai pada level implementasi frontend):**

- Autentikasi internal: `AuthContext`, form login tervalidasi, `ProtectedRoute`, `PublicOnlyRoute`, verifikasi `/auth/me`, dan penanganan `401` global.
- Form pesanan multi-item dengan React Hook Form + `useFieldArray`, `size_breakdown` dinamis, subtotal real-time, dan mapping error Joi ke field.
- Daftar pesanan dengan pencarian debounce, filter status/kanal/tanggal, sorting, pagination, dan state URL.
- Detail pesanan dua kolom, ringkasan pembayaran read-only, peringatan DP 50%, transisi status berurutan, timeline riwayat, dan soft delete.
- Tampilan responsif: tabel desktop (`≥ 768 px`) dan kartu mobile (`< 768 px`).
- Dokumentasi arsitektur, peta API, dan matriks QA Fase 1.

**Fase 2 (selesai pada level implementasi frontend):**

- Pencatatan pembayaran DP/Pelunasan/Lainnya dengan metode Transfer/Cash/Lainnya, validasi nominal `> 0`, saran DP 50%, dan pelunasan sisa tagihan.
- Alur verifikasi transaksi Pending → Confirmed/Rejected tanpa hapus permanen; ringkasan pembayaran pesanan membaca `GET /orders/:id/payment-summary`.
- Pencegahan overpayment melalui validasi klien dan pemetaan error `PAYMENT_EXCEEDS_OUTSTANDING` dari server.
- Invalidasi cross-cache terpusat untuk `payments`, `orders`, dan `invoices` setelah setiap mutasi pembayaran.
- Direktori invoice dengan pencarian (normalisasi `INV-` → `ORD-`), filter status pembayaran, tabel desktop, dan card mobile.
- Pratinjau invoice dinamis dari `GET /orders/:id/invoice`, nomor `INV-...` konsisten, stamp status pembayaran, serta cetak/simpan PDF A4 melalui `window.print()` dan CSS `@media print`.
- Dokumentasi arsitektur, peta API, aturan integritas keuangan, mekanisme cetak, dan matriks QA Fase 2.

**Fase 3 (selesai pada level implementasi frontend):**

- Dashboard `/dashboard` dengan empat KPI, tren penjualan dua seri, distribusi status pesanan, panel pesanan mendesak, dan banner kualitas data.
- Halaman `/analytics` dengan filter sumber data (`combined`/`operational`/`historical`), preset periode/custom range di URL, KPI, tren, distribusi status, perbandingan sumber data, dan daftar contoh data historis yang dikecualikan.
- Integrasi empat endpoint analytics (`summary`, `sales-trend`, `order-status`, `data-quality`) melalui service dan TanStack Query dengan normalisasi data serta placeholder fallback.
- Prinsip kejujuran metrik: `Total Order Value` (nilai bruto pesanan) dipisahkan dari `Payment Received` (hanya transaksi Confirmed) dan `Outstanding Payment` (sisa tagihan).
- Fallback dataset historis DS yang tidak memblokir data operasional; banner historis dan `DataQualityBanner` menjelaskan kondisi data secara transparan.
- Halaman `/guide` berisi 6 bab + 10 FAQ, pencarian multi-token, kata kunci cepat, daftar isi aktif via `IntersectionObserver`, smooth scroll, aturan penting, tautan halaman, dan bantuan admin.
- Audit empat state UX (loading, empty, error, success) pada dashboard, analytics, guide, order detail, pembayaran, dan tabel; termasuk perbaikan empty/error state, retry, konfirmasi aksi, serta toast mutasi terpusat.

**Menunggu backend/browser:**

- Uji E2E live untuk `TC-AUTH-01..05`, `TC-ORD-01..12`, `TC-PAY-01..10`, `TC-INV-01..06`, `TC-DASH-01..07`, dan `TC-GUIDE-01..03`.
- Verifikasi manual hasil cetak/Save as PDF di browser serta tampilan responsif 360/375/768/1280 px.
- Verifikasi angka analytics dengan dataset historis DS nyata, termasuk skenario data belum terverifikasi dan dataset kosong.

> Rincian implementasi, kontrak API, dan status setiap skenario QA Fase 1 tersedia di [`docs/PHASE_1_DOCUMENTATION.md`](docs/PHASE_1_DOCUMENTATION.md).
>
> Rincian Fase 2 tersedia di [`docs/PHASE_2_DOCUMENTATION.md`](docs/PHASE_2_DOCUMENTATION.md).
>
> Rincian Fase 3 tersedia di [`docs/PHASE_3_DOCUMENTATION.md`](docs/PHASE_3_DOCUMENTATION.md).

## Git Branching

| Branch | Fungsi | Contoh |
|---|---|---|
| `main` | Kode produksi yang stabil dan siap deploy. | — |
| `dev` | Integrasi seluruh pekerjaan sebelum rilis. | — |
| `feat/*` | Fitur baru. | `feat/orders-table` |
| `fix/*` | Perbaikan bug. | `fix/unauthorized-redirect` |
| `docs/*` | Perubahan dokumentasi. | `docs/phase-0-documentation` |

Alur kerja: `feat/*` / `fix/*` / `docs/*` → Pull Request ke `dev` → review & verifikasi → merge `dev` ke `main`. Hindari push langsung ke `main`; minimal satu reviewer untuk setiap Pull Request.

### Conventional Commits

Format: `<type>(<scope>): <deskripsi singkat>`

| Type | Penggunaan |
|---|---|
| `feat` | Fitur baru |
| `fix` | Perbaikan bug |
| `docs` | Dokumentasi |
| `style` | Formatting tanpa mengubah perilaku |
| `refactor` | Restrukturisasi kode tanpa mengubah perilaku |
| `test` | Menambah/memperbaiki test |
| `chore` | Konfigurasi, dependency, tooling |

Contoh:

```text
feat(orders): tambah tabel daftar pesanan
fix(api): cegah redirect ganda saat sesi berakhir
docs(phase-0): dokumentasikan token StatusBadge
refactor(layout): pisahkan navigasi sidebar ke SidebarNav
```

## Tautan Proyek

| Kebutuhan | URL |
|---|---|
| **Figma Mockup** | [Figma Mockup — TODO](https://figma.com/file/xxxxx) |
| **Live Deployment (Cloudflare Pages)** | [Live Deployment — TODO](https://sevenluck-erp.pages.dev) |

> Ganti kedua URL placeholder di atas setelah desain final dan deployment tersedia.

## Dokumentasi Terkait

- [Dokumentasi Fase 0](docs/PHASE_0_DOCUMENTATION.md) — keputusan arsitektur, design system, komponen, routing, dan checklist verifikasi.
- [Dokumentasi Fase 1](docs/PHASE_1_DOCUMENTATION.md) — autentikasi, peta integrasi API, arsitektur form pesanan, order management, dan matriks QA `TC-AUTH-01..05` serta `TC-ORD-01..12`.
- [Dokumentasi Fase 2](docs/PHASE_2_DOCUMENTATION.md) — payment management, aturan integritas keuangan, dynamic invoice, mekanisme print-to-PDF, dan matriks QA `TC-PAY-01..10` serta `TC-INV-01..06`.
- [Dokumentasi Fase 3](docs/PHASE_3_DOCUMENTATION.md) — dashboard visualisasi penjualan, integrasi API analytics, kejujuran metrik keuangan, Data Quality Indicator, struktur panduan penggunaan, audit empat state UX, dan matriks QA `TC-DASH-01..07` serta `TC-GUIDE-01..03`.
- [Dokumentasi Backend](../sevenluck-backend/docs/README.md) — arsitektur, kontrak API, aturan bisnis, dan deployment.
