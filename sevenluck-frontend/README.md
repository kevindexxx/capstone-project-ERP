# Sevenluck ERP - Frontend

Aplikasi web frontend untuk **Sevenluck ERP**, sistem manajemen pesanan dan pencatatan penjualan milik **Sevenluck Apparel**. Antarmuka dibangun dengan pendekatan _modern minimalist business ERP_: hierarki surface yang bersih (`#F8FAFC` / `#FFFFFF`), aksen Deep Indigo (`#4F46E5`), tipografi tegas (`Plus Jakarta Sans` & `JetBrains Mono`), dan angka finansial yang mudah dipindai (`tabular-nums`).

> **Capstone Project Asah 2026 - Dicoding & GoTo**

---

## Informasi Tim

| Item | Keterangan |
|---|---|
| **ID Tim** | A26-CS180 |
| **Mitra UMKM** | Sevenluck Apparel (Jasa Sablon & Fashion) |
| **Program** | Capstone Project Asah 2026 (Dicoding & GoTo) |
| **Tema** | Order Management & Sales Management System (ERP) |
| **AI Full-Stack Developer** | Kevin Firmansyah, Agung Sedayu |
| **Data Science Specialist** | Syawailie Syaf Anhar, Muhadzdzib Luthfi Hadid |
| **Next-Gen AI Engineer** | Nabilah Anindya Paramesti, Gathan Yandino Putra Suwandik |
| **Status Frontend** | **Completed** (Fase 0 - Fase 4 + enhancement mitra selesai & siap deploy ke Cloudflare Pages) |

---

## Tautan Proyek

| Kebutuhan | Tautan |
|---|---|
| **Live Deployment URL (Cloudflare Pages)** | **[ISI TAUTAN FINAL TIM SEBELUM RILIS]** _(contoh placeholder: `https://<project>.pages.dev`)_ |
| **Figma Mockup Link** | **https://www.figma.com/design/DzZs7tcia47CCh6LbTDlxB/Mockup-ERP-SEVENLUCK-APPAREL?node-id=0-1&t=NfIpTBVE3BwQTKyU-1**  |

---

## Progres Fase & Modul

| Fase | Cakupan Modul | Status | Dokumentasi |
|---|---|---|---|
| **Fase 0** | System Foundation, Design System (`0.4A`), App Shell Responsif (`0.4B`), Routing MVP, API Client & Penanganan `401` | **Completed** | [`docs/PHASE_0_DOCUMENTATION.md`](docs/PHASE_0_DOCUMENTATION.md) |
| **Fase 1** | FR-00 Autentikasi Internal, FR-01 Order Form Multi-Item & `size_breakdown`, FR-02 Order List/Search/Filter/Detail/Status/History & Soft Delete | **Completed** | [`docs/PHASE_1_DOCUMENTATION.md`](docs/PHASE_1_DOCUMENTATION.md) |
| **Fase 2** | FR-03 Payment Management (DP/Pelunasan, Pending/Confirmed/Rejected, Anti-Overpayment) & FR-04 Dynamic Invoice Preview & Print PDF A4 | **Completed** | [`docs/PHASE_2_DOCUMENTATION.md`](docs/PHASE_2_DOCUMENTATION.md) |
| **Fase 3** | FR-05 Dashboard Visualisasi Penjualan, Integrasi Data Historis DS & Data Quality Indicator, serta FR-07 Panduan Penggunaan & Audit 4 State UX | **Completed** | [`docs/PHASE_3_DOCUMENTATION.md`](docs/PHASE_3_DOCUMENTATION.md) |
| **Fase 4** | FR-06 Ekstraksi Teks Chat WhatsApp Gen AI (Autofill Draft, Highlight Field & Manual Fallback), Production Readiness Cloudflare Pages, Optimasi Bundle & QA Final | **Completed** | [`docs/PHASE_4_DOCUMENTATION.md`](docs/PHASE_4_DOCUMENTATION.md) |
| **Enhancement (Partner Feedback)** | Upload Mockup Desain Baju (drag & drop multi-file, preview, lightbox galeri detail, persistensi `mockup_urls`, guard hapus aman saat edit) | **Completed** | [`docs/PHASE_4_DOCUMENTATION.md`](docs/PHASE_4_DOCUMENTATION.md) |

