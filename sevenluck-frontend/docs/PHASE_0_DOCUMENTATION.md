# Dokumentasi Fase 0 — System Foundation & App Shell

**Proyek:** Sevenluck ERP — Frontend  
**Tim:** A26-CS180 — Mitra Sevenluck Apparel  
**Program:** Capstone Project Asah 2026 (Dicoding & GoTo)  
**Cakupan rilis:** Fase 0 — System Foundation, Design System Upgrade **0.4A**, App Shell Refactor **0.4B**  
**Versi aplikasi:** `0.1.0`

---

## 1. Ringkasan Tujuan & Cakupan

Fase 0 membangun fondasi frontend yang konsisten sebelum integrasi data dimulai. Fokusnya bukan fitur bisnis, melainkan kepastian bahwa seluruh halaman berikutnya memiliki bahasa visual, struktur layout, kontrak API, dan komponen dasar yang sama.

### 1.1 Tujuan

1. Menetapkan stack final dan konfigurasi proyek yang dapat dijalankan seluruh anggota tim.
2. Menerapkan design system "Modern Minimalist Business ERP" melalui design token Tailwind CSS v4.
3. Menyediakan komponen reusable untuk kondisi loading, kosong, error, konfirmasi, header halaman, dan status.
4. Membangun app shell responsif (sidebar desktop + navigasi mobile) dengan breadcrumb dinamis.
5. Menyediakan peta routing MVP lengkap beserta halaman 404.
6. Menyediakan API client terpusat dengan penyisipan token dan penanganan sesi `401`.
7. Menyiapkan standar error handling yang seragam antara backend dan frontend.

### 1.2 Cakupan 0.4A — Design System Upgrade

| Item | Implementasi |
|---|---|
| Design token light/dark | `src/index.css` (`:root`, `.dark`, `@theme inline`) |
| Tipografi | Plus Jakarta Sans + JetBrains Mono via `index.html` |
| Primitif UI | `src/components/ui/` — Badge, Button, Card, Dialog, Input, Sheet, Skeleton |
| Komponen shared | `src/components/shared/` — 6 komponen |
| Token status | `StatusBadge` untuk work, payment transaction, order payment, dan deadline |
| Utilitas angka | `.font-mono-num` dengan `tabular-nums` |

### 1.3 Cakupan 0.4B — App Shell Refactor

| Item | Implementasi |
|---|---|
| Layout utama | `MainLayout` dengan slot `<Outlet />` |
| Sidebar desktop | `Sidebar` — sticky, `w-64`, tampil pada `lg` (≥1024px) |
| Navigasi mobile | `Sheet` Radix di `Topbar` — tampil di bawah `lg` |
| Breadcrumb | `Topbar` — pemetaan route ke section/label |
| Struktur navigasi | `navGroups` — Overview, Operations, Analytics, Other |
| Mode cetak | `print:hidden` pada Sidebar/Topbar dan penyesuaian `main` |
| Peta route | `src/routes/AppRoutes.jsx` + `ProtectedRoute` scaffold |
| Halaman 404 | `NotFoundPage` untuk seluruh path tidak dikenal |

### 1.4 Di Luar Cakupan Fase 0

- Autentikasi end-to-end (form login nyata, `AuthContext`, guard route aktif).
- Fetching dan mutasi data ke API pada halaman fitur.
- Form CRUD dengan React Hook Form.
- Grafik analytics dengan Recharts.
- Isi konten invoice dan aksi cetak/PDF.
- Automated test dan lint frontend.

> Halaman fitur pada Fase 0 sengaja berupa _placeholder_ yang sudah memakai app shell dan komponen shared. Integrasi data dilakukan pada Fase 1.

---

## 2. Log Keputusan Arsitektur Frontend

