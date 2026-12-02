# Dokumentasi Fase 2 — Payment Management & Dynamic Invoice

> **Proyek**: Sevenluck ERP Frontend  
> **Tim**: A26-CS180 — Capstone Project Asah 2026 (Dicoding & GoTo)  
> **Mitra**: Sevenluck Apparel  
> **Ruang lingkup dokumen**: Implementasi frontend Fase 2 pada `sevenluck-frontend/` untuk FR-03 Pencatatan & Verifikasi Pembayaran dan FR-04 Dynamic Invoice Preview & Print PDF.  
> **Tanggal dokumentasi**: 2 Desember 2026

---

## Daftar Isi

1. [Ringkasan Cakupan Fase 2](#1-ringkasan-cakupan-fase-2)
2. [Peta Integrasi API Aktual](#2-peta-integrasi-api-aktual)
3. [Dokumentasi Aturan Integritas Keuangan Frontend](#3-dokumentasi-aturan-integritas-keuangan-frontend)
4. [Dokumentasi Mekanisme Dynamic Invoice & Print-to-PDF](#4-dokumentasi-mekanisme-dynamic-invoice--print-to-pdf)
5. [Matriks Pengujian QA](#5-matriks-pengujian-qa)
6. [Batasan, Asumsi, dan Risiko Tersisa](#6-batasan-asumsi-dan-risiko-tersisa)

---

## 1. Ringkasan Cakupan Fase 2

### 1.1 Matriks Cakupan

| Kode | Kebutuhan PRD | Status Implementasi | Bukti Implementasi Utama |
|---|---|---|---|
| **FR-03** | Pencatatan pembayaran per pesanan (DP/Pelunasan/Lainnya, metode Transfer/Cash/Lainnya), status transaksi Pending/Confirmed/Rejected, ringkasan pembayaran, verifikasi/tolak, pencegahan nominal tidak valid dan overpayment, tanpa hapus permanen transaksi | **Selesai (frontend)** | `src/pages/Payments/PaymentsPage.jsx`, `src/components/forms/RecordPaymentModal.jsx`, `src/components/orders/OrderPaymentsSection.jsx`, `src/components/payments/PaymentDetailModal.jsx`, `src/components/payments/OrderPickerModal.jsx`, `src/components/payments/PaymentTypeBadge.jsx`, `src/components/tables/PaymentsTable.jsx`, `src/components/tables/PaymentsMobileList.jsx`, `src/services/payments.service.js`, `src/hooks/usePayments.js` |
| **FR-04** | Direktori invoice dari data pesanan, pratinjau invoice dinamis dari `GET /orders/:id/invoice`, nomor `INV-...` konsisten dengan `ORD-...`, cetak/simpan PDF via `window.print()` + CSS `@media print`, navigasi aplikasi tidak tercetak | **Selesai (frontend)** | `src/pages/Invoices/InvoicesPage.jsx`, `src/pages/Invoices/InvoicePreviewPage.jsx`, `src/components/invoices/InvoiceDocument.jsx`, `src/components/tables/InvoicesTable.jsx`, `src/components/tables/InvoicesMobileList.jsx`, `src/services/invoices.service.js`, `src/hooks/useInvoice.js`, `src/utils/invoiceList.js`, `src/utils/formatters.js`, `src/index.css` |

### 1.2 Peta Route Aktual

| Route | Komponen Halaman | Fungsi Fase 2 |
|---|---|---|
| `/payments` | `src/pages/Payments/PaymentsPage.jsx` | Daftar transaksi pembayaran, filter, pencarian, pagination, pencatatan pembayaran, detail, konfirmasi/tolak. |
| `/invoices` | `src/pages/Invoices/InvoicesPage.jsx` | Direktori invoice berbasis daftar pesanan, filter status pembayaran, pencarian, pagination, navigasi ke pratinjau/cetak. |
| `/invoices/:orderId` | `src/pages/Invoices/InvoicePreviewPage.jsx` | Pratinjau invoice dinamis, action bar cetak, state loading/404/error, judul dokumen dinamis. |
| `/orders/:orderId` | `src/pages/Orders/OrderDetailPage.jsx` | Integrasi `OrderPaymentsSection` untuk ringkasan/riwayat pembayaran dan aksi verifikasi pada konteks pesanan. |

### 1.3 Di Luar Cakupan Fase 2

- Perubahan backend/API, skema database, atau validator server.
- Uji E2E live terhadap backend yang sedang berjalan.
- Verifikasi visual manual lintas browser/perangkat nyata untuk hasil PDF cetak.
- Fitur payment gateway, refund, partial capture kompleks, atau audit log keuangan lanjutan di luar kontrak PRD Fase 2.

---

## 2. Peta Integrasi API Aktual

### 2.1 Konfigurasi Dasar

| Item | Nilai Aktual |
|---|---|
| HTTP client | `src/services/api.js` (Axios instance) |
| Base URL | `VITE_API_BASE_URL`, fallback `/api/v1` (Vite dev proxy meneruskan `/api` ke `http://localhost:5055`) |
| Auth header | Bearer token dari `localStorage` key `sevenluck_token` (`TOKEN_KEY` di `src/services/api.js`) via request interceptor |
| Envelope sukses umum | `{ status, message, data, meta }` |
| Normalisasi error | `src/utils/errorHandler.js` (`parseApiError`) |

### 2.2 Endpoint, Service, Hook, dan Cross-Cache Invalidation

| Endpoint | Method | Fungsi Service | Hook / Pemakai Utama | Strategi Cache & Cross-Cache Invalidation |
|---|---|---|---|---|
| `/payments` | `GET` | `getPayments(params)` di `src/services/payments.service.js` | `usePaymentsList(filters)` di `src/hooks/usePayments.js`; dipakai `PaymentsPage` | Query key: `paymentKeys.list(filters)`. Saat filter client-side (`search`/`payment_method`) aktif, `PaymentsPage` memakai `useAllPayments(serverFilters)` (`getAllPayments`) untuk mengambil semua halaman server lalu memfilter/paginasi di klien. |
| `/payments` (all pages) | `GET` | `getAllPayments(params)` di `src/services/payments.service.js` | `useAllPayments(filters)` | Mengambil halaman berurutan (`MAX_ALL_PAGES=20`, `ALL_PAGE_SIZE=100`) sampai `total_pages` habis atau data kosong. Digunakan hanya saat pencarian/metode pembayaran aktif karena endpoint belum mendukung `search` dan `payment_method`. |
| `/payments/:id` | `GET` | `getPaymentById(paymentId)` | `usePaymentDetail(paymentId)`; dipakai `PaymentDetailModal` | Query key: `paymentKeys.detail(id)`. Diaktifkan saat modal terbuka dan `paymentId` ada. |
| `/payments/:id/status` | `PATCH` | `updatePaymentStatus(paymentId, payload)` | `useUpdatePaymentStatus()`; dipakai `OrderPaymentsSection`, `PaymentsPage` | Setelah sukses: invalidate `paymentKeys.all`, `orderKeys.all`, dan `invoiceKeys.all` melalui `invalidatePaymentRelatedQueries`. Toast sukses memakai `result.message` atau fallback. |
| `/orders/:id/payments` | `GET` | `getOrderPayments(orderId)` | `useOrderPayments(orderId)`; dipakai `OrderPaymentsSection` | Query key: `paymentKeys.byOrder(orderId)`. |
| `/orders/:id/payments` | `POST` | `createOrderPayment(orderId, payload)` | `useCreateOrderPayment()`; dipakai `RecordPaymentModal` | Setelah sukses: invalidate `paymentKeys.all`, `orderKeys.all`, dan `invoiceKeys.all`. Error 422 `PAYMENT_EXCEEDS_OUTSTANDING`/pesan overpayment dipetakan ke field `amount` oleh `RecordPaymentModal`. |
| `/orders/:id/payment-summary` | `GET` | `getOrderPaymentSummary(orderId)` | `useOrderPaymentSummary(orderId)`; dipakai `RecordPaymentModal`, `OrderPaymentsSection` | Query key: `paymentKeys.summary(orderId)`. Menjadi sumber kebenaran `total_amount`, `total_paid`, `outstanding`, `payment_status` di UI; frontend tidak menghitung ulang ringkasan finansial. |
| `/orders/:id/invoice` | `GET` | `getOrderInvoice(orderId)` di `src/services/invoices.service.js` | `useOrderInvoice(orderId)` di `src/hooks/useInvoice.js`; dipakai `InvoicePreviewPage` | Query key: `invoiceKeys.detail(orderId)`. 404 tidak di-retry dan diekspos sebagai `isNotFound`/`notFoundMessage` untuk empty state. |
| `/orders` | `GET` | `getOrders(params)` di `src/services/orders.service.js` (Fase 1, dipakai ulang) | `useOrdersList(filters)`; dipakai `InvoicesPage`, `OrderPickerModal` | `InvoicesPage` memakai daftar pesanan sebagai sumber direktori invoice karena belum ada endpoint list invoice terpisah. `normalizeInvoiceSearch` mengubah awalan `INV-` menjadi `ORD-` agar pencarian nomor invoice cocok dengan pencarian `order_code` backend. |

### 2.3 Query Key dan Invalidation

| Domain | Query Key | Definisi | Catatan |
|---|---|---|---|
| Payments | `paymentKeys` | `all=["payments"]`, `lists()`, `list(filters)`, `detail(id)`, `byOrder(orderId)`, `summary(orderId)` | Didefinisikan di `src/hooks/usePayments.js`. |
| Orders | `orderKeys` | `all=["orders"]`, detail/list terkait Fase 1 | Didefinisikan di `src/hooks/useOrders.js`. Invalidasi `orderKeys.all` diperlukan karena `paid_amount` dan `payment_status` pesanan berubah akibat mutasi pembayaran. |
| Invoices | `invoiceKeys` | `all=["invoices"]`, `detail(orderId)` | Didefinisikan di `src/hooks/useInvoice.js`. Invoice adalah dokumen dinamis; mutasi pembayaran menginvalidasi `invoiceKeys.all` agar preview mengambil data terbaru. |

**Pusat invalidasi:** `invalidatePaymentRelatedQueries(queryClient)` di `src/hooks/usePayments.js`.

```js
function invalidatePaymentRelatedQueries(queryClient) {
  queryClient.invalidateQueries({ queryKey: paymentKeys.all });
  queryClient.invalidateQueries({ queryKey: orderKeys.all });
  queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
}
```

Strategi ini dipilih karena satu mutasi pembayaran dapat memengaruhi: daftar/detail transaksi, ringkasan payment per pesanan, `paid_amount`/`payment_status` pada order list/detail, dan nominal invoice dinamis.

---

## 3. Dokumentasi Aturan Integritas Keuangan Frontend

### 3.1 Pemisahan Status Transaksi vs Status Pembayaran Pesanan

| Konsep | Enum / Sumber | Lokasi UI | Aturan |
|---|---|---|---|
| **Status transaksi pembayaran** | `PAYMENT_TX_STATUSES = ["Pending", "Confirmed", "Rejected"]` di `src/constants/paymentOptions.js` | `PaymentDetailModal`, `PaymentsTable`, `PaymentsMobileList`, `OrderPaymentsSection` | Status milik transaksi individual. Aksi hanya tersedia saat transaksi `Pending`. |
| **Status pembayaran pesanan** | `PAYMENT_ORDER_STATUSES` dari `src/constants/orderOptions.js` (`Belum Bayar`, `DP`, `Lunas`) | `StatusBadge type="payment_order"`, ringkasan pesanan, filter invoice | Status turunan pesanan, bukan status transaksi. UI tidak mengubahnya secara langsung; UI membaca dari backend/order summary. |

### 3.2 Aturan Keuangan yang Ditegakkan Frontend

| Aturan | Implementasi Frontend | Catatan |
|---|---|---|
| Nominal harus `> 0` | `RecordPaymentModal.jsx` memvalidasi nilai kosong, non-numerik, dan `<= 0` saat submit. | Mencegah input tidak valid sebelum request dikirim. |
| Transaksi baru dibuat sebagai `Pending` | Payload `RecordPaymentModal.jsx` ke `createOrderPayment` hanya berisi `payment_date`, `payment_type`, `amount`, `payment_method`, dan `notes`; backend menentukan status awal. UI menampilkan badge Pending dan aksi konfirmasi/tolak. | Frontend tidak mengirim `payment_status` saat create. |
| `Pending` tidak dihitung sebagai `TotalPaid` | Ringkasan memakai `useOrderPaymentSummary` (`GET /orders/:id/payment-summary`); riwayat menampilkan status transaksi. Aksi konfirmasi/tolak hanya mengubah status transaksi lewat PATCH. | Perhitungan TotalPaid tetap berasal dari backend. |
| `Rejected` tidak dihitung sebagai pembayaran diterima | UI menampilkan status Rejected dan tidak menyediakan aksi lanjutan selain lihat detail; ringkasan tetap backend-driven. | Konsisten dengan invalidasi cross-cache setelah PATCH. |
| Tolak overpayment | `RecordPaymentModal.jsx` memblokir submit saat `amount > outstanding` dan menampilkan pesan field. Callback `onError` mutasi di `RecordPaymentModal.jsx` memetakan error 422 `PAYMENT_EXCEEDS_OUTSTANDING` atau pesan `/melebihi sisa tagihan/i` ke field `amount`. | Validasi ganda: client-side guard + penanganan error server. |
| Aturan bisnis DP 50% | `RecordPaymentModal.jsx` menyediakan tombol bantu "Isi 50% DP" yang mengisi 50% total pesanan (dibatasi `outstanding`) saat pesanan masih `Belum Bayar`; keputusan validitas DP tetap mengikuti aturan backend. | Tombol membantu pengguna mengikuti panduan DP 50%; backend tetap otoritas validasi akhir. |
| Pelunasan penuh | Tombol "Isi Lunas" mengisi nominal `outstanding`. Setelah konfirmasi transaksi yang membuat total terkonfirmasi mencapai total pesanan, status pesanan ditampilkan sebagai `Lunas` dari data backend. | Frontend tidak memaksa status Lunas secara lokal. |
| Tidak ada hapus permanen transaksi | Tidak ada service/hook/UI untuk `DELETE` pembayaran. Aksi yang tersedia hanya catat, lihat detail, konfirmasi, dan tolak. | Riwayat transaksi tetap dapat diaudit. |
| Sumber kebenaran finansial | `RecordPaymentModal` dan `OrderPaymentsSection` membaca `payment-summary`; `InvoiceDocument` membaca `invoice.payment.*`; daftar invoice memakai `total_amount` dan `paid_amount` dari response order. | Frontend tidak menghitung ulang TotalPaid/Outstanding sebagai sumber otoritatif. |

### 3.3 Penanganan Status Pembayaran di UI

| Komponen | Perilaku |
|---|---|
| `src/components/forms/RecordPaymentModal.jsx` | Memuat ringkasan pembayaran; memvalidasi nominal saat submit; menampilkan tombol bantu "Isi 50% DP"/"Isi Lunas"; menonaktifkan tombol saat proses berlangsung atau pesanan sudah lunas; menampilkan error overpayment dari server. |
| `src/components/orders/OrderPaymentsSection.jsx` | Menampilkan ringkasan `Total Tagihan`, `Total Dibayar (Terkonfirmasi)`, `Sisa Tagihan`, progress bar, riwayat transaksi, dan `ConfirmModal` untuk konfirmasi/tolak transaksi Pending. |
| `src/pages/Payments/PaymentsPage.jsx` | Menyediakan filter status transaksi, tipe, metode, rentang tanggal, pencarian; menampilkan tabel/card; membuka modal catat/detail; konfirmasi/tolak transaksi Pending. |
| `src/components/payments/PaymentDetailModal.jsx` | Menampilkan detail transaksi read-only dan aksi konfirmasi/tolak hanya jika `payment_status === "Pending"`. |

---

## 4. Dokumentasi Mekanisme Dynamic Invoice & Print-to-PDF

### 4.1 Sumber Data dan Konsistensi Nomor Invoice

| Aspek | Implementasi Aktual |
|---|---|
| Sumber data preview | `useOrderInvoice(orderId)` memanggil `GET /orders/:id/invoice` melalui `src/services/invoices.service.js`. |
| Nomor invoice preview | Menggunakan `invoice.invoice_number` asli dari backend. Frontend tidak membuat nomor invoice baru saat preview. |
| Nomor invoice daftar | `src/utils/invoiceList.js` → `getInvoiceNumber(order)` memakai `deriveInvoiceNumber(order.order_code)` dari `src/utils/formatters.js` (`ORD-...` → `INV-...`) untuk tampilan direktori. |
| Normalisasi pencarian | `normalizeInvoiceSearch` mengubah input awalan `INV-` menjadi `ORD-` karena `GET /orders` mencari `order_code`. |
| Konsistensi data | Invoice bersifat dinamis (`invoice.dynamic`); isi dokumen mengikuti data pesanan dan pembayaran terbaru dari backend. |

### 4.2 Komponen dan Konten Invoice

| Komponen | Peran | Konten Utama |
|---|---|---|
| `src/pages/Invoices/InvoicesPage.jsx` | Direktori invoice | Pencarian kode invoice/pesanan/pelanggan, filter status pembayaran pesanan, tabel desktop, card mobile, pagination, info banner invoice dinamis. |
| `src/components/tables/InvoicesTable.jsx` | Tampilan desktop | Nomor invoice, kode pesanan, pelanggan, tanggal, total tagihan, dibayar, sisa tagihan, status pembayaran pesanan, aksi Pratinjau & Cetak. |
| `src/components/tables/InvoicesMobileList.jsx` | Tampilan mobile | Card responsif 360–767px tanpa overflow horizontal, ringkasan nominal, CTA Pratinjau & Cetak. |
| `src/pages/Invoices/InvoicePreviewPage.jsx` | Halaman pratinjau/cetak | Action bar `print:hidden`, loading skeleton, 404 Not Found, ErrorState retry, render `InvoiceDocument`, `document.title` dinamis. |
| `src/components/invoices/InvoiceDocument.jsx` | Dokumen presentational | Header bisnis/logo SL, nomor invoice/kode pesanan, tanggal invoice/tenggat, data pelanggan, tabel item, ringkasan total/dibayar/sisa, stamp status pembayaran, catatan, footer waktu cetak. |

### 4.3 Mekanisme Print-to-PDF

| Mekanisme | Implementasi Aktual | Lokasi |
|---|---|---|
| Trigger cetak | `window.print()` dipanggil dari tombol **Cetak / Simpan PDF**; tombol disabled saat invoice belum tersedia. | `src/pages/Invoices/InvoicePreviewPage.jsx` |
| Judul dokumen/PDF | `document.title` diset ke `${invoice.invoice_number} - ${customerName}` saat invoice tersedia, lalu dipulihkan saat unmount. | `InvoicePreviewPage.jsx` |
| Ukuran halaman | `@page { size: A4 portrait; margin: 12mm; }` | `src/index.css` |
| Akurasi warna cetak | `-webkit-print-color-adjust: exact; print-color-adjust: exact;` pada `body`, `*`, `*::before`, `*::after`. | `src/index.css` |
| Bersih saat cetak | `html, body` putih, margin/padding 0, overflow visible; shadow/text-shadow dinonaktifkan; scrollbar disembunyikan. | `src/index.css` |
| Pencegahan potong halaman | `.break-inside-avoid, tr, thead, tfoot { break-inside: avoid; page-break-inside: avoid; }`; header dan blok ringkasan diberi `break-inside-avoid`. | `src/index.css`, `InvoiceDocument.jsx` |
| Navigasi tidak tercetak | Action bar preview memakai `print:hidden`; Sidebar/Topbar layout memiliki `print:hidden`; `MainLayout` memakai padding/max-width print-safe. | `InvoicePreviewPage.jsx`, `src/components/layout/Sidebar.jsx`, `src/components/layout/Topbar.jsx`, `src/components/layout/MainLayout.jsx` |
| Responsivitas dokumen | Tabel item punya `overflow-x-auto` di layar kecil dan `print:overflow-visible print:min-w-0` saat cetak; lembar invoice `max-w-[820px]` di layar, full-width bersih saat print. | `InvoiceDocument.jsx` |

### 4.4 Catatan Data Invoice

- Response invoice menempatkan nominal pada `payment.total_amount`, `payment.total_paid`, `payment.outstanding`, dan `payment.payment_status`; frontend tidak membaca nominal top-level.
- `InvoiceDocument` merender riwayat transaksi terkonfirmasi secara kondisional hanya jika backend mengirim `invoice.payments` atau `invoice.payment_history`. Endpoint invoice backend saat ini mengembalikan ringkasan `payment`, sehingga bagian ini aman kosong tanpa merusak layout.
- Identitas bisnis memakai `invoice.business` dari backend bila tersedia, dengan fallback `BUSINESS_INFO` dari `src/constants/paymentOptions.js`.

---

## 5. Matriks Pengujian QA

### 5.1 Legenda Status

| Status Implementasi | Makna |
|---|---|
| **Diimplementasikan** | Kode frontend memiliki validasi, UI, service/hook, atau perilaku yang relevan dengan skenario. |
| **Diimplementasikan sebagian** | Ada implementasi terkait, tetapi bergantung pada kondisi backend/data nyata atau belum mencakup semua variasi skenario. |
| **Belum diimplementasikan** | Tidak ada implementasi yang relevan. |

| Hasil Uji | Makna |
|---|---|
| **Lulus (build/static)** | Terverifikasi lewat build produksi, inspeksi kode, atau pemeriksaan output build. |
| **Belum diuji E2E** | Belum dijalankan terhadap backend live / alur end-to-end nyata. |
| **Belum diuji manual** | Belum diverifikasi secara visual/manual di browser atau perangkat. |

### 5.2 FR-03 Payment Management (PRD 9.5)

| ID | Skenario PRD | Status Implementasi | Hasil Uji | Bukti Implementasi / Catatan |
|---|---|---|---|---|
| **TC-PAY-01** | Mencatat DP valid | Diimplementasikan | Lulus (build/static); Belum diuji E2E | `RecordPaymentModal.jsx` mendukung tipe `DP`, validasi nominal > 0, submit ke `POST /orders/:id/payments` via `useCreateOrderPayment`; daftar/ringkasan di-refresh lewat invalidasi `payments/orders/invoices`. |
| **TC-PAY-02** | Mencatat nominal nol | Diimplementasikan | Lulus (build/static); Belum diuji E2E | Validasi client-side: nominal kosong/tidak valid/<= 0 ditolak dengan pesan "Nominal wajib diisi dan harus lebih besar dari 0.". Input `type="number"` dengan `min="0.01"`, `step="0.01"`, dan guard submit. |
| **TC-PAY-03** | Mencatat nominal negatif | Diimplementasikan | Lulus (build/static); Belum diuji E2E | `register("amount", { valueAsNumber: true })` dengan validasi `Number.isFinite(value) && value > 0` menolak nilai negatif/nol; input `type="number"` dibatasi `min="0.01"`. |
| **TC-PAY-04** | Mencatat DP Pending | Diimplementasikan | Lulus (build/static); Belum diuji E2E | Transaksi dibuat tanpa mengirim status dari frontend; UI menampilkan status `Pending` dan aksi verifikasi. Ringkasan TotalPaid dibaca dari `GET /orders/:id/payment-summary`, bukan dihitung lokal dari transaksi Pending. |
| **TC-PAY-05** | Mengonfirmasi DP | Diimplementasikan | Lulus (build/static); Belum diuji E2E | `OrderPaymentsSection.jsx` dan `PaymentsPage.jsx` memakai `ConfirmModal` + `useUpdatePaymentStatus` (`PATCH /payments/:id/status`, `payment_status: "Confirmed"`). Setelah sukses, cache payments/orders/invoices diinvalidasi. |
| **TC-PAY-06** | Mencatat pelunasan | Diimplementasikan | Lulus (build/static); Belum diuji E2E | `RecordPaymentModal.jsx` menyediakan tipe `Pelunasan` dan tombol "Isi Lunas" yang mengisi `outstanding` dari payment summary. |
| **TC-PAY-07** | Total pembayaran mencapai total pesanan | Diimplementasikan sebagian | Lulus (build/static); Belum diuji E2E | Frontend menampilkan status pesanan turunan dari backend (`StatusBadge type="payment_order"` / `payment-summary.payment_status`). Transisi menjadi `Lunas` bergantung pada konfirmasi backend setelah total terkonfirmasi mencapai total pesanan. |
| **TC-PAY-08** | Pembayaran melebihi sisa tagihan | Diimplementasikan | Lulus (build/static); Belum diuji E2E | Guard client-side `amount > outstanding` menampilkan error field; server error `PAYMENT_EXCEEDS_OUTSTANDING` atau pesan "melebihi sisa tagihan" dipetakan ke field `amount` oleh callback `onError` di `RecordPaymentModal`. |
| **TC-PAY-09** | Pembayaran ditolak tidak masuk perhitungan | Diimplementasikan | Lulus (build/static); Belum diuji E2E | Aksi tolak memakai `updatePaymentStatus` dengan `Rejected`; UI tidak menyediakan hapus permanen. Ringkasan finansial tetap backend-driven dan cache terkait diinvalidasi. |
| **TC-PAY-10** | Reload ringkasan konsisten | Diimplementasikan | Lulus (build/static); Belum diuji E2E | `useOrderPaymentSummary` mengambil data dari backend; TanStack Query menyimpan cache per `paymentKeys.summary(orderId)`. Invalidasi pasca mutasi memastikan reload/fetch ulang mengambil ringkasan terbaru. Belum diverifikasi dengan reload browser live. |

### 5.3 FR-04 Dynamic Invoice & Print PDF (PRD 9.6)

| ID | Skenario PRD | Status Implementasi | Hasil Uji | Bukti Implementasi / Catatan |
|---|---|---|---|---|
| **TC-INV-01** | Invoice pesanan valid tampil | Diimplementasikan | Lulus (build/static); Belum diuji E2E | `InvoicePreviewPage.jsx` memuat `useOrderInvoice(orderId)` dan merender `InvoiceDocument`. `InvoicesPage` menyediakan navigasi Pratinjau & Cetak ke `/invoices/:orderId`. |
| **TC-INV-02** | ID pesanan tidak valid / tidak tersedia | Diimplementasikan | Lulus (build/static); Belum diuji E2E | `useOrderInvoice` menandai 404 sebagai `isNotFound` tanpa retry. `InvoicePreviewPage` menampilkan `EmptyState` "Invoice tidak ditemukan" dengan deskripsi "Pastikan pesanan masih tersedia..." dan tombol kembali. |
| **TC-INV-03** | Total harga sesuai pesanan | Diimplementasikan | Lulus (build/static); Belum diuji E2E | `InvoiceDocument` merender item/subtotal dan `payment.total_amount` langsung dari response `GET /orders/:id/invoice`. Tidak ada kalkulasi ulang total pesanan sebagai sumber otoritatif. |
| **TC-INV-04** | Pembayaran sesuai transaksi terkonfirmasi | Diimplementasikan | Lulus (build/static); Belum diuji E2E | `InvoiceDocument` menampilkan `payment.total_paid`, `payment.outstanding`, `payment.payment_status`, dan catatan "Total dibayar hanya menghitung transaksi yang telah terkonfirmasi". Riwayat transaksi terkonfirmasi dirender kondisional jika tersedia di response. |
| **TC-INV-05** | Cetak invoice, layout sesuai | Diimplementasikan | Lulus (build/static); Belum diuji manual cetak | `window.print()`, `@media print` A4 portrait 12mm, `print-color-adjust: exact`, body putih tanpa shadow/scrollbar, `break-inside-avoid`, elemen navigasi `print:hidden`, tabel print-friendly. Belum diverifikasi pada dialog cetak/PDF browser nyata. |
| **TC-INV-06** | Buka kembali invoice, nomor konsisten | Diimplementasikan | Lulus (build/static); Belum diuji E2E | Preview memakai `invoice.invoice_number` dari backend. Daftar menurunkan nomor dengan `deriveInvoiceNumber(order_code)` (`ORD-` → `INV-`) yang konsisten dengan util backend; invoice bersifat dinamis sehingga nominal dapat berubah mengikuti pembayaran terbaru, tetapi identitas nomor tetap berbasis kode pesanan. |

---

## 6. Batasan, Asumsi, dan Risiko Tersisa

### 6.1 Batasan Aktual

1. **Belum ada uji E2E live.** Semua skenario TC-PAY/TC-INV belum dijalankan terhadap backend aktif dengan data nyata.
2. **Verifikasi cetak PDF manual belum dilakukan.** Aturan `@media print` sudah ada dan terdeteksi di build CSS, tetapi hasil visual Save as PDF di browser belum diverifikasi.
3. **Endpoint invoice tidak mengembalikan riwayat transaksi detail.** `InvoiceDocument` mendukung `payments`/`payment_history` secara kondisional, namun kontrak backend saat ini hanya mengembalikan ringkasan `payment`.
4. **Filter `search` dan `payment_method` pada `/payments` tidak didukung server.** `PaymentsPage` melakukan client-side filtering setelah `getAllPayments` mengambil data; ini aman untuk volume MVP tetapi perlu diperhatikan jika data tumbuh besar.
5. **Direktori invoice berbasis `/orders`.** Karena belum ada endpoint list invoice terpisah, `InvoicesPage` memakai daftar pesanan dan menurunkan nomor invoice di sisi tampilan daftar.

### 6.2 Asumsi

- Backend tetap menjadi otoritas perhitungan `total_paid`, `outstanding`, `payment_status` pesanan, dan validasi overpayment.
- Enum backend tetap: `payment_type` = `DP|Pelunasan|Lainnya`, `payment_method` = `Transfer|Cash|Lainnya`, `payment_status` transaksi = `Pending|Confirmed|Rejected`.
- Nomor invoice backend konsisten dengan pola `INV-` yang diturunkan dari `order_code` `ORD-...`.

### 6.3 Risiko Tersisa

| Risiko | Dampak | Mitigasi Saat Ini | Rekomendasi Lanjut |
|---|---|---|---|
| Perbedaan perilaku cetak antar browser | Layout PDF bisa bergeser | A4 portrait, print-color-adjust, break-inside-avoid, print:hidden sudah diterapkan | Uji manual Chrome/Edge/Firefox dan simpan baseline PDF |
| Volume transaksi besar pada `/payments` saat search/method aktif | Banyak request paginasi karena `getAllPayments` | Batas `MAX_ALL_PAGES=20`, `ALL_PAGE_SIZE=100` | Tambahkan dukungan `search`/`payment_method` di backend atau endpoint agregasi |
| Kontrak invoice berubah | Field dokumen bisa kosong/salah | Akses defensif (`?.`, fallback `—`, `BUSINESS_INFO`) | Tambahkan contract test/smoke test API |
| Inkonsistensi status turunan pesanan | User melihat status berbeda antar halaman | Semua status finansial dibaca dari backend dan cache diinvalidasi lintas payments/orders/invoices | Jalankan TC-PAY-07/10 dan TC-INV-04/06 pada backend live |

### 6.4 Hasil Verifikasi Teknis yang Sudah Dijalankan

- `npm run build` pada `sevenluck-frontend/` **berhasil**: 1932 modul, output JS `810.29 kB` dan CSS `62.99 kB`, tanpa error. Satu-satunya peringatan adalah ukuran chunk > 500 kB yang tidak memblokir build.
- Pemeriksaan CSS hasil build mengonfirmasi keberadaan aturan `A4 portrait`, `print-color-adjust`, `break-inside`, dan `@page`.
- Pemeriksaan `git status` menunjukkan perubahan hanya pada `sevenluck-frontend/`; tidak ada perubahan pada `sevenluck-backend/`. File `sevenluck-frontend/.env` tetap ada, diabaikan oleh `.gitignore`, dan tidak ikut tercatat di `git status`.