---

## Arsitektur Frontend (3-Layer Fetching)

Seluruh komunikasi data antara antarmuka pengguna dan backend REST API dipisahkan secara tegas dalam **3 lapis** agar komponen UI tetap fokus pada presentasi, bebas logika HTTP langsung, dan mudah diuji maupun dipelihara:

```text
+----------------------------------------------------------------------------------+
| Layer 3 - Presentation / UI (src/pages/ & src/components/)                       |
|   DashboardPage, OrdersPage, CreateOrderPage, OrderForm,                        |
|   WhatsAppExtractPanel, MockupDropzone, OrderMockupGallery,                      |
|   PaymentsPage, InvoicesPage, AnalyticsPage, Guide                               |
+---------------------------------------+------------------------------------------+
                                        | memakai hook & state (loading/error/data)
                                        v
+----------------------------------------------------------------------------------+
| Layer 2 - Server State & Hooks (src/hooks/)                                      |
|   useOrders, usePayments, useInvoice, useAnalytics,                              |
|   useAiExtraction, useMockupUpload                                               |
|   - TanStack Query v5 (cache, staleTime, retry, cross-cache invalidation)       |
|   - Normalisasi payload & klasifikasi error (mis. isServiceUnavailable)          |
+---------------------------------------+------------------------------------------+
                                        | memanggil fungsi domain
                                        v
+----------------------------------------------------------------------------------+
| Layer 1 - Domain Services & HTTP Client (src/services/)                          |
|   auth.service, orders.service, payments.service, invoices.service,               |
|   analytics.service, ai.service (timeout 30s), uploads.service (multipart)       |
|   - Seluruh request melalui instance terpusat `src/services/api.js`              |
|   - Normalisasi VITE_API_BASE_URL, injeksi Bearer JWT, & handler 401             |
+---------------------------------------+------------------------------------------+
                                        | HTTPS / JSON / multipart (upload)
                                        v
                        Backend REST API (/api/v1) + /uploads
```

Prinsip utama arsitektur:
- **Zero Direct Third-Party AI Calls**: Fitur ekstraksi WhatsApp (`FR-06`) selalu berkomunikasi melalui `POST /api/v1/ai/extract-order` dengan timeout 30 detik, memetakan hasil secara defensif lewat `src/utils/aiDraftMapper.js`, menyorot kolom kosong/invalid enum, dan menyediakan _manual fallback_ non-blocking saat layanan AI mengembalikan `503`/timeout.
- **Upload Mockup via Backend API**: Upload mockup desain baju (`MockupDropzone`/`OrderMockupGallery`) hanya memanggil backend (`POST /api/v1/uploads/mockups`, multipart field `files`) melalui `uploads.service.js` + `useMockupUpload.js`. URL lokal `blob:` tidak pernah dikirim ke payload order; payload order hanya menyimpan `mockup_urls` URL persisten.
- **Backend-Driven Financial Integrity**: Nominal `total_paid`, `outstanding`, `payment_status`, dan KPI analitik selalu bersumber dari backend; mutasi pembayaran menginvalidasi cache lintas domain (`payments`, `orders`, `invoices`).
- **Normalisasi Error Terpusat**: Seluruh error Axios/Joi diseragamkan oleh `src/utils/errorHandler.js` (`{ message, code, fieldErrors, status }`) agar pesan kesalahan di form dan toast selalu konsisten.

---

## Tech Stack Final