| ID | Keputusan | Alasan Utama | Konsekuensi |
|---|---|---|---|
| ADR-001 | **JavaScript murni** (tanpa TypeScript) | Konsisten dengan backend Express yang juga JavaScript; mengurangi langkah build dan mempercepat kolaborasi tim | Tidak ada static typing; kontrak props dijaga lewat konvensi, JSDoc, dan review |
| ADR-002 | **Axios instance terpusat + interceptor `401`** | Satu sumber untuk `baseURL`, timeout, header, dan token; sesi kedaluwarsa ditangani otomatis | Token disimpan di `localStorage`; redirect terpusat harus menghindari loop |
| ADR-003 | **TanStack Query sebagai server state manager** | Memisahkan server state dari UI state, menyediakan cache, retry, dan invalidasi | `QueryClient` sudah dipasang; query key & hook domain didefinisikan di Fase 1 |
| ADR-004 | **Navigasi MVP tanpa modul Customer Management terpisah** | Data pelanggan melekat pada pesanan (`customer_name`, `customer_contact`, `customer_segment`); menghindari duplikasi modul dan sumber data | Riwayat pelanggan diakses melalui daftar/detail pesanan, bukan CRUD pelanggan |
| ADR-005 | **Tailwind CSS v4 CSS-first + shadcn/ui new-york (JS)** | Token didefinisikan langsung di `index.css`; tidak perlu `tailwind.config.js`; komponen shadcn konsisten dan mudah dikustomisasi | Token kustom wajib didaftarkan pada `@theme inline` agar menjadi utility |
| ADR-006 | **Alias `@` → `src`** | Import ringkas dan stabil saat struktur folder berubah | Alias didaftarkan di `vite.config.js` dan `jsconfig.json` |

### 2.1 Detail ADR-002 — Alur `401`

`src/services/api.js` mengekspor:

- `TOKEN_KEY = 'sevenluck_token'`
- `UNAUTHORIZED_EVENT = 'sevenluck:unauthorized'`
- `getAuthToken()`, `setAuthToken(token)`, `clearAuthToken()`
- instance Axios `api` sebagai default export

Alur ketika respons `401`:

1. Request ke endpoint login (`/auth/login`) **dikecualikan**, agar kegagalan login tidak memicu logout/redirect.
2. `clearAuthToken()` menghapus token dari `localStorage`.
3. Event `sevenluck:unauthorized` di-dispatch satu kali (dijaga flag `isHandlingUnauthorized`) untuk konsumen yang ingin bereaksi.
4. Jika path saat ini bukan `/login`, aplikasi diarahkan dengan `window.location.assign('/login')`.
5. `setAuthToken()` mereset flag agar login berikutnya dapat menangani `401` baru.

### 2.2 Detail ADR-003 — Konfigurasi Query Client

`src/main.jsx` membuat `QueryClient` dengan default:

```js
{
  queries: {
    retry: 1,
    refetchOnWindowFocus: false
  }
}
```

`QueryClientProvider` membungkus `App`, dan `Toaster` Sonner dipasang global (`position="top-right"`, `richColors`, `closeButton`).

---

## 3. Design System — "Modern Minimalist Business ERP"

### 3.1 Prinsip Visual

- **Canvas dingin, surface putih:** latar halaman `#F8FAFC`, kartu `#FFFFFF`.
- **Border tipis, shadow halus:** pemisah utama adalah border `#E2E8F0`, bukan shadow tebal.
- **Satu aksen brand:** Deep Indigo `#4F46E5` untuk aksi utama dan state aktif.
- **Teks obsidian:** `#0F172A` untuk teks utama, `#64748B` untuk teks sekunder.
- **Status tidak boleh bergantung pada warna saja:** setiap badge selalu menampilkan label teks.
- **Angka finansial mudah dipindai:** `tabular-nums` dan font monospace untuk kode/nominal.
- **Fokus terlihat:** ring indigo `#6366F1` pada elemen interaktif.

### 3.2 Tipografi

Font dimuat dari Google Fonts pada `index.html` dan dipetakan melalui `@theme inline` di `src/index.css`.

| Peran | Font | Weight | Token / Implementasi | Pemakaian |
|---|---|---|---|---|
| UI & heading | **Plus Jakarta Sans** | 400, 500, 600, 700 | `--font-sans`; `body { @apply font-sans }` | Judul halaman, label, tombol, teks umum |
| Kode & angka | **JetBrains Mono** | 400, 500, 600 | `--font-mono`; utility `.font-mono-num` | Kode pesanan, nomor invoice, nominal Rupiah |

Aturan angka:

- `body` memakai `font-variant-numeric: tabular-nums` agar lebar digit konsisten.
- `.font-mono-num` menambahkan `font-feature-settings: "tnum" 1, "zero" 1` (angka nol bergaris) untuk kebutuhan finansial.

### 3.3 Palet Warna & Surface Hierarchy

Token didefinisikan di `:root` dan diekspos sebagai utility Tailwind melalui `@theme inline`.

