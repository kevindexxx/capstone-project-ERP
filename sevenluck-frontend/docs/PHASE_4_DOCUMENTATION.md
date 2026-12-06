# Dokumentasi Fase 4 — Ekstraksi Chat WhatsApp Gen AI, Production Readiness & QA Final

> **Proyek**: Sevenluck ERP — Frontend  
> **Tim**: A26-CS180 — Capstone Project Asah 2026 (Dicoding & GoTo)  
> **Mitra**: Sevenluck Apparel  
> **Ruang lingkup dokumen**: Implementasi frontend Fase 4 pada `sevenluck-frontend/` mencakup **FR-06 Ekstraksi Teks WhatsApp Gen AI** (4.1–4.3), **Production Readiness & Konfigurasi Cloudflare Pages** (4.4), serta **QA Final & Compliance Audit**.  
> **Tanggal dokumentasi**: 6 Desember 2026

---

## Daftar Isi

1. [Ringkasan Cakupan Fase 4](#1-ringkasan-cakupan-fase-4)
2. [Peta Integrasi API AI Aktual](#2-peta-integrasi-api-ai-aktual)
3. [Dokumentasi Mekanisme Manual Fallback](#3-dokumentasi-mekanisme-manual-fallback)
4. [Konfigurasi Deployment Cloudflare Pages](#4-konfigurasi-deployment-cloudflare-pages)
5. [Matriks Pengujian QA Final](#5-matriks-pengujian-qa-final)
6. [Audit Compliance & Kesiapan Produksi](#6-audit-compliance--kesiapan-produksi)
7. [Referensi File Aktual Fase 4](#7-referensi-file-aktual-fase-4)

---

## 1. Ringkasan Cakupan Fase 4

Fase 4 menutup seluruh rangkaian pengembangan MVP **Sevenluck ERP** dengan menambahkan fitur tambahan **Generative AI (FR-06)** sebagai alat bantu pengisian draf pesanan dari teks percakapan WhatsApp, menyiapkan artefak deployment **Cloudflare Pages**, mengoptimalkan bundle produksi, serta menyusun audit QA final lintas modul.

### 1.1 Matriks Cakupan

| Sub-Fase | Kebutuhan PRD / Operasional | Status Implementasi | Bukti Implementasi Utama |
|---|---|---|---|
| **4.1** | Lapisan integrasi API AI 3-layer (`api.js` → `ai.service.js` → `useAiExtraction.js`), pemetaan defensif `aiDraftMapper.js`, override timeout 30 detik, klasifikasi error layanan AI | **Completed** | `src/services/ai.service.js`, `src/utils/aiDraftMapper.js`, `src/hooks/useAiExtraction.js` |
| **4.2** | Panel UI collapsible ekstraksi teks WhatsApp (`Asisten AI (Opsional)`), contoh chat, counter karakter, state loading/sukses/missing fields, dan manual fallback non-blocking | **Completed** | `src/components/orders/WhatsAppExtractPanel.jsx` |
| **4.3** | Integrasi autofill draf AI ke `OrderForm` & `CreateOrderPage`, highlight amber field kosong + auto-clear saat diisi, banner konfirmasi draf, pengiriman `source_ai_log_id`, serta nol regresi mode manual & edit | **Completed** | `src/components/forms/OrderForm.jsx`, `src/pages/Orders/CreateOrderPage.jsx` |
| **4.4** | Kesiapan produksi & Cloudflare Pages: `public/_redirects`, normalisasi `VITE_API_BASE_URL` + peringatan production, `.env.example`, kebersihan `console.log`, `index.html`, dan code-splitting `manualChunks` | **Completed** | `public/_redirects`, `src/services/api.js`, `.env.example`, `index.html`, `vite.config.js` |
| **QA & Audit** | Matriks uji `TC-AI-01..04`, regresi lintas modul FR-00 s.d. FR-07, audit responsif (`375px`/`768px`/`1280px`), cetak PDF A4, dan build produksi 0 error / 0 warning | **Completed** (statis & build); E2E live menunggu backend + layanan AI aktif | `docs/PHASE_4_DOCUMENTATION.md`, `dist/` |

### 1.2 Prinsip Bisnis FR-06 yang Ditegakkan

1. **Draft-Only (Human-in-the-Loop)**: Hasil ekstraksi AI hanya mengisi formulir sebagai draf. Sistem **tidak pernah** menyimpan pesanan ke database secara otomatis sebelum PIC memeriksa dan menekan tombol **Simpan Pesanan**.
2. **Backend-Only AI Proxy**: Frontend **tidak pernah** memanggil layanan LLM/AI pihak ketiga secara langsung. Seluruh komunikasi berjalan melalui `POST /api/v1/ai/extract-order` dengan otorisasi Bearer JWT.
3. **Zero-Blocking Manual Fallback**: Kegagalan layanan AI (`503`, `502`, `504`, timeout, atau gangguan jaringan) tidak menghambat operasional pencatatan pesanan manual.
4. **Nol Regresi Mode Manual & Edit**: `CreateOrderPage` tanpa memakai panel AI berjalan identik dengan Fase 1, dan `EditOrderPage` tidak menampilkan panel AI maupun mengirim field referensi AI.

---

## 2. Peta Integrasi API AI Aktual

### 2.1 Arsitektur 3 Lapis Frontend

```text
WhatsAppExtractPanel.jsx + CreateOrderPage.jsx + OrderForm.jsx   (Presentation / UI)
        │
        ▼
src/hooks/useAiExtraction.js                                     (Server State — TanStack Query useMutation)
        │  └─ classifyAiExtractionError() -> { isServiceUnavailable, isTimeout, isValidationError, ... }
        ▼
src/services/ai.service.js                                       (Domain Service — timeout: 30000 ms)
        │
        ▼
src/services/api.js                                              (Axios Client — Bearer JWT & 401 handler)
        │
        ▼
POST /api/v1/ai/extract-order                                    (Backend Express -> External AI Service)
```

### 2.2 Kontrak Endpoint `POST /api/v1/ai/extract-order`

| Item | Detail Aktual | Referensi Kode |
|---|---|---|
| **Method & Path** | `POST /ai/extract-order` (relatif terhadap `API_BASE_URL` `/api/v1`) | `src/services/ai.service.js` |
| **Autentikasi** | Header `Authorization: Bearer <token>` otomatis via request interceptor | `src/services/api.js` |
| **Timeout Khusus** | **`30000` ms (30 detik)** (`AI_EXTRACT_TIMEOUT_MS`), meng-override timeout global 15 detik agar pemrosesan LLM tidak cepat terputus | `src/services/ai.service.js` |
| **Request Payload** | `{ "raw_text": "<teks percakapan WhatsApp>" }` | `extractOrderFromText(rawText)` |
| **Batas Panjang Input** | Minimal **10 karakter** (`AI_RAW_TEXT_MIN_LENGTH`), maksimal **10.000 karakter** (`AI_RAW_TEXT_MAX_LENGTH`) | `src/services/ai.service.js`, `WhatsAppExtractPanel.jsx` |
| **Response Sukses (200)** | `{ status: "success", message, data: { ai_log_id, extracted_draft, needs_review }, meta: null }` | `WhatsAppExtractPanel.jsx` |
| **Response Validasi (400)** | `{ status: "error", code: "VALIDATION_ERROR", message, errors: [{ field: "raw_text", message }] }` | `classifyAiExtractionError` |
| **Response Layanan Tidak Tersedia (503)** | `{ status: "error", code: "AI_SERVICE_UNAVAILABLE" \| "AI_INVALID_RESPONSE", message }` | `classifyAiExtractionError` |

### 2.3 Pemetaan Defensif (`src/utils/aiDraftMapper.js`)

Fungsi `mapAiDraftToOrderForm(extractedDraft, missingFields)` mengubah `data.extracted_draft` menjadi `{ formValues, highlightedFields }` yang kompatibel 1-ke-1 dengan `OrderForm.jsx`:

1. **Validasi Enum Ketat**: Nilai `customer_segment`, `order_channel`, `delivery_method`, dan `items[].material_source` divalidasi terhadap konstanta resmi di `src/constants/orderOptions.js` (`CUSTOMER_SEGMENTS`, `ORDER_CHANNELS`, `DELIVERY_METHODS`, `MATERIAL_SOURCES`). Apabila AI mengembalikan `null`, string kosong, atau nilai di luar enum, nilainya diset `""` dan nama field otomatis dimasukkan ke `highlightedFields`.
2. **Keamanan Nilai Numerik**:
   - `quantity` hanya menerima bilangan bulat `>= 1`; nilai `null`, `0`, negatif, atau `NaN` diubah ke `""` dan ditandai pada `highlightedFields`.
   - `unit_price` hanya menerima angka finite `>= 0` (dibulatkan 2 desimal); nilai tidak valid diubah ke `""` dan ditandai pada `highlightedFields`.
3. **Tanggal & `size_breakdown`**:
   - `deadline_date` divalidasi format tanggal kalender `YYYY-MM-DD`; bila tidak valid/kosong diset `""` dan masuk `highlightedFields`. `order_date` default ke tanggal hari ini (`formatDateInput(new Date())`).
   - `size_breakdown` diparsing aman (objek atau JSON string), hanya mempertahankan ukuran dengan kuantitas bulat `>= 0`. Jika total ukuran tidak sama dengan `quantity`, `items.${index}.size_breakdown` otomatis masuk `highlightedFields` dan panel rincian ukuran terbuka otomatis.
4. **Jaminan Minimal 1 Item**: Jika `extractedDraft.items` kosong atau `null`, mapper menghasilkan satu baris item kosong (`createEmptyAiOrderItem()`) agar `useFieldArray` tetap valid dan seluruh kolom wajib item pertama masuk `highlightedFields`.
5. **Normalisasi Path `missing_fields`**: Notasi array seperti `items[0].unit_price` dinormalisasi menjadi `items.0.unit_price` agar cocok dengan path field React Hook Form dan label bahasa Indonesia pada `formatAiFieldLabel()` di `WhatsAppExtractPanel.jsx`.

### 2.4 Highlight Field & Pengiriman Referensi Log AI pada `POST /api/v1/orders`

- **Autofill & Highlight di `OrderForm.jsx`**:
  - `CreateOrderPage.jsx` menyimpan hasil `onApplyDraft` ke state `aiDraftData` (`{ values, missingFields, aiLogId, rawSummary, draftKey }`).
  - Saat `aiDraftData.draftKey` berubah (khusus `mode === "create"`), `OrderForm.jsx` memanggil `reset(normalizeDefaultValues(aiDraftData.values))` dan mengisi `Set` `highlightedFields`.
  - Helper `getFieldHighlightClass(fieldName)` menerapkan kelas amber (`border-amber-400 bg-amber-50/70 focus-visible:border-amber-500 focus-visible:ring-amber-500/25`) beserta label bantu `FieldHighlightHint` (*"Perlu diisi / diverifikasi"*).
  - Highlight otomatis terhapus melalui `clearFieldHighlight(fieldName)` ketika PIC mengubah nilai field (terpantau oleh subscription `watch` untuk event `change`, callback `onFieldChange` pada `SelectField`, serta aksi tambah/hapus ukuran). Jumlah kolom tersisa juga disinkronkan secara langsung ke header `WhatsAppExtractPanel`.
  - Banner konfirmasi draf tampil di atas kartu **Ringkasan Pesanan**: *"Draft diisi oleh AI — pastikan seluruh nominal, jumlah, dan deadline sudah sesuai sebelum disimpan."*
- **Pengiriman `ai_log_id` ke Backend (`source_ai_log_id`)**:
  - Nilai `ai_log_id` dari respons `POST /api/v1/ai/extract-order` disimpan pada `aiDraftData.aiLogId`.
  - Saat form disubmit pada `mode === "create"` dengan `aiLogId` berupa integer positif, `buildPayload()` di `src/components/forms/OrderForm.jsx` menyertakan field **`source_ai_log_id`** sesuai kontrak validator Joi backend (`POST /api/v1/orders`) sehingga backend menandai log ekstraksi terkait sebagai `is_applied_to_order = TRUE`.
  - Apabila pesanan dibuat 100% manual (tanpa menerapkan draf AI, atau setelah PIC menekan **Reset Draft AI**), field `source_ai_log_id` **tidak disertakan** dalam payload sehingga kontrak permintaan tetap identik dengan Fase 1.

---

## 3. Dokumentasi Mekanisme Manual Fallback

### 3.1 Klasifikasi Error di `src/hooks/useAiExtraction.js`

`classifyAiExtractionError(error)` memetakan setiap error menjadi struktur seragam dengan flag eksplisit:

| Kondisi Error | Status / Kode | `isServiceUnavailable` | Perilaku UI |
|---|---|---|---|
| Backend tidak mengonfigurasi `AI_SERVICE_URL`, layanan AI eksternal non-2xx, atau gagal schema | HTTP `503` (`AI_SERVICE_UNAVAILABLE`, `AI_INVALID_RESPONSE`, `SERVICE_UNAVAILABLE`) | **`true`** | Menampilkan kotak peringatan amber non-blocking dengan tombol **Coba Lagi** dan **Lanjut Isi Manual** |
| Gateway / proxy upstream bermasalah | HTTP `502`, `504` | **`true`** | Menampilkan kotak peringatan amber non-blocking + **Coba Lagi** / **Lanjut Isi Manual** |
| Timeout Axios 30 detik | `error.code === "ECONNABORTED"` / `TIMEOUT` | **`true`** (`isTimeout: true`) | Menampilkan kotak peringatan amber non-blocking + **Coba Lagi** / **Lanjut Isi Manual** |
| Koneksi terputus / backend unreachable | `status === 0` (`NETWORK_ERROR`) | **`true`** (`isNetworkError: true`) | Menampilkan kotak peringatan amber non-blocking + **Coba Lagi** / **Lanjut Isi Manual** |
| Rate limit layanan AI | HTTP `429` | `false` (`isRateLimited: true`) | Menampilkan kotak peringatan amber non-blocking dengan pesan server + **Coba Lagi** / **Lanjut Isi Manual** |
| Input chat kurang dari 10 karakter / tidak valid | HTTP `400` (`VALIDATION_ERROR`) | `false` (`isValidationError: true`) | Menampilkan pesan validasi inline di bawah textarea tanpa memunculkan fallback layanan |

### 3.2 Perlindungan Alur Operasional PIC

1. **Panel Collapsible Default Tertutup**: Pada `/orders/new`, `WhatsAppExtractPanel` tampil ringkas (tertutup) di atas formulir sehingga PIC yang ingin mencatat pesanan manual dapat langsung mengisi form tanpa terganggu.
2. **Kotak Peringatan Non-Blocking**: Ketika terjadi `503`/timeout/error jaringan, panel menampilkan alert amber (`bg-amber-50 border-amber-200 text-amber-900`) dengan pesan:
   > *"Layanan ekstraksi AI sedang tidak tersedia saat ini. Anda tetap dapat mengisi formulir pesanan secara manual di bawah ini."*
3. **Pemulihan Cepat**:
   - Tombol **`Coba Lagi`** menjalankan ulang ekstraksi dengan teks yang sudah ditempel tanpa meminta PIC mengetik ulang.
   - Tombol **`Lanjut Isi Manual`** menutup panel AI seketika tanpa mereset data apa pun yang sudah diisi di `OrderForm`.
4. **Toast & State Terpisah**: Hook `useExtractOrderAi()` tidak memicu redirect maupun error boundary halaman; kegagalan sepenuhnya terisolasi di dalam panel AI.

---

## 4. Konfigurasi Deployment Cloudflare Pages

### 4.1 SPA Routing (`public/_redirects`)

Agar seluruh client-side route React Router (`/dashboard`, `/orders/new`, `/orders/:id`, `/payments`, `/invoices/:orderId`, `/analytics`, `/guide`) tidak menghasilkan HTTP `404` saat halaman di-refresh atau diakses langsung lewat URL di Cloudflare Pages, ditambahkan file `sevenluck-frontend/public/_redirects`:

```text
/* /index.html 200
```

Saat `npm run build` dijalankan, Vite otomatis menyalin file ini ke `sevenluck-frontend/dist/_redirects`.

### 4.2 Pengaturan Build & Environment Cloudflare Pages

| Pengaturan Cloudflare Pages | Nilai |
|---|---|
| **Framework preset** | `Vite` (atau `None`) |
| **Root directory (path)** | `sevenluck-frontend` |
| **Build command** | `npm run build` |
| **Build output directory** | `dist` |
| **Production branch** | `main` |
| **Preview / Staging branch** | `stagging` |
| **Node.js version (`NODE_VERSION`)** | `22` (minimum Vite 7: `20.19+` atau `22.12+`) |
| **Environment variable wajib** | `VITE_API_BASE_URL` = URL API backend publik tanpa trailing slash, mis. `https://<nama-service-render>.onrender.com/api/v1` |

Catatan operasional deployment:
- `src/services/api.js` menormalkan `VITE_API_BASE_URL` (trim + hapus trailing slash `replace(/\/+$/, '')`) dan mencetak pesan `console.error` konfigurasi yang jelas apabila variabel lupa diatur pada build production (`import.meta.env.PROD`).
- Pastikan variabel `FRONTEND_URL` di sisi backend mencakup domain Cloudflare Pages produksi (mis. `https://sevenluck-erp.pages.dev`) serta domain preview bila diperlukan agar CORS lolos.
- File `.env` lokal diabaikan oleh `.gitignore` dan tidak pernah di-commit ke repositori. Referensi format variabel tersedia di `.env.example`.

### 4.3 Optimasi Bundle Produksi (`vite.config.js`)

Konfigurasi `build.rollupOptions.output.manualChunks` di `vite.config.js` memecah dependensi vendor agar setiap chunk di bawah 500 kB dan dapat di-cache terpisah oleh browser:

| Chunk | Isi Utama | Ukuran Raw | Ukuran Gzip |
|---|---|---:|---:|
| `dist/index.html` | Entry HTML, font, favicon, metadata | `1.70 kB` | `0.77 kB` |
| `dist/assets/index-*.css` | Tailwind CSS v4 + `@media print` | `72.42 kB` | `13.37 kB` |
| `dist/assets/vendor-icons-*.js` | `lucide-react` | `18.33 kB` | `6.48 kB` |
| `dist/assets/vendor-radix-*.js` | `@radix-ui/*` | `88.84 kB` | `28.70 kB` |
| `dist/assets/vendor-data-*.js` | `@tanstack/react-query`, `axios`, `react-hook-form`, `sonner` | `176.07 kB` | `57.70 kB` |
| `dist/assets/vendor-react-*.js` | `react`, `react-dom`, `react-router-dom` | `285.16 kB` | `91.93 kB` |
| `dist/assets/index-*.js` | Kode aplikasi Sevenluck ERP | `339.42 kB` | `81.35 kB` |
| `dist/assets/vendor-charts-*.js` | `recharts`, `d3-*`, `victory-vendor` | `493.17 kB` | `139.30 kB` |

Total hasil build: **0 error**, **0 warning**, `2556 modules transformed`.

---

## 5. Matriks Pengujian QA Final

### 5.1 Legenda Status

| Status | Arti |
|---|---|
| **Lulus (statis & runtime)** | Terverifikasi melalui inspeksi kode, uji runtime modul (`ssrLoadModule`), serta `npm run build` produksi (0 error / 0 warning). |
| **Menunggu E2E Live** | Implementasi selesai; verifikasi akhir membutuhkan backend aktif, layanan AI eksternal aktif, dan pengujian langsung pada browser nyata. |

### 5.2 Skenario Ekstraksi Chat WhatsApp Gen AI (`TC-AI-01` s.d. `TC-AI-04`)

| ID | Skenario Uji | Ekspektasi | Implementasi Terkait | Status |
|---|---|---|---|---|
| **TC-AI-01** | Menempelkan teks chat WhatsApp (atau klik **Isi Contoh Chat**) lalu klik **Ekstrak ke Formulir** | Tombol menampilkan spinner *"Menganalisis percakapan..."* (disabled), memanggil `POST /api/v1/ai/extract-order` dengan `{ raw_text }` & timeout 30s; saat sukses, formulir terisi otomatis sebagai draf, toast muncul, ringkasan sukses tampil, dan field kosong/invalid enum di-highlight amber dengan label bahasa Indonesia. Pesanan **tidak** otomatis tersimpan. | `ai.service.js`, `aiDraftMapper.js`, `WhatsAppExtractPanel.jsx`, `CreateOrderPage.jsx`, `OrderForm.jsx` | **Lulus (statis & runtime)** — uji dengan respons LLM nyata: *Menunggu E2E Live* |
| **TC-AI-02** | Melengkapi field yang di-highlight amber lalu klik **Simpan Pesanan** | Highlight amber pada masing-masing field langsung hilang begitu PIC mengisi/mengubah nilainya; penghitung kolom perlu diperiksa ikut turun; saat klik **Simpan Pesanan**, payload `POST /api/v1/orders` menyertakan `source_ai_log_id` sesuai `ai_log_id` hasil ekstraksi. | `OrderForm.jsx` (`clearFieldHighlight`, `buildPayload`), `CreateOrderPage.jsx` | **Lulus (statis & runtime)** — verifikasi flag `is_applied_to_order` di DB: *Menunggu E2E Live* |
| **TC-AI-03** | Layanan AI mengembalikan `503 Service Unavailable`, `502`/`504`, timeout 30s (`ECONNABORTED`), atau jaringan terputus | `classifyAiExtractionError` menetapkan `isServiceUnavailable = true`; kotak peringatan amber non-blocking muncul dengan tombol **Coba Lagi** dan **Lanjut Isi Manual**; klik **Lanjut Isi Manual** menutup panel dan PIC tetap bisa mengisi serta menyimpan formulir manual secara normal tanpa error. | `useAiExtraction.js`, `WhatsAppExtractPanel.jsx`, `OrderForm.jsx` | **Lulus (statis & runtime)** — uji simulasi downtime live: *Menunggu E2E Live* |
| **TC-AI-04** | Validasi input minimal 10 karakter, tombol **Bersihkan**, dan **Reset Draft AI** | Input `< 10` karakter menampilkan validasi inline tanpa memanggil backend; **Bersihkan** mengosongkan textarea; **Reset Draft AI** mengosongkan formulir kembali ke default awal, menghapus semua highlight amber, menghapus `aiLogId` agar tidak terkirim, dan menampilkan toast info. | `WhatsAppExtractPanel.jsx`, `CreateOrderPage.jsx`, `OrderForm.jsx` | **Lulus (statis & runtime)** — interaksi klik browser: *Menunggu E2E Live* |

### 5.3 QA Regresi Lintas Modul (Fase 0 – Fase 4)

| Modul / Kode PRD | Cakupan Regresi yang Diaudit | Bukti Kode | Status |
|---|---|---|---|
| **FR-00 Auth** | Login form, `/auth/me`, `ProtectedRoute`, `PublicOnlyRoute`, interceptor `401` (kecuali `/auth/login`), logout stateless | `AuthContext.jsx`, `api.js`, `LoginPage.jsx` | **Lulus (statis)**; *Menunggu E2E Live* |
| **FR-01 Order Form Manual & Edit** | Input manual `/orders/new` tanpa AI (payload tanpa `source_ai_log_id`), multi-item + `size_breakdown`, serta `/orders/:id/edit` tanpa panel AI | `OrderForm.jsx`, `CreateOrderPage.jsx`, `EditOrderPage.jsx` | **Lulus (statis)**; *Menunggu E2E Live* |
| **FR-02 Order Management** | Daftar pesanan, search debounce, filter URL-synced, sorting, pagination, detail pesanan, transisi status berurutan + warning DP 50%, timeline audit, soft delete | `OrdersPage.jsx`, `OrderDetailPage.jsx`, `OrderStatusCard.jsx`, `OrderStatusTimeline.jsx` | **Lulus (statis)**; *Menunggu E2E Live* |
| **FR-03 Payments** | Pencatatan pembayaran (`Pending`), verifikasi `Confirmed`/`Rejected`, pencegahan overpayment, filter server + client fallback (`search`/`payment_method`), cross-cache invalidation (`payments`/`orders`/`invoices`) | `PaymentsPage.jsx`, `RecordPaymentModal.jsx`, `OrderPaymentsSection.jsx`, `usePayments.js` | **Lulus (statis)**; *Menunggu E2E Live* |
| **FR-04 Dynamic Invoice** | Direktori invoice (`INV-` → `ORD-`), pratinjau dinamis `GET /orders/:id/invoice`, `document.title` untuk Save as PDF, `window.print()` | `InvoicesPage.jsx`, `InvoicePreviewPage.jsx`, `InvoiceDocument.jsx` | **Lulus (statis)**; *Menunggu E2E Live* |
| **FR-05 Dashboard & Analytics** | 4 KPI (pemisahan bruto vs uang masuk Confirmed), tren dua seri (operasional vs historis), distribusi status, `DataQualityBanner`, fallback dataset DS kosong | `DashboardPage.jsx`, `AnalyticsPage.jsx`, `KpiCardGrid.jsx`, `SalesTrendChart.jsx`, `OrderDistributionChart.jsx`, `DataQualityBanner.jsx` | **Lulus (statis)**; *Menunggu E2E Live* |
| **FR-07 Panduan & UX** | 6 bab + 10 FAQ, pencarian multi-token, quick keywords, `IntersectionObserver` daftar isi, 4 state UX (loading/empty/error/success) | `GuidePage.jsx`, `EmptyState.jsx`, `ErrorState.jsx`, `LoadingSkeleton.jsx` | **Lulus (statis)**; *Menunggu E2E Live* |

### 5.4 Audit Responsif (`375px` / `768px` / `1280px`) & Print PDF

| Viewport / Mode | Kriteria Audit | Bukti Implementasi | Status |
|---|---|---|---|
| **Mobile (`375px`)** | Tanpa horizontal scroll, navigasi drawer (`Sheet`), kartu mobile (`OrdersMobileList`, `PaymentsMobileList`, `InvoicesMobileList`), tombol aksi penuh (`w-full sm:w-auto`), chip `missing_fields` wrap rapi pada `WhatsAppExtractPanel` | `MainLayout.jsx` (`overflow-x-hidden`), `Topbar.jsx`, `WhatsAppExtractPanel.jsx`, `components/tables/*MobileList.jsx` | **Lulus (audit CSS/layout)**; verifikasi visual browser *Menunggu E2E Live* |
| **Tablet (`768px`)** | Grid 2 kolom pada kartu KPI & form, tabel desktop muncul pada `md:block` dengan wrapper `overflow-x-auto` agar kolom tidak terhimpit | `OrdersTable.jsx`, `PaymentsTable.jsx`, `InvoicesTable.jsx`, `OrderForm.jsx`, `KpiCardGrid.jsx` | **Lulus (audit CSS/layout)**; verifikasi visual browser *Menunggu E2E Live* |
| **Desktop (`1280px`)** | Sidebar permanen `w-64` (`lg:flex`), konten `max-w-[1440px]`, layout 12 kolom (`lg:col-span-8` + sticky `lg:col-span-4` untuk `OrderForm` & `OrderDetailPage`; `lg:col-span-7` + `lg:col-span-5` untuk Dashboard/Analytics) | `Sidebar.jsx`, `MainLayout.jsx`, `OrderForm.jsx`, `DashboardPage.jsx`, `AnalyticsPage.jsx` | **Lulus (audit CSS/layout)**; verifikasi visual browser *Menunggu E2E Live* |
| **Print / Save as PDF (A4)** | `@page { size: A4 portrait; margin: 12mm; }`, `print:hidden` pada `Sidebar`, `Topbar`, dan action bar `InvoicePreviewPage`, `print-color-adjust: exact`, `.break-inside-avoid` pada header, baris tabel, dan ringkasan total | `src/index.css`, `MainLayout.jsx`, `Sidebar.jsx`, `Topbar.jsx`, `InvoicePreviewPage.jsx`, `InvoiceDocument.jsx` | **Lulus (audit CSS/print)**; verifikasi hasil PDF browser *Menunggu E2E Live* |

---

## 6. Audit Compliance & Kesiapan Produksi

| Pemeriksaan | Hasil |
|---|---|
| Bahasa murni JavaScript (`.js` / `.jsx`, tanpa TypeScript) | **Lulus** |
| Tidak ada pemanggilan API AI pihak ketiga langsung dari frontend | **Lulus** — 100% lewat `POST /api/v1/ai/extract-order` |
| Tidak ada `console.log` debugging tersisa di `src/` | **Lulus** — hanya 1 `console.error` konfigurasi environment production di `src/services/api.js` |
| `.env` lokal tidak terlacak Git & tercantum di `.gitignore` | **Lulus** — terverifikasi via `git ls-files sevenluck-frontend/.env` (kosong) |
| `public/_redirects` ter-copy ke `dist/_redirects` saat build | **Lulus** — `/* /index.html 200` |
| `<title>`, `lang="id"`, viewport, dan favicon bersih di `index.html` | **Lulus** — `Sevenluck ERP — Sistem Manajemen Pesanan & Penjualan` |
| `npm run build` bebas error & bebas warning ukuran chunk | **Lulus** — 0 error, 0 warning |

---

## 7. Referensi File Aktual Fase 4

### Baru Dibuat di Fase 4

- `public/_redirects`
- `src/services/ai.service.js`
- `src/utils/aiDraftMapper.js`
- `src/hooks/useAiExtraction.js`
- `src/components/orders/WhatsAppExtractPanel.jsx`
- `docs/PHASE_4_DOCUMENTATION.md`

### Diperbarui di Fase 4

- `src/components/forms/OrderForm.jsx`
- `src/pages/Orders/CreateOrderPage.jsx`
- `src/services/api.js`
- `.env.example`
- `index.html`
- `vite.config.js`
- `README.md`