| Kategori | Teknologi | Versi | Peran |
|---|---|---|---|
| UI Library | **React** | `^19.1.0` | Antarmuka SPA berbasis komponen |
| Build Tool | **Vite** | `^7.0.0` | Dev server, proxy API/uploads, & production bundling |
| Bahasa | **JavaScript (ES2022)** | - | JavaScript murni (tanpa TypeScript), konsisten dengan backend |
| Styling | **Tailwind CSS** | `^4.1.0` | Utility-first CSS dengan konfigurasi CSS-first (`@theme inline`) |
| Komponen UI | **shadcn/ui** (new-york, JS) | - | Primitif aksesibel berbasis Radix UI |
| Ikon | **Lucide React** | `^0.540.0` | Set ikon konsisten lintas halaman |
| HTTP Client | **Axios** | `^1.10.0` | Instance API terpusat + interceptor JWT & `401` |
| Form Handling | **React Hook Form** | `^7.61.0` | Form multi-item (`useFieldArray`), validasi, & autofill draf AI |
| Server State | **TanStack Query** | `^5.83.0` | Caching, fetching, mutation, dan invalidasi data API |
| Routing | **React Router DOM** | `^7.6.0` | Client-side routing + `ProtectedRoute` & `PublicOnlyRoute` |
| Data Visualization | **Recharts** | `^3.1.0` | Grafik tren penjualan dua seri & donut distribusi status |
| Notifikasi | **Sonner** | `^2.0.7` | Toast notification global |

---

## Struktur Direktori

```text
sevenluck-frontend/
├── docs/
│   ├── PHASE_0_DOCUMENTATION.md    # Fondasi, design system, app shell, routing
│   ├── PHASE_1_DOCUMENTATION.md    # Autentikasi, form pesanan, order management, QA
│   ├── PHASE_2_DOCUMENTATION.md    # Payment management, invoice dinamis, cetak PDF, QA
│   ├── PHASE_3_DOCUMENTATION.md    # Dashboard analytics, data quality, panduan, audit UX
│   └── PHASE_4_DOCUMENTATION.md    # Gen AI WhatsApp extraction, mockup upload enhancement, Cloudflare Pages, QA final
├── public/
│   └── _redirects                  # Aturan SPA fallback Cloudflare Pages (/* /index.html 200)
├── src/
│   ├── components/
│   │   ├── analytics/               # KpiCardGrid, SalesTrendChart, OrderDistributionChart, DataQualityBanner
│   │   ├── forms/                   # OrderForm (multi-item + autofill/highlight AI + mockup_urls), RecordPaymentModal
│   │   ├── invoices/                # InvoiceDocument (dokumen invoice siap cetak A4, tanpa gambar mockup)
│   │   ├── layout/                  # MainLayout, Sidebar, Topbar (Sheet mobile + breadcrumb)
│   │   ├── orders/                  # OrderStatusCard, OrderStatusTimeline, OrderPaymentsSection, WhatsAppExtractPanel, MockupDropzone, OrderMockupGallery
│   │   ├── payments/                # PaymentTypeBadge, PaymentDetailModal, OrderPickerModal
│   │   ├── shared/                  # PageHeader, EmptyState, ErrorState, LoadingSkeleton, Pagination, ConfirmModal, StatusBadge, SessionLoader
│   │   ├── tables/                  # OrdersTable, PaymentsTable, InvoicesTable + versi mobile
│   │   └── ui/                      # Primitif shadcn/ui (Radix UI)
│   ├── constants/                  # orderOptions, paymentOptions, analyticsOptions
│   ├── contexts/                   # AuthContext (sesi, login, logout, event 401)
│   ├── hooks/                      # useAuth, useOrders, usePayments, useInvoice, useAnalytics, useAiExtraction, useMockupUpload, useDebounce
│   ├── pages/                      # Dashboard, Orders (List/Create/Edit/Detail), Payments, Invoices (List/Preview), Analytics, Guide, Login, NotFoundPage
│   ├── routes/                     # AppRoutes, ProtectedRoute, PublicOnlyRoute
│   ├── services/                   # api, auth.service, orders.service, payments.service, invoices.service, analytics.service, ai.service, uploads.service
│   ├── utils/                      # aiDraftMapper, cn, errorHandler, formatters, orderList, orderDetail, paymentList, invoiceList, user
│   ├── App.jsx                     # BrowserRouter + AuthProvider + AppRoutes
│   ├── main.jsx                    # Entry point + QueryClientProvider + Toaster
│   └── index.css                   # Design token Tailwind v4, .font-mono-num, & @media print A4
├── .env.example                    # Contoh konfigurasi URL API lokal & production (Vercel/backend HTTPS)
├── components.json                 # Konfigurasi shadcn/ui
├── index.html                      # Font, favicon, metadata, dan root element
├── jsconfig.json                   # Path alias @/* -> ./src/*
├── package.json                    # Dependency & script Vite
└── vite.config.js                  # Plugin React/Tailwind, alias @, dev proxy /api & /uploads, manualChunks
```