| Token | Nilai (light) | Utility | Pemakaian |
|---|---|---|---|
| `--canvas` / `--background` | `#F8FAFC` | `bg-background`, `bg-canvas` | Latar halaman |
| `--card` / `--popover` | `#FFFFFF` | `bg-card`, `bg-popover` | Surface kartu, dialog, sheet |
| `--foreground` | `#0F172A` | `text-foreground` | Teks utama (Obsidian Slate) |
| `--border` / `--input` | `#E2E8F0` | `border-border`, `border-input` | Garis pemisah, border input |
| `--primary` | `#4F46E5` | `bg-primary`, `text-primary` | Aksen brand Deep Indigo |
| `--primary-hover` | `#4338CA` | `bg-primary-hover` | Hover aksi utama |
| `--secondary` / `--muted` / `--accent` | `#F1F5F9` | `bg-secondary`, `bg-muted` | Surface sekunder, hover netral |
| `--muted-foreground` | `#64748B` | `text-muted-foreground` | Teks sekunder |
| `--destructive` | `#E11D48` | `bg-destructive` | Aksi destruktif dan error |
| `--ring` | `#6366F1` | `ring-ring` | Focus ring |
| `--chart-1` … `--chart-5` | `#4F46E5`, `#0EA5E9`, `#10B981`, `#F59E0B`, `#F43F5E` | `bg-chart-*` | Palet grafik analytics |
| `--sidebar` | `#FFFFFF` | `bg-sidebar` | Surface sidebar |
| `--sidebar-accent` | `#F1F5F9` | `bg-sidebar-accent` | Hover item sidebar |

**Radius & shadow:**

- `--radius: 0.625rem` (10px), dengan turunan `radius-sm`, `radius-md`, `radius-lg`, `radius-xl`.
- `--shadow-sm: 0 1px 2px rgb(15 23 42 / 0.04)` — shadow tipis; komponen juga memakai utility `shadow-xs`.

**Dark mode:**

- Varian didefinisikan via `@custom-variant dark (&:is(.dark *))`.
- Override `.dark` mencakup background `#0F172A`, card `#1E293B`, primary `#6366F1`, border transparan `rgb(148 163 184 / 0.18)`.
- Fase 0 belum menyediakan toggle tema; kelas `.dark` belum diaktifkan oleh UI.

### 3.4 Tabel Token `StatusBadge`

Komponen: `src/components/shared/StatusBadge.jsx`  
Prop utama: `type`, `status`, `showIcon` (default `true`), `className`.

Aturan: **label teks selalu tampil**. Jika `showIcon` aktif, badge menampilkan titik 6px atau ikon khusus (deadline). Warna kelas mengikuti Tailwind (`border` / `bg` / `text`).

#### A. Work Status — `type="work"`

| Status | Border | Background | Teks | Indikator |
|---|---|---|---|---|
| `Baru` | `border-blue-200` | `bg-blue-50` | `text-blue-700` | Titik `bg-blue-500` |
| `Diproses` | `border-amber-200` | `bg-amber-50` | `text-amber-700` | Titik `bg-amber-500` |
| `Selesai` | `border-emerald-200` | `bg-emerald-50` | `text-emerald-700` | Titik `bg-emerald-500` |

#### B. Payment Transaction Status — `type="payment_tx"`

| Status | Border | Background | Teks | Indikator |
|---|---|---|---|---|
| `Pending` | `border-amber-200` | `bg-amber-50` | `text-amber-700` | Titik `bg-amber-500` |
| `Confirmed` | `border-emerald-200` | `bg-emerald-50` | `text-emerald-700` | Titik `bg-emerald-500` |
| `Rejected` | `border-rose-200` | `bg-rose-50` | `text-rose-700` | Titik `bg-rose-500` |

#### C. Order Payment Status — `type="payment_order"`

| Status | Border | Background | Teks | Indikator |
|---|---|---|---|---|
| `Belum Bayar` | `border-rose-200` | `bg-rose-50` | `text-rose-700` | Titik `bg-rose-500` |
| `DP` | `border-amber-200` | `bg-amber-50` | `text-amber-700` | Titik `bg-amber-500` |
| `Lunas` | `border-emerald-200` | `bg-emerald-50` | `text-emerald-700` | Titik `bg-emerald-500` |

> Catatan implementasi: `Belum Bayar` memakai `bg-rose-50` agar konsisten dengan `border-rose-200` dan `text-rose-700` (status berisiko lainnya).

#### D. Deadline Warning — `type="deadline"`

