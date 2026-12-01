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
| **Status** | Fase 0 selesai — fondasi, design system, app shell, routing, dan API client |
| **Dokumentasi Fase 0** | [`docs/PHASE_0_DOCUMENTATION.md`](docs/PHASE_0_DOCUMENTATION.md) |

> Anggota tim: _isi sesuai daftar resmi tim A26-CS180._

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
| Grafik | **Recharts** | `^3.1.0` | Fondasi visualisasi analytics (Fase 1) |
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

### Menjalankan Bersamaan dengan Backend

Jalankan `sevenluck-backend` terlebih dahulu dengan `PORT=5055`, lalu pastikan `VITE_API_BASE_URL` frontend menunjuk ke `http://localhost:5055/api/v1`. Nilai `PORT` pada `.env` backend dan `VITE_API_BASE_URL` pada `.env` frontend harus sejalan. Saat development, Vite mem-proxy request `/api` ke `http://localhost:5055`, sehingga fallback `/api/v1` juga tetap berfungsi. Pastikan juga `FRONTEND_URL` di backend memuat origin frontend (`http://localhost:5173`) agar CORS lolos. Untuk produksi, `VITE_API_BASE_URL` wajib berisi URL absolut yang dapat diakses publik.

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
│  └─ PHASE_0_DOCUMENTATION.md    # Dokumentasi Fase 0 (design system & app shell)
├─ src/
│  ├─ components/
│  │  ├─ layout/                  # App shell: MainLayout, Sidebar, Topbar
│  │  ├─ shared/                  # Komponen domain yang dapat dipakai ulang
│  │  └─ ui/                      # Primitif shadcn/ui
│  ├─ pages/                      # Halaman per fitur
│  │  ├─ Analytics/
│  │  ├─ Dashboard/
│  │  ├─ Guide/
│  │  ├─ Invoices/
│  │  ├─ Login/
│  │  ├─ Orders/
│  │  ├─ Payments/
│  │  └─ NotFoundPage.jsx
│  ├─ routes/                     # Pohon route & guard
│  ├─ services/                   # Instance Axios terpusat
│  ├─ utils/                      # Formatter, error handler, className helper
│  ├─ App.jsx                     # BrowserRouter
│  ├─ main.jsx                    # Entry point + QueryClientProvider + Toaster
│  └─ index.css                   # Design token Tailwind v4 & utility global
├─ .env.example
├─ components.json                # Konfigurasi shadcn/ui
├─ index.html                     # Font, meta, dan root element
├─ jsconfig.json                  # Alias @/* untuk editor
├─ package.json
└─ vite.config.js                 # Plugin React, Tailwind, alias @
```

| Folder | Tanggung Jawab |
|---|---|
| `src/components/layout/` | Kerangka aplikasi: sidebar desktop, topbar mobile, breadcrumb, dan slot konten. |
| `src/components/shared/` | Komponen reusable lintas halaman: header, empty/error/loading state, modal konfirmasi, badge status. |
| `src/components/ui/` | Primitif UI shadcn/ui: `Badge`, `Button`, `Card`, `Dialog`, `Input`, `Sheet`, `Skeleton`. |
| `src/pages/` | Satu folder per domain fitur, berisi halaman yang dipetakan ke route. |
| `src/routes/` | `AppRoutes` (pohon route) dan `ProtectedRoute` (scaffold guard autentikasi). |
| `src/services/` | `api.js`: instance Axios, penyimpanan token, dan penanganan `401`. |
| `src/utils/` | `formatters.js`, `errorHandler.js`, dan `cn.js`. |
| `src/hooks/` | _Belum dibuat_; akan diisi custom hook data fetching pada Fase 1. |

## Status Implementasi

**Fase 0 (selesai):**

- Fondasi Vite + React 19 + Tailwind CSS v4 + alias `@`.
- Design token light/dark, tipografi Plus Jakarta Sans & JetBrains Mono.
- Primitif UI dan enam komponen shared.
- App shell responsif (sidebar desktop + Sheet mobile) dan breadcrumb dinamis.
- Seluruh route MVP beserta halaman 404.
- API client terpusat, penyimpanan token, dan penanganan sesi `401`.
- Dokumentasi arsitektur dan design system.

**Fase 1 (berikutnya):**

- Autentikasi end-to-end (`AuthContext`, form login, guard route).
- Integrasi data Orders, Payments, Invoices, dan Analytics ke API.
- Form CRUD dengan React Hook Form, tabel data, serta grafik Recharts.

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
- [Dokumentasi Backend](../sevenluck-backend/docs/README.md) — arsitektur, kontrak API, aturan bisnis, dan deployment.