---

## Panduan Instalasi Lokal & Production Build

### Prasyarat

- **Node.js** `20.19+` atau `22.12+` (kebutuhan Vite 7) dan **npm**.
- Backend `sevenluck-backend` berjalan pada port `5055` untuk pengujian lokal (atau URL backend publik yang sudah aktif).

### 1. Instalasi & Menjalankan Lokal

```bash
# 1. Masuk ke folder frontend
cd capstone-project-ERP/sevenluck-frontend

# 2. Install seluruh dependency
npm install

# 3. Salin file environment variable
cp .env.example .env
# Windows PowerShell:
# Copy-Item .env.example .env

# 4. Jalankan development server (http://localhost:5173)
npm run dev
```

Pengaturan environment variable (`.env`):

| Variabel | Wajib | Contoh Lokal | Contoh Production (Backend HTTPS/Vercel) | Keterangan |
|---|---|---|---|---|
| `VITE_API_BASE_URL` | Wajib di production | `http://localhost:5055/api/v1` | `https://<domain-backend-production>/api/v1` | Base URL REST API backend (`/api/v1`). Trailing slash dinormalkan otomatis. |
| `VITE_ENABLE_MOCKUP_API` | Opsional (default aktif di `.env.example`) | `true` | `true` | Mengaktifkan upload mockup ke backend (`POST /uploads/mockups`) dan pengiriman `mockup_urls` saat simpan order. Set `false` bila endpoint upload belum siap (fallback preview lokal). |

Catatan:
- `src/services/api.js` otomatis membersihkan trailing slash dari `VITE_API_BASE_URL`.
- Jika `VITE_API_BASE_URL` dikosongkan saat development, request memakai fallback `/api/v1` yang diteruskan oleh proxy Vite (`vite.config.js`) ke `http://localhost:5055`. Proxy dev juga meneruskan `/uploads` ke backend lokal yang sama.
- `.env`, `.env.local`, dan `*.local` diabaikan oleh `.gitignore`; jangan pernah menyimpan kredensial rahasia di environment frontend.

### 2. Troubleshooting Rollup di Windows

Jika lingkungan Windows mengaktifkan **Smart App Control / WDAC**, binary native Rollup dapat diblokir. Proyek ini telah menggunakan alias WASM resmi Rollup (`"rollup": "npm:@rollup/wasm-node@^4.69.2"`) di `devDependencies` sehingga `npm run dev` dan `npm run build` berjalan lancar tanpa mengubah pengaturan keamanan Windows.

### 3. Production Build & Preview Lokal

```bash
npm run build     # menghasilkan folder dist/ (beserta dist/_redirects & chunk vendor terpisah)
npm run preview   # pratinjau hasil build produksi secara lokal
```

### 4. Konfigurasi Deploy Cloudflare Pages