| Status | Border | Background | Teks | Indikator |
|---|---|---|---|---|
| `Mendekati Deadline` | `border-rose-200` | `bg-rose-50` | `text-rose-700` | Ikon `Clock` |
| `Terlambat` | `border-rose-200` | `bg-rose-50` | `text-rose-700` | Ikon `AlertTriangle` |
| `Aman` | `border-emerald-200` | `bg-emerald-50` | `text-emerald-700` | Titik `bg-emerald-500` |

**Fallback status tidak dikenal:** border `border-slate-200`, background `bg-slate-50`, teks `text-slate-600`, titik `bg-slate-400`. Label yang ditampilkan adalah nilai status asli yang sudah di-`trim`.

---

## 4. Inventaris Reusable Shared Components

Lokasi: `src/components/shared/`. Seluruh komponen memakai `cn()` dari `src/utils/cn.js` (clsx + tailwind-merge).

### 4.1 `PageHeader.jsx`

Header halaman responsif: judul, deskripsi, dan slot aksi.

| Prop | Tipe | Default | Keterangan |
|---|---|---|---|
| `title` | `ReactNode` | — (wajib) | Judul halaman (`h1`) |
| `description` | `string` | `undefined` | Deskripsi di bawah judul |
| `action` | `ReactNode` | `undefined` | Slot tombol/aksi di kanan |
| `className` | `string` | `undefined` | Kelas wrapper |
| `titleClassName` | `string` | `undefined` | Kelas judul |
| `descriptionClassName` | `string` | `undefined` | Kelas deskripsi |
| `actionClassName` | `string` | `undefined` | Kelas slot aksi |

Layout: `flex-col` di mobile, `sm:flex-row` dengan `justify-between`; teks memakai `min-w-0 flex-1` agar tidak terlipat per huruf.

### 4.2 `EmptyState.jsx`

Tampilan data kosong.

| Prop | Tipe | Default | Keterangan |
|---|---|---|---|
| `icon` | `Component` \| `ReactElement` | `Inbox` (Lucide) | Ikon komponen atau elemen React |
| `title` | `string` | `"Belum ada data"` | Judul utama |
| `description` | `string` | `"Data yang Anda cari belum tersedia. Silakan coba lagi nanti."` | Penjelasan |
| `action` | `ReactNode` | `undefined` | Slot aksi opsional |
| `className` | `string` | `undefined` | Kelas wrapper |

### 4.3 `ErrorState.jsx`

Fallback saat fetching gagal, dengan aksen rose.

| Prop | Tipe | Default | Keterangan |
|---|---|---|---|
| `title` | `string` | `"Gagal memuat data"` | Judul error |
| `message` | `string` | `"Terjadi kesalahan saat memuat data. Silakan coba lagi."` | Pesan error |
| `onRetry` | `() => void` | `undefined` | Jika diisi, tombol "Coba Lagi" tampil |
| `isRetrying` | `boolean` | `false` | Menonaktifkan tombol dan memutar ikon |
| `className` | `string` | `undefined` | Kelas wrapper |

Wrapper memakai `role="alert"`.

### 4.4 `LoadingSkeleton.jsx`

Skeleton loader dengan tiga preset.

| Prop | Tipe | Default | Keterangan |
|---|---|---|---|
| `preset` | `"table"` \| `"cards"` \| `"detail"` | `"table"` | Preset layout skeleton; nilai tak dikenal jatuh ke `table` |
| `className` | `string` | `undefined` | Kelas wrapper |

Wrapper memakai `role="status"`, `aria-live="polite"`, `aria-busy="true"`, dan teks `sr-only` "Memuat data...".

### 4.5 `ConfirmModal.jsx`

Dialog konfirmasi aksi sensitif, dibangun di atas `Dialog` (Radix).

| Prop | Tipe | Default | Keterangan |
|---|---|---|---|
| `open` | `boolean` | — | Status dialog |
| `onOpenChange` | `(open: boolean) => void` | — | Handler perubahan status |
| `title` | `string` | `"Konfirmasi tindakan"` | Judul dialog |
| `description` | `string` | `"Apakah Anda yakin ingin melanjutkan tindakan ini?"` | Deskripsi |
| `confirmText` | `string` | `"Konfirmasi"` | Label tombol utama |
| `cancelText` | `string` | `"Batal"` | Label tombol batal |
| `variant` | `"default"` \| `"destructive"` | `"default"` | Menampilkan ikon `AlertTriangle` dan tombol destruktif |
| `isLoading` | `boolean` | `false` | Menonaktifkan tombol dan menampilkan `Loader2` |
| `onConfirm` | `() => void` | — | Aksi saat dikonfirmasi |

