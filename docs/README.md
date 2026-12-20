# Sevenluck ERP — Dokumentasi Terpadu (Frontend & Backend)

Dokumentasi pusat tim **A26-CS180** untuk **Sevenluck ERP**: sistem manajemen pesanan dan pencatatan penjualan milik **Sevenluck Apparel** (jasa sablon & fashion).

README ini merupakan **satu-satunya README utama** yang menggabungkan seluruh dokumentasi `sevenluck-frontend` dan `sevenluck-backend`. README sumber di kedua proyek telah dihapus; dokumentasi teknis per modul tetap tersedia di folder `docs/` masing-masing proyek.

> **Capstone Project Asah 2026 — Dicoding & GoTo**

---

## Daftar Isi

- [Informasi Tim](#informasi-tim)
- [Tautan Proyek](#tautan-proyek)
- [Arsitektur Sistem Keseluruhan](#arsitektur-sistem-keseluruhan)
  - [Alur Data End-to-End](#alur-data-end-to-end)
  - [Arsitektur 3-Layer Fetching Frontend](#arsitektur-3-layer-fetching-frontend)
- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
  - [Frontend](#frontend)
  - [Backend](#backend)
- [Struktur Direktori Proyek](#struktur-direktori-proyek)
- [Panduan Menjalankan Proyek](#panduan-menjalankan-proyek)
  - [1. Backend](#1-backend)
  - [2. Frontend](#2-frontend)
  - [3. Production Build & Deploy](#3-production-build--deploy)
- [Kontrak API (Ringkas)](#kontrak-api-ringkas)
- [Progres Fase & Modul Frontend](#progres-fase--modul-frontend)
- [Modul & Dokumentasi Teknis Backend](#modul--dokumentasi-teknis-backend)
- [Pengujian](#pengujian)
- [Alur Git Workflow & Konvensi Commit](#alur-git-workflow--konvensi-commit)
- [Aturan Dokumentasi](#aturan-dokumentasi)
- [Daftar Dokumentasi Lengkap](#daftar-dokumentasi-lengkap)

---

## Informasi Tim

| Item | Keterangan |
|---|---|
| **ID Tim** | A26-CS180 |
| **Mitra UMKM** | Sevenluck Apparel (Jasa Sablon & Fashion) |
| **Program** | Capstone Project Asah 2026 (Dicoding & GoTo) |
| **Use Case** | Sistem Manajemen Pesanan Dan Pencatatan Penjualan Sevenluck Apparel (ERP) |
| **AI Full-Stack Developer** | Kevin Firmansyah, Agung Sedayu |
| **Data Science Specialist** | Syawailie Syaf Anhar, Muhadzdzib Luthfi Hadid |
| **Next-Gen AI Engineer** | Nabilah Anindya Paramesti, Gathan Yandino Putra Suwandik |
| **Status Frontend** | **Completed** (Fase 0–Fase 4 + enhancement mitra, sudah deploy ke Vercel) |
| **Status Backend** | REST API produksi untuk order, pembayaran, invoice, analitik, dan integrasi AI/DS |

---

## Tautan Proyek

| Kebutuhan | Tautan |
|---|---|
| **Live Deployment (Vercel)** | https://erp-sevenluck-apparel.vercel.app | 
| **Live Google Drive Model AI** | https://drive.google.com/drive/folders/18ivPF2a9TAWtg62U98Ayb1_k21s8Uk1y?usp=sharing | 
| **Figma Mockup** | https://www.figma.com/design/DzZs7tcia47CCh6LbTDlxB/Mockup-ERP-SEVENLUCK-APPAREL?node-id=0-1&t=NfIpTBVE3BwQTKyU-1 |
| **Dokumentasi Fase Frontend** | [`PHASE_4_DOCUMENTATION.md`](../sevenluck-frontend/docs/PHASE_4_DOCUMENTATION.md) (lihat juga `PHASE_0`–`PHASE_3`) |
| **Arsitektur Backend** | [`01-architecture.md`](../sevenluck-backend/docs/01-architecture.md) |
| **Koleksi Postman** | [`sevenluck-backend/docs/postman/`](../sevenluck-backend/docs/postman/) |

---

## Arsitektur Sistem Keseluruhan

Sistem terdiri dari tiga bagian utama:

- **Frontend (React SPA)** — antarmuka pengguna untuk order, pembayaran, invoice, analitik, ekstraksi WhatsApp, dan upload mockup.
- **Backend (REST API Express)** — sumber kebenaran bisnis & data, autentikasi JWT, integritas keuangan, dan orkestrasi AI/Data Science.
- **Database PostgreSQL** — penyimpanan persisten untuk order, item, pembayaran, invoice log, pengguna, dan log AI.

### Alur Data End-to-End

```text
Browser (React SPA)
        |  HTTPS / JSON / multipart
        |  Authorization: Bearer <JWT>
        v
Frontend services (src/services/api.js)
        |
        v
Backend REST API  /api/v1  +  /uploads
        |
        +--> Auth (JWT + bcrypt)
        +--> Orders / Payments / Invoice / Analytics
        +--> AI extraction (/ai/extract-order) + DS integration
        v
PostgreSQL  (migrate + seed via script lokal)
```

Prinsip lintas modul:

- **Backend-driven financial integrity**: `total_paid`, `outstanding`, `payment_status`, dan KPI analitik selalu bersumber dari backend, bukan dihitung ulang di UI.
- **Zero direct third-party calls di frontend**: fitur AI dan upload mockup tetap melalui backend.
- **Normalisasi error terpusat**: error Axios/Joi diseragamkan sebelum ditampilkan ke pengguna.

### Arsitektur 3-Layer Fetching Frontend

Seluruh komunikasi data antara antarmuka dan REST API dipisahkan dalam **3 lapis** agar komponen UI fokus pada presentasi, bebas logika HTTP langsung, dan mudah diuji:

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
|   - TanStack Query v5 (cache, staleTime, retry, cross-cache invalidation)        |
|   - Normalisasi payload & klasifikasi error (mis. isServiceUnavailable)          |
+---------------------------------------+------------------------------------------+
                                        | memanggil fungsi domain
                                        v
+----------------------------------------------------------------------------------+
| Layer 1 - Domain Services & HTTP Client (src/services/)                          |
|   auth, orders, payments, invoices, analytics, ai (timeout 30s), uploads         |
|   - Seluruh request via instance terpusat src/services/api.js                   |
|   - Normalisasi VITE_API_BASE_URL, injeksi Bearer JWT, & handler 401             |
+---------------------------------------+------------------------------------------+
                                        | HTTPS / JSON / multipart (upload)
                                        v
                        Backend REST API (/api/v1) + /uploads
```

Prinsip utama frontend:

- **Zero Direct Third-Party AI Calls**: ekstraksi WhatsApp (`FR-06`) selalu melalui `POST /api/v1/ai/extract-order` dengan timeout 30 detik, dipetakan defensif via `src/utils/aiDraftMapper.js`, menyorot kolom kosong/invalid enum, dan menyediakan _manual fallback_ saat AI mengembalikan `503`/timeout.
- **Upload Mockup via Backend API**: `MockupDropzone`/`OrderMockupGallery` hanya memanggil `POST /api/v1/uploads/mockups` (multipart field `files`) melalui `uploads.service.js` + `useMockupUpload.js`. URL `blob:` lokal tidak pernah dikirim; payload order hanya menyimpan `mockup_urls` persisten.
- **Backend-Driven Financial Integrity**: mutasi pembayaran menginvalidasi cache lintas domain (`payments`, `orders`, `invoices`).
- **Normalisasi Error Terpusat**: `src/utils/errorHandler.js` menghasilkan `{ message, code, fieldErrors, status }` agar form dan toast konsisten.

---

## Teknologi yang Digunakan

### Frontend

| Kategori | Teknologi | Versi | Peran |
|---|---|---|---|
| UI Library | **React** | `^19.1.0` | Antarmuka SPA berbasis komponen |
| Build Tool | **Vite** | `^7.0.0` | Dev server, proxy API/uploads, & production bundling |
| Bahasa | **JavaScript (ES2022)** | — | JavaScript murni (tanpa TypeScript), konsisten dengan backend |
| Styling | **Tailwind CSS** | `^4.1.0` | Utility-first CSS dengan konfigurasi CSS-first (`@theme inline`) |
| Komponen UI | **shadcn/ui** (new-york, JS) | — | Primitif aksesibel berbasis Radix UI |
| Ikon | **Lucide React** | `^0.540.0` | Set ikon konsisten lintas halaman |
| HTTP Client | **Axios** | `^1.10.0` | Instance API terpusat + interceptor JWT & `401` |
| Form Handling | **React Hook Form** | `^7.61.0` | Form multi-item (`useFieldArray`), validasi, & autofill draf AI |
| Server State | **TanStack Query** | `^5.83.0` | Caching, fetching, mutation, dan invalidasi data API |
| Routing | **React Router DOM** | `^7.6.0` | Client-side routing + `ProtectedRoute` & `PublicOnlyRoute` |
| Visualisasi | **Recharts** | `^3.1.0` | Grafik tren penjualan & donut distribusi status |
| Notifikasi | **Sonner** | `^2.0.7` | Toast notification global |

Identitas visual: surface bersih (`#F8FAFC` / `#FFFFFF`), aksen Deep Indigo (`#4F46E5`), tipografi `Plus Jakarta Sans` & `JetBrains Mono`, angka finansial dengan `tabular-nums`.

### Backend

| Kategori | Teknologi |
|---|---|
| Runtime | Node.js |
| Framework | Express |
| Database | PostgreSQL (driver `pg`) |
| Validasi | Joi |
| Autentikasi | JWT + bcrypt |
| Pengujian | npm test + Postman collection |

Detail arsitektur, schema, dan keputusan teknis ada di [01-architecture.md](../sevenluck-backend/docs/01-architecture.md), [02-database.md](../sevenluck-backend/docs/02-database.md), dan [08-decisions.md](../sevenluck-backend/docs/08-decisions.md).

---

## Struktur Direktori Proyek

```text
capstone-project-ERP/
├── docs/
│   └── README.md                       # ← dokumentasi terpadu (file ini)
├── sevenluck-frontend/
│   ├── docs/                           # PHASE_0 ... PHASE_4 documentation
│   ├── public/_redirects               # legacy SPA fallback (tidak dipakai di Vercel)
│   ├── vercel.json                     # SPA rewrite /* -> /index.html di Vercel
│   ├── src/
│   │   ├── components/                 # analytics, forms, invoices, layout,
│   │   │                               # orders, payments, shared, tables, ui
│   │   ├── constants/                  # orderOptions, paymentOptions, analyticsOptions
│   │   ├── contexts/                   # AuthContext (sesi, login, logout, event 401)
│   │   ├── hooks/                      # useAuth, useOrders, usePayments, useInvoice,
│   │   │                               # useAnalytics, useAiExtraction, useMockupUpload, useDebounce
│   │   ├── pages/                      # Dashboard, Orders, Payments, Invoices,
│   │   │                               # Analytics, Guide, Login, NotFoundPage
│   │   ├── routes/                     # AppRoutes, ProtectedRoute, PublicOnlyRoute
│   │   ├── services/                   # api, auth, orders, payments, invoices,
│   │   │                               # analytics, ai, uploads
│   │   ├── utils/                      # aiDraftMapper, errorHandler, formatters, dll.
│   │   ├── App.jsx                     # BrowserRouter + AuthProvider + AppRoutes
│   │   ├── main.jsx                    # QueryClientProvider + Toaster
│   │   └── index.css                   # Design token Tailwind v4 & @media print A4
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js                  # alias @, proxy /api & /uploads, manualChunks
└── sevenluck-backend/
    ├── database/setup-local-db.ps1     # Buat DB/role & tulis DATABASE_URL ke .env
    ├── docs/                           # 01-architecture ... 09-postman, CHANGELOG, changes/, postman/
    ├── vercel.json                     # @vercel/node: entry src/server.js
    └── ...                             # Lihat docs/01-architecture.md untuk struktur server
```

---

## Panduan Menjalankan Proyek

### 1. Backend

Prasyarat: **Node.js + npm** dan **PostgreSQL** lokal (atau akses ke database yang sudah dikonfigurasi).

```bash
cd sevenluck-backend
npm install
.\database\setup-local-db.ps1
# atau: .\database\setup-local-db.ps1 -PgAdminPassword '<password_admin>'
npm run migrate
npm run seed
npm run dev
```

- Script setup membuat database/role aplikasi dan menulis `DATABASE_URL` ke `.env`.
- Default server lokal: `http://localhost:5055` (port `5000` dapat terblokir); sesuaikan `PORT` di `.env` bila perlu.
- Base URL API: `/api/v1`.
- Panduan lengkap: [`sevenluck-backend/docs/06-setup.md`](../sevenluck-backend/docs/06-setup.md).

### 2. Frontend

Prasyarat: **Node.js** `20.19+` atau `22.12+` (kebutuhan Vite 7) dan npm. Backend lokal berjalan di port `5055` (atau URL backend publik aktif).

```bash
cd sevenluck-frontend
npm install

# Salin environment variable
cp .env.example .env
# Windows PowerShell: Copy-Item .env.example .env

npm run dev      # http://localhost:5173
```

| Variabel | Wajib | Contoh Lokal | Contoh Production | Keterangan |
|---|---|---|---|---|
| `VITE_API_BASE_URL` | Wajib di production | `http://localhost:5055/api/v1` | `https://<domain-backend>/api/v1` | Base URL REST API; trailing slash dinormalkan otomatis |
| `VITE_ENABLE_MOCKUP_API` | Opsional (default aktif) | `true` | `true` | Aktifkan upload mockup & pengiriman `mockup_urls`; set `false` untuk fallback preview lokal |

Catatan:

- `src/services/api.js` otomatis membersihkan trailing slash dari `VITE_API_BASE_URL`.
- Jika `VITE_API_BASE_URL` dikosongkan saat development, request memakai fallback `/api/v1` yang diteruskan proxy Vite ke `http://localhost:5055`; proxy `/uploads` juga mengarah ke backend yang sama.
- `.env`, `.env.local`, dan `*.local` diabaikan `.gitignore`; jangan simpan kredensial rahasia di environment frontend.
- **Troubleshooting Windows (Rollup)**: jika Smart App Control / WDAC memblokir binary native Rollup, proyek sudah memakai alias WASM resmi (`"rollup": "npm:@rollup/wasm-node@^4.69.2"`) sehingga `npm run dev` dan `npm run build` tetap berjalan.

### 3. Production Build & Deploy

```bash
# Frontend
cd sevenluck-frontend
npm run build     # menghasilkan dist/ (+ chunk vendor terpisah)
npm run preview   # pratinjau build produksi secara lokal
```

Kedua layanan sudah di-deploy di **Vercel**.

**Frontend — Vercel**

| Pengaturan | Nilai |
|---|---|
| **Root directory** | `sevenluck-frontend` |
| **Framework preset** | `Vite` (terdeteksi otomatis) |
| **Build command** | `npm run build` |
| **Build output directory** | `dist` |
| **`NODE_VERSION`** | `22` |
| **Env var** | `VITE_API_BASE_URL=https://<domain-backend-vercel>/api/v1` |
| **Env var (mockup)** | `VITE_ENABLE_MOCKUP_API=true` |
| **SPA fallback** | `vercel.json` → rewrite `/(.*)` ke `/index.html` (menggantikan format `_redirects` lama) |

**Backend — Vercel Serverless**

| Pengaturan | Nilai |
|---|---|
| **Root directory** | `sevenluck-backend` |
| **Entry point** | `src/server.js` via `@vercel/node` (`vercel.json`) |
| **Env var wajib** | `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL` |
| **Storage mockup** | Tabel `uploaded_mockups` di PostgreSQL (`BYTEA`), tidak bergantung filesystem persisten |
| **Export CSV/XLSX** | Dibuat di memory (kompatibel Vercel Serverless) |

URL produksi frontend: **https://erp-sevenluck-apparel.vercel.app**. Pastikan `FRONTEND_URL` di backend Vercel mencantumkan origin tersebut (dan domain preview bila perlu) agar CORS mengizinkan request browser.

---

## Kontrak API (Ringkas)

Semua endpoint diawali `/api/v1`. Kecuali health dan login, endpoint memerlukan header `Authorization: Bearer <token>`.

| Grup | Endpoint |
|---|---|
| Health | `/health`, `/health/database` |
| Auth | `/auth/login`, `/auth/logout`, `/auth/me` |
| Orders | `/orders`, `/orders/:id`, `/orders/:id/status`, `/orders/:id/history` |
| Payments | `/payments`, `/orders/:id/payments`, `/orders/:id/payment-summary` |
| Invoice | `/orders/:id/invoice`, `/invoices/:id` |
| Analytics | `/analytics/summary`, `/analytics/sales-trend`, `/analytics/order-status`, `/analytics/data-quality`, `/analytics/export` (khusus `superadmin`) |
| AI | `/ai/extract-order`, `/ai/logs`, `/ai/logs/:id` |
| Users | `/users`, `/users/:id` (khusus `superadmin`) |
| Master Products | `/master-products`, `/master-products/:id` |
| Uploads | `/uploads/mockups` (multipart `files`) |

Kontrak lengkap, payload, dan response: [`sevenluck-backend/docs/03-api.md`](../sevenluck-backend/docs/03-api.md).

---

## Progres Fase & Modul Frontend

| Fase | Cakupan Modul | Status | Dokumentasi |
|---|---|---|---|
| **Fase 0** | System Foundation, Design System (`0.4A`), App Shell Responsif (`0.4B`), Routing MVP, API Client & penanganan `401` | **Completed** | [`PHASE_0`](../sevenluck-frontend/docs/PHASE_0_DOCUMENTATION.md) |
| **Fase 1** | FR-00 Autentikasi Internal, FR-01 Order Form Multi-Item & `size_breakdown`, FR-02 Order List/Search/Filter/Detail/Status/History & Soft Delete | **Completed** | [`PHASE_1`](../sevenluck-frontend/docs/PHASE_1_DOCUMENTATION.md) |
| **Fase 2** | FR-03 Payment Management (DP/Pelunasan, Pending/Confirmed/Rejected, Anti-Overpayment) & FR-04 Dynamic Invoice Preview & Print PDF A4 | **Completed** | [`PHASE_2`](../sevenluck-frontend/docs/PHASE_2_DOCUMENTATION.md) |
| **Fase 3** | FR-05 Dashboard Visualisasi Penjualan, Integrasi Data Historis DS & Data Quality Indicator, FR-07 Panduan Penggunaan & Audit 4 State UX | **Completed** | [`PHASE_3`](../sevenluck-frontend/docs/PHASE_3_DOCUMENTATION.md) |
| **Fase 4** | FR-06 Ekstraksi Teks Chat WhatsApp Gen AI (Autofill Draft, Highlight Field & Manual Fallback), Production Readiness & Deploy Vercel, Optimasi Bundle & QA Final | **Completed** | [`PHASE_4`](../sevenluck-frontend/docs/PHASE_4_DOCUMENTATION.md) |
| **Enhancement (Partner Feedback)** | Upload Mockup Desain Baju (drag & drop multi-file, preview, lightbox galeri detail, persistensi `mockup_urls`, guard hapus aman saat edit) | **Completed** | [`PHASE_4`](../sevenluck-frontend/docs/PHASE_4_DOCUMENTATION.md) |

---

## Modul & Dokumentasi Teknis Backend

| Dokumen | Isi |
|---|---|
| [CHANGELOG.md](../sevenluck-backend/docs/CHANGELOG.md) | Riwayat seluruh perubahan backend |
| [changes/](../sevenluck-backend/docs/changes/) | Catatan detail per perubahan |
| [01-architecture.md](../sevenluck-backend/docs/01-architecture.md) | Arsitektur dan struktur direktori |
| [02-database.md](../sevenluck-backend/docs/02-database.md) | Schema, relasi, indexing, dan transaksi |
| [03-api.md](../sevenluck-backend/docs/03-api.md) | Kontrak REST API lengkap |
| [04-business-rules.md](../sevenluck-backend/docs/04-business-rules.md) | Aturan bisnis order, status, dan pembayaran |
| [05-integrations.md](../sevenluck-backend/docs/05-integrations.md) | Integrasi Data Science dan Generative AI |
| [06-setup.md](../sevenluck-backend/docs/06-setup.md) | Instalasi, migrasi, seed, dan konfigurasi |
| [07-testing.md](../sevenluck-backend/docs/07-testing.md) | Pengujian yang tersedia dan hasil terakhir |
| [08-decisions.md](../sevenluck-backend/docs/08-decisions.md) | Keputusan teknis & yang perlu dikonfirmasi tim/PIC |
| [09-postman.md](../sevenluck-backend/docs/09-postman.md) | Import collection, urutan request, & persiapan koneksi frontend |

---

## Pengujian

**Backend**

```bash
cd sevenluck-backend
npm test
```

Untuk pengujian manual, import koleksi dan environment dari [`docs/postman/`](../sevenluck-backend/docs/postman/) lalu ikuti [`09-postman.md`](../sevenluck-backend/docs/09-postman.md).

**Frontend**

Matriks QA dan hasil pengujian per fase terdapat pada dokumentasi fase yang bersangkutan, terutama [`PHASE_4_DOCUMENTATION.md`](../sevenluck-frontend/docs/PHASE_4_DOCUMENTATION.md) untuk QA final dan production readiness.

---

## Alur Git Workflow & Konvensi Commit

| Branch | Fungsi | Aturan |
|---|---|---|
| `main` | Branch produksi stabil, terhubung ke deployment produksi Vercel | Dilarang push langsung; wajib via Pull Request terverifikasi dari `stagging` |
| `stagging` | Branch integrasi & staging untuk pengujian gabungan sebelum rilis ke `main` | Seluruh branch fitur/perbaikan digabung ke sini dahulu untuk review & QA |
| `feat/*`, `fix/*`, `docs/*` | Branch kerja harian | Dibuat dari `stagging`, lalu diajukan PR kembali ke `stagging` |

```text
feat/* | fix/* | docs/*  --(PR + Review)-->  stagging  --(QA & Build Check)-->  main
```

Konvensi **Conventional Commits** — format: `<type>(<scope>): <deskripsi singkat>`

| Type | Penggunaan | Contoh |
|---|---|---|
| `feat` | Fitur baru | `feat(ai): integrasikan ekstraksi teks WhatsApp ke CreateOrderPage` |
| `fix` | Perbaikan bug | `fix(api): normalkan trailing slash VITE_API_BASE_URL` |
| `docs` | Perubahan dokumentasi | `docs(phase-4): lengkapi dokumentasi Fase 4 dan finalisasi README` |
| `refactor` | Restrukturisasi kode | `refactor(orders): ekstrak helper highlight field pada OrderForm` |
| `style` | Penyesuaian gaya/format | `style(invoice): rapikan margin cetak A4` |
| `chore` | Konfigurasi, build, tooling | `chore(deploy): tambah vercel.json dan split chunk Vite` |

---

## Aturan Dokumentasi

Setiap perubahan kode wajib:

1. Menambah entri baru di [`sevenluck-backend/docs/CHANGELOG.md`](../sevenluck-backend/docs/CHANGELOG.md).
2. Menambah file catatan perubahan di `sevenluck-backend/docs/changes/` dengan format `YYYY-MM-DD-NNN-nama-perubahan.md`.
3. Memperbarui dokumen modul yang terkait apakah kontrak API, schema database, atau aturan bisnis berubah.
4. Memperbarui dokumentasi fase frontend (`sevenluck-frontend/docs/PHASE_*_DOCUMENTATION.md`) bila perubahan menyentuh fitur/UI.

Dokumen frontend, DS, dan AE dapat ditempatkan di folder `docs/` ini dengan pola penamaan yang sama.

---

## Daftar Dokumentasi Lengkap

**Frontend**

- [Dokumentasi Fase 0](../sevenluck-frontend/docs/PHASE_0_DOCUMENTATION.md) — fondasi, design system, app shell responsif, routing, API client.
- [Dokumentasi Fase 1](../sevenluck-frontend/docs/PHASE_1_DOCUMENTATION.md) — autentikasi, form pesanan multi-item, order management, matriks QA.
- [Dokumentasi Fase 2](../sevenluck-frontend/docs/PHASE_2_DOCUMENTATION.md) — pencatatan & verifikasi pembayaran, integritas keuangan, invoice dinamis, cetak PDF A4.
- [Dokumentasi Fase 3](../sevenluck-frontend/docs/PHASE_3_DOCUMENTATION.md) — dashboard analytics, data quality, panduan penggunaan, audit 4 state UX.
- [Dokumentasi Fase 4](../sevenluck-frontend/docs/PHASE_4_DOCUMENTATION.md) — ekstraksi WhatsApp Gen AI (`FR-06`), upload mockup (partner feedback), manual fallback, deploy Vercel, QA final.
- [Folder dokumentasi frontend](../sevenluck-frontend/docs/) — kelima dokumen fase di atas; README sumber frontend sudah digabung ke file ini.

**Backend**

- [Folder dokumentasi backend](../sevenluck-backend/docs/) — seluruh dokumen teknis, `CHANGELOG.md`, `changes/`, dan `postman/`; README sumber backend sudah digabung ke file ini.
- [Dokumen teknis 01–09](../sevenluck-backend/docs/01-architecture.md) — lihat tabel [Modul & Dokumentasi Teknis Backend](#modul--dokumentasi-teknis-backend).