| Pengaturan | Nilai |
|---|---|
| **Root directory** | `sevenluck-frontend` |
| **Build command** | `npm run build` |
| **Build output directory** | `dist` |
| **Node.js version (`NODE_VERSION`)** | `22` |
| **Environment variable** | `VITE_API_BASE_URL=https://<domain-backend-production>/api/v1` |
| **Environment variable (mockup)** | `VITE_ENABLE_MOCKUP_API=true` (jika endpoint upload backend production sudah aktif) |
| **SPA Routing Fallback** | `public/_redirects` (`/* /index.html 200`) otomatis tersalin ke `dist/_redirects` |

Pastikan `FRONTEND_URL` pada konfigurasi backend production (HTTPS) telah mencantumkan origin Cloudflare Pages produksi agar CORS mengizinkan request dari browser.

---

## Alur Git Workflow (`main` & `stagging`)

| Branch | Fungsi | Aturan |
|---|---|---|
| `main` | Branch produksi yang stabil dan terhubung ke deployment utama Cloudflare Pages. | Dilarang push langsung; wajib melalui Pull Request terverifikasi dari `stagging`. |
| `stagging` | Branch integrasi & staging untuk pengujian gabungan seluruh fitur sebelum rilis ke `main`. | Seluruh branch fitur/perbaikan digabungkan ke sini terlebih dahulu untuk review & QA. |
| `feat/*`, `fix/*`, `docs/*` | Branch kerja harian untuk fitur baru, perbaikan bug, dan dokumentasi. | Dibuat dari `stagging`, lalu diajukan PR kembali ke `stagging`. |

Alur kerja standar:
```text
feat/* | fix/* | docs/*  --(PR + Review)-->  stagging  --(QA & Build Check)-->  main
```

### Konvensi Commit (Conventional Commits)

Format: `<type>(<scope>): <deskripsi singkat>`

| Type | Penggunaan | Contoh |
|---|---|---|
| `feat` | Fitur baru | `feat(ai): integrasikan ekstraksi teks WhatsApp ke CreateOrderPage` |
| `fix` | Perbaikan bug | `fix(api): normalkan trailing slash VITE_API_BASE_URL` |
| `docs` | Perubahan dokumentasi | `docs(phase-4): lengkapi dokumentasi Fase 4 dan finalisasi README` |
| `refactor` | Restrukturisasi kode | `refactor(orders): ekstrak helper highlight field pada OrderForm` |
| `style` | Penyesuaian gaya/format | `style(invoice): rapikan margin cetak A4` |
| `chore` | Konfigurasi, build, tooling | `chore(deploy): tambah public/_redirects dan split chunk Vite` |

---

## Dokumentasi Lengkap Per Fase

- [Dokumentasi Fase 0](docs/PHASE_0_DOCUMENTATION.md) - System foundation, design system, app shell responsif, routing, dan API client.
- [Dokumentasi Fase 1](docs/PHASE_1_DOCUMENTATION.md) - Autentikasi internal, form pesanan multi-item, daftar/detail/status/riwayat pesanan, dan matriks QA Fase 1.
- [Dokumentasi Fase 2](docs/PHASE_2_DOCUMENTATION.md) - Pencatatan & verifikasi pembayaran, aturan integritas keuangan, invoice dinamis, cetak PDF A4, dan matriks QA Fase 2.
- [Dokumentasi Fase 3](docs/PHASE_3_DOCUMENTATION.md) - Dashboard visualisasi penjualan, integrasi data historis DS, Data Quality Indicator, panduan penggunaan, dan audit 4 state UX.
- [Dokumentasi Fase 4](docs/PHASE_4_DOCUMENTATION.md) - Ekstraksi teks WhatsApp Gen AI (`FR-06`), fitur upload mockup desain baju (partner feedback), mekanisme _manual fallback_, konfigurasi deployment Cloudflare Pages, dan matriks QA final.
- [Dokumentasi Backend](../sevenluck-backend/docs/README.md) - Arsitektur server, skema PostgreSQL, kontrak REST API, dan aturan bisnis backend.