### 4.6 `StatusBadge.jsx`

Badge status berbentuk pill.

| Prop | Tipe | Default | Keterangan |
|---|---|---|---|
| `type` | `"work"` \| `"payment_tx"` \| `"payment_order"` \| `"deadline"` | `"work"` | Kelompok token status |
| `status` | `string` | — | Nilai status; di-`trim` sebelum dicocokkan |
| `showIcon` | `boolean` | `true` | Menampilkan titik atau ikon |
| `className` | `string` | `undefined` | Kelas tambahan |

### 4.7 Primitif UI (`src/components/ui/`)

| File | Ekspor | Catatan |
|---|---|---|
| `badge.jsx` | `Badge`, `badgeVariants` | Varian default/secondary/destructive/outline |
| `button.jsx` | `Button`, `buttonVariants` | Varian default/destructive/outline/secondary/ghost/link; ukuran default/sm/lg/icon; mendukung `asChild` |
| `card.jsx` | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter` | Surface `rounded-xl` |
| `dialog.jsx` | `Dialog`, `DialogClose`, `DialogContent`, `DialogDescription`, `DialogFooter`, `DialogHeader`, `DialogOverlay`, `DialogPortal`, `DialogTitle`, `DialogTrigger` | Berbasis Radix Dialog |
| `input.jsx` | `Input` | Fokus indigo, border `slate-200` |
| `sheet.jsx` | `Sheet`, `SheetTrigger`, `SheetClose`, `SheetContent`, `SheetHeader`, `SheetFooter`, `SheetTitle`, `SheetDescription` | Berbasis Radix Dialog; sisi `top`/`bottom`/`left`/`right` |
| `skeleton.jsx` | `Skeleton` | `animate-pulse` + `bg-slate-200/80` |

---

## 5. Peta Routing & App Shell

### 5.1 Tabel Route

Didefinisikan di `src/routes/AppRoutes.jsx`.

| Path | Komponen | Layout | Guard | Breadcrumb (Topbar) | Status Fase 0 |
|---|---|---|---|---|---|
| `/login` | `LoginPage` | Tanpa app shell | Publik | — | Placeholder |
| `/` | `Navigate` → `/dashboard` | `MainLayout` | `ProtectedRoute` | — | Redirect |
| `/dashboard` | `DashboardPage` | `MainLayout` | `ProtectedRoute` | Overview / Dashboard | Kartu statis |
| `/orders` | `OrdersPage` | `MainLayout` | `ProtectedRoute` | Operations / Orders | UI filter, data placeholder |
| `/orders/new` | `CreateOrderPage` | `MainLayout` | `ProtectedRoute` | Operations / Pesanan Baru | Placeholder |
| `/orders/:id` | `OrderDetailPage` | `MainLayout` | `ProtectedRoute` | Operations / Detail Pesanan | Placeholder |
| `/payments` | `PaymentsPage` | `MainLayout` | `ProtectedRoute` | Operations / Payments | Placeholder |
| `/invoices` | `InvoicesPage` | `MainLayout` | `ProtectedRoute` | Operations / Invoices | Placeholder |
| `/invoices/:orderId` | `InvoicePreviewPage` | `MainLayout` | `ProtectedRoute` | Operations / Pratinjau Invoice | Placeholder + aturan print |
| `/analytics` | `AnalyticsPage` | `MainLayout` | `ProtectedRoute` | Analytics / Sales Analytics | Placeholder |
| `/guide` | `GuidePage` | `MainLayout` | `ProtectedRoute` | Other / User Guide | Placeholder |
| `*` | `NotFoundPage` | Tanpa app shell | Publik | Fallback: Sevenluck / ERP | Halaman 404 |

`ProtectedRoute` saat ini hanya merender `<Outlet />` (scaffold). Penegakan autentikasi dan redirect ke `/login` dijadwalkan pada Fase 1.

### 5.2 Struktur Navigasi Sidebar

Didefinisikan sebagai `navGroups` di `src/components/layout/Sidebar.jsx`.

| Grup | Item | Path |
|---|---|---|
| OVERVIEW | Dashboard | `/dashboard` |
| OPERATIONS | Orders | `/orders` |
| OPERATIONS | Payments | `/payments` |
| OPERATIONS | Invoices | `/invoices` |
| ANALYTICS | Sales Analytics | `/analytics` |
| OTHER | User Guide | `/guide` |

Footer sidebar menampilkan identitas "PIC Sevenluck / Sevenluck Apparel" dan tombol **Logout** yang memanggil `clearAuthToken()` lalu navigasi ke `/login`. Tidak ada menu Customer Management terpisah (sesuai ADR-004).

### 5.3 Perilaku App Shell

- **`MainLayout`**: `flex min-h-screen`; sidebar di kiri, kolom konten `flex-1 min-w-0`; `<main>` dibatasi `max-w-[1440px]` dengan padding `px-4 sm:px-6 lg:px-8`.
- **`Sidebar`**: `<aside>` sticky `h-screen w-64`, hanya tampil pada `lg:flex`.
- **`SidebarNav`**: dipakai ulang oleh sidebar desktop dan `Sheet` mobile. Menerima prop `onClose` dan `className`.
- **`Topbar`**: tinggi `h-16`, `sticky top-0`, latar `bg-white/85` + `backdrop-blur-md`.
- **Breadcrumb**: dihitung dari `location.pathname` melalui regex `ROUTE_CRUMBS`; section disembunyikan di bawah `sm`, label selalu tampil dengan `truncate`.
- **Tanggal hari ini**: format `id-ID` (`weekday`, `day`, `month`, `year`), tampil mulai `md`.
- **Profil**: avatar "PS" selalu tampil; nama/peran tampil mulai `sm`.
- **Sheet mobile**: lebar `w-[280px] max-w-[85vw]`, `side="left"`, judul `sr-only` untuk aksesibilitas.

### 5.4 Dukungan Responsif

Target verifikasi: **360px (mobile), 768px (tablet), 1280px (desktop)**. Tailwind breakpoint yang relevan: `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px.

| Viewport | Sidebar | Topbar | Grid konten |
|---|---|---|---|
| **360px** | Tersembunyi; dibuka lewat tombol hamburger (`Sheet`) | Hamburger + breadcrumb + avatar; tanggal dan teks profil disembunyikan | Satu kolom (`grid-cols-1`) |
| **768px** | Masih tersembunyi (sheet) | Breadcrumb menampilkan section; tanggal mulai tampil pada `md` | Dua kolom pada `sm` (`sm:grid-cols-2`) |
| **1280px** | Tampil permanen (`lg:flex`, `w-64`) | Breadcrumb, tanggal, dan profil lengkap | Tiga kolom pada `xl` (`xl:grid-cols-3`), konten maksimal 1440px |

### 5.5 Aturan Cetak Invoice

| Elemen | Kelas | Efek |
|---|---|---|
| `Sidebar` | `print:hidden` | Sidebar tidak tercetak |
| `Topbar` | `print:hidden` | Topbar tidak tercetak |
| `<main>` | `print:max-w-none print:bg-white print:p-0` | Konten memenuhi halaman, latar putih, tanpa padding layar |
| `Card` invoice | `print:shadow-none` | Shadow dihilangkan saat cetak |

Isi invoice masih placeholder pada Fase 0; aturan cetak sudah disiapkan agar konten final dapat langsung dicetak.

---

## 6. Standar Kontrak Response & Error Handling

### 6.1 Bentuk Response Backend

**Sukses:**

```json
{
  "status": "success",
  "message": "Pesanan berhasil diambil.",
  "data": {},
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "total_pages": 3
  }
}
```

**Error:**

```json
{
  "status": "error",
  "code": "VALIDATION_ERROR",
  "message": "Data yang dikirim tidak valid.",
  "errors": [
    { "field": "deadline_date", "message": "Deadline tidak boleh lebih awal dari tanggal pesanan." }
  ]
}
```

Frontend mengakses payload melalui `response.data` milik Axios; data bisnis berada di `response.data.data`.

### 6.2 API Client — `src/services/api.js`

| Konfigurasi | Nilai |
|---|---|
| `baseURL` | `import.meta.env.VITE_API_BASE_URL` \|\| `/api/v1` |
| `timeout` | `15000` ms |
| Header default | `Content-Type: application/json` |
| Penyimpanan token | `localStorage` key `sevenluck_token` |
| Event sesi | `sevenluck:unauthorized` |
| Dev proxy Vite | `/api` → `http://localhost:5055` (`changeOrigin: true`) |
| `VITE_API_BASE_URL` (`.env.example`) | `http://localhost:5055/api/v1` |

**Dev proxy:** `server.proxy` di `vite.config.js` meneruskan setiap request `/api` dari dev server Vite ke backend `http://localhost:5055`, sehingga fallback `baseURL` `/api/v1` tetap berfungsi tanpa konfigurasi tambahan. Proxy hanya berlaku saat `npm run dev`; build produksi memerlukan `VITE_API_BASE_URL` absolut.

**Request interceptor:** menyisipkan `Authorization: Bearer <token>` bila token tersedia.

**Response interceptor:** menangani `401` sesuai alur ADR-002; error lain diteruskan sebagai `Promise.reject`.

### 6.3 Normalisasi Error — `src/utils/errorHandler.js`

`parseApiError(error)` mengembalikan objek seragam:

```js
{
  message: string,
  code: string,
  fieldErrors: { [field: string]: string },
  status: number
}
```

| Kondisi | `code` | `message` |
|---|---|---|
| Timeout (`ECONNABORTED` / pesan mengandung "timeout") | `TIMEOUT` | `"Server terlalu lama merespons. Silakan coba lagi."` |
| Tidak ada koneksi / tanpa respons | `NETWORK_ERROR` | `"Tidak dapat terhubung ke server. Periksa koneksi internet Anda."` |
| `400` | `VALIDATION_ERROR` | `"Permintaan tidak valid. Periksa kembali data yang Anda kirim."` |
| `401` | `UNAUTHORIZED` | `"Sesi Anda telah berakhir. Silakan login kembali."` |
| `403` | `FORBIDDEN` | `"Anda tidak memiliki akses untuk melakukan ini."` |
| `404` | `NOT_FOUND` | `"Data yang Anda cari tidak ditemukan."` |
| `409` | `CONFLICT` | `"Data dengan nilai yang sama sudah ada."` |
| `422` | `BUSINESS_RULE_VIOLATION` | `"Aturan bisnis tidak terpenuhi. Periksa kembali input Anda."` |
| `500` | `INTERNAL_SERVER_ERROR` | `"Terjadi kesalahan pada server. Silakan coba beberapa saat lagi."` |
| `503` | `SERVICE_UNAVAILABLE` | `"Layanan sedang tidak tersedia. Silakan coba beberapa saat lagi."` |

Prioritas nilai: `data.code` / `data.message` dari backend, lalu fallback tabel status, lalu pesan umum. `fieldErrors` dibentuk dari array `data.errors` (`{ field, message }`).

### 6.4 Formatter Pendukung — `src/utils/formatters.js`

| Fungsi | Contoh Input → Output | Catatan |
|---|---|---|
| `formatRupiah(amount)` | `1500000` → `Rp1.500.000` | Format `id-ID`, pembulatan integer |
| `formatDate(isoDate)` | `"2026-11-30"` → `"30 Nov 2026"` | Fallback `—` bila tidak valid |
| `formatDateInput(date)` | `Date` → `"2026-11-30"` | Untuk `input type="date"` |
| `isNearDeadline(deadline, workStatus)` | `true` bila sisa ≤ 2 hari | `false` untuk status `Selesai` |

---

## 7. Checklist Verifikasi Fase 0

### 7.1 Cara Verifikasi Lokal

```bash
npm install
npm run build
npm run dev
```

Buka `http://localhost:5173`, lalu periksa route dan perilaku responsif di 360px, 768px, dan 1280px.

### 7.2 Fondasi Proyek

- [x] `package.json` memuat stack final dan script `dev`, `build`, `preview`.
- [x] Alias `@` → `src` terdaftar di `vite.config.js` dan `jsconfig.json`.
- [x] `QueryClientProvider` dan `Toaster` Sonner terpasang di `main.jsx`.
- [x] `BrowserRouter` membungkus seluruh route di `App.jsx`.
- [x] Hanya modul berawalan `VITE_` yang dipakai untuk konfigurasi publik.

### 7.3 Design System (0.4A)

- [x] Token light & dark tersedia di `src/index.css`.
- [x] Token terdaftar pada `@theme inline` sehingga menjadi utility Tailwind.
- [x] Plus Jakarta Sans dan JetBrains Mono dimuat dari Google Fonts.
- [x] `tabular-nums` aktif pada `body` dan utility `.font-mono-num` tersedia.
- [x] Tujuh primitif UI tersedia di `src/components/ui/`.
- [x] Enam komponen shared tersedia dan menerima props terdokumentasi.
- [x] Pemetaan `StatusBadge` mencakup work, payment transaction, order payment, dan deadline.
- [x] Setiap status selalu menampilkan label teks, bukan hanya warna.

### 7.4 App Shell & Routing (0.4B)

- [x] `MainLayout` memakai `<Outlet />` dan membatasi lebar konten 1440px.
- [x] Sidebar desktop tampil pada `lg` dan sticky.
- [x] Navigasi mobile memakai `Sheet` dan menutup otomatis setelah navigasi.
- [x] Breadcrumb dinamis mencakup seluruh route MVP dengan fallback.
- [x] Seluruh route pada tabel 5.1 terdaftar, termasuk redirect `/` dan halaman 404.
- [x] Sidebar dan Topbar memakai `print:hidden`; `main` menyesuaikan mode cetak.
- [x] Layout tidak overflow horizontal pada 360px (`overflow-x-hidden`, `min-w-0`).

### 7.5 API Client & Error Handling

- [x] Instance Axios terpusat dengan `baseURL`, timeout, dan header JSON.
- [x] Token disisipkan otomatis melalui request interceptor.
- [x] `401` menghapus token dan mengarahkan ke `/login` tanpa loop.
- [x] Endpoint `/auth/login` dikecualikan dari logout otomatis.
- [x] `parseApiError` menyeragamkan error jaringan, timeout, dan HTTP.
- [x] `fieldErrors` siap dipetakan ke error per field form.
- [x] `.env.example` memakai `http://localhost:5055/api/v1` (selaras dengan `PORT` backend).
- [x] `server.proxy` Vite meneruskan `/api` ke `http://localhost:5055` pada mode development.
- [x] `jsconfig.json` lolos pemeriksaan konfigurasi TypeScript tanpa diagnostik (tanpa `baseUrl` deprecated).
- [x] `npm run build` berhasil menghasilkan `dist/` tanpa error.

### 7.6 Handoff ke Fase 1

- [ ] `AuthContext` + form login nyata + guard route aktif.
- [ ] Integrasi daftar/detail pesanan, pembayaran, invoice, dan analytics ke API.
- [ ] Query key & custom hook TanStack Query per domain.
- [ ] Form CRUD dengan React Hook Form dan validasi field dari `parseApiError`.
- [ ] Grafik Recharts pada halaman Analytics.
- [ ] Konten invoice final + aksi cetak/PDF.
- [ ] Tetapkan `VITE_API_BASE_URL` absolut produksi saat deployment (dev proxy Vite hanya untuk lokal).
- [ ] Lint, formatter, dan automated test frontend.

### 7.7 Catatan Review untuk Mentor & Tim Backend

1. **Kontrak API sudah selaras** dengan bentuk response backend: `status`, `message`, `data`, `meta`, serta `code`/`errors` pada error.
2. **Port lokal disepakati `5055`**: `.env.example` frontend, `server.proxy` Vite, dan `PORT` backend memakai `5055`. Pastikan backend benar-benar berjalan pada port tersebut.
3. **CORS**: `FRONTEND_URL` backend harus memuat origin frontend (`http://localhost:5173`) untuk pengembangan lokal.
4. **Guard route masih scaffold**; jangan menganggap halaman sudah terproteksi sampai Fase 1 selesai.
5. **Proxy Vite sudah tersedia untuk development**: `/api` diteruskan ke `http://localhost:5055`. Pada build produksi, `VITE_API_BASE_URL` harus diisi URL absolut karena proxy dev tidak ikut ter-bundle.
6. **Folder `src/hooks/` belum dibuat** meskipun sudah terdaftar sebagai alias di `components.json`.
7. **React Hook Form dan Recharts** sudah terpasang sebagai fondasi, tetapi belum dipakai pada Fase 0.

---

## 8. Referensi Berkas

| Kebutuhan | Berkas |
|---|---|
| Entry point | `src/main.jsx`, `src/App.jsx` |
| Design token & global CSS | `src/index.css` |
| API client | `src/services/api.js` |
| Error handling | `src/utils/errorHandler.js` |
| Formatter | `src/utils/formatters.js` |
| App shell | `src/components/layout/MainLayout.jsx`, `Sidebar.jsx`, `Topbar.jsx` |
| Shared components | `src/components/shared/*.jsx` |
| Primitif UI | `src/components/ui/*.jsx` |
| Routing | `src/routes/AppRoutes.jsx`, `src/routes/ProtectedRoute.jsx` |
| Konfigurasi | `package.json`, `vite.config.js`, `jsconfig.json`, `components.json`, `.env.example` |
| Kontrak API backend | `../sevenluck-backend/docs/03-api.md` |
| Aturan bisnis backend | `../sevenluck-backend/docs/04-business-rules.md` |
