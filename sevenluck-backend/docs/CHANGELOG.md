# Changelog Backend Sevenluck ERP

Format: `[YYYY-MM-DD] versi/entri - ringkasan perubahan`.

## [2026-12-14] 0.1.8 - Dataset `orders_clean.csv` dan export CSV/XLSX superadmin

Status: **Selesai**, unit test **41/41 lolos**.

- [x] Migrasi `005_enrich_historical_sales.sql`: 14 kolom pelengkap `historical_sales`, backfill `source_month`, deduplikasi `source_reference`, unique index `idx_historical_sales_source_ref`, dan index `validation_flag`.
- [x] Importer mendukung header lama + `orders_clean.csv`, aturan `validation_flag` baru, normalisasi tanggal bebas zona waktu, dan upsert `ON CONFLICT (source_reference) DO UPDATE`.
- [x] Endpoint `GET /api/v1/analytics/export` khusus `superadmin`; endpoint analytics lain tetap terbuka untuk `admin`.
- [x] Export CSV RFC-4180 + BOM UTF-8 dan XLSX (`Ringkasan`, `Data Penjualan`) dibuat sepenuhnya di memory.
- [x] Header XLSX gelap `#171717`, autofilter, lebar kolom proporsional, dan format Rupiah.
- [x] CORS mengekspos `Content-Disposition`; dependency `exceljs` ditambahkan.
- [x] Unit test `export.test.js` untuk CSV escaping, mapper `orders_clean.csv`, validator export, dan workbook XLSX.
- [x] Dokumentasi database, API, testing, README, dan changelog diperbarui.

Detail: [`changes/2026-12-14-009-analytics-export-dataset.md`](changes/2026-12-14-009-analytics-export-dataset.md).

## [2026-12-12] 0.1.7 - RBAC admin/superadmin dan master data produk

Status: **Selesai**, unit test **31/31 lolos**.

- [x] Migrasi `004_rbac_and_master_products.sql`: kolom `users.role` (`admin`/`superadmin`) dan `users.is_active`, plus promosi otomatis akun beremail `superadmin%`.
- [x] Tabel `master_products` dengan nama unik case-insensitive, trigger `updated_at`, dan seed 10 produk awal yang idempoten.
- [x] Env opsional seed superadmin (`SEED_SUPERADMIN_*`) dengan default; `.env.example` diperbarui.
- [x] Seed `001_admin.js` meng-upsert dua akun: admin dan superadmin beserta role-nya.
- [x] Login menolak akun nonaktif (`403`), JWT memuat `role`, `sanitizeUser`/`getMe` mengembalikan `role` dan `is_active`.
- [x] Middleware `authorizeRoles(...allowedRoles)` ditambahkan; token lama tanpa role diperlakukan sebagai `admin`.
- [x] Modul users: list, register admin/superadmin, dan update nama/role/status (khusus superadmin, cegah perubahan diri sendiri).
- [x] Modul master products: list/create untuk semua user login; update/delete khusus superadmin dengan soft-deactivate.
- [x] Endpoint analytics tetap dapat diakses seluruh user login agar dashboard admin berfungsi.
- [x] Unit test `rbacAndMaster.test.js` untuk `authorizeRoles` dan validator users/master products.
- [x] Dokumentasi database, API, changelog, dan versi `package.json` diperbarui.

Detail: [`changes/2026-12-12-008-rbac-and-master-products.md`](changes/2026-12-12-008-rbac-and-master-products.md).

## [2026-12-10] 0.1.6 - API upload mockup desain order

Status: **Selesai**, unit test **18/18 lolos**.

- [x] Endpoint `POST /api/v1/uploads/mockups` (multipart, field `files`, maks 5 file, 5MB, JPG/PNG/WEBP).
- [x] Endpoint `DELETE /api/v1/uploads/mockups/:id` untuk hapus file mockup.
- [x] File mockup disimpan di DB (`uploaded_mockups`) dan disajikan publik via `GET /uploads/mockups/:id` (kompatibel Vercel).
- [x] Kolom `mockup_urls` (JSONB array) ditambahkan ke `orders` (migrasi `002_order_mockups.sql`).
- [x] Create/update/list/detail order mendukung `mockup_urls`.
- [x] Dokumentasi API/database/changelog diperbarui.

Detail: [`changes/2026-12-10-007-order-mockup-upload-api.md`](changes/2026-12-10-007-order-mockup-upload-api.md).

## [2026-12-02] 0.1.5 - Hapus persiapan deploy Render

Status: **Selesai**, unit test **18/18 lolos**.

- [x] `render.yaml`, `docs/10-deployment.md`, dan catatan perubahan deploy Render dihapus.
- [x] Referensi Render dibersihkan dari README, indeks docs, setup, testing, dan keputusan teknis.
- [x] Catatan 0.1.4 ditulis ulang agar hanya membahas validasi `FRONTEND_URL`.
- [x] PRD sumber tidak diubah; versi dinaikkan ke `0.1.5`.

Detail: [`changes/2026-12-02-006-remove-render-deployment.md`](changes/2026-12-02-006-remove-render-deployment.md).

## [2026-11-30] 0.1.4 - Validasi FRONTEND_URL multi-origin

Status: **Selesai**, unit test **18/18 lolos**.

- [x] `FRONTEND_URL` sekarang menerima beberapa origin dipisah koma; unit test ditambahkan.
- [x] Scheme selain HTTP/HTTPS tetap ditolak.
- [x] Versi dinaikkan ke `0.1.4`.

Detail: [`changes/2026-11-30-005-frontend-url-multi-origin.md`](changes/2026-11-30-005-frontend-url-multi-origin.md).

## [2026-11-30] 0.1.3 - Koleksi Postman dan perbaikan kode order

Status: **Selesai**, unit test **16/16 lolos**, smoke alur login → order → DP → confirm → invoice **berhasil**.

- [x] Koleksi Postman dan environment lokal ditambahkan di `docs/postman/`.
- [x] Token, `orderId`, dan `paymentId` diisi otomatis oleh test script Postman.
- [x] `generateOrderCode` diperbaiki agar menerima string tanggal ISO dari Joi; bug `date.getUTCFullYear is not a function` hilang.
- [x] Unit test untuk input string ISO dan tanggal invalid ditambahkan.
- [x] Panduan `docs/09-postman.md` dan catatan koneksi frontend dibuat.
- [x] Status pengujian diperbarui; versi dinaikkan ke `0.1.3`.

Detail: [`changes/2026-11-30-004-postman-and-order-code-fix.md`](changes/2026-11-30-004-postman-and-order-code-fix.md).

## [2026-11-30] 0.1.2 - Setup database lokal dan perbaikan email seed

Status: **Selesai**, migrasi + seed **berhasil**, unit test **15/15 lolos**, health check database **up**.

- [x] `setup-local-db.ps1` menerima `-PgAdminPassword` / `PG_ADMIN_PASSWORD` untuk mode non-interaktif tanpa membocorkan password.
- [x] Role `sevenluck_app` dan database `sevenluck_erp` dibuat; `DATABASE_URL` + `DB_SSL` ditulis ke `.env`.
- [x] `PORT` lokal diset `5055` karena port 5000 terblokir di mesin pengembangan.
- [x] Email seed diubah ke domain `.com` karena validasi Joi menolak TLD `.test`.
- [x] Dokumentasi setup dan quick start diperbarui; versi dinaikkan ke `0.1.2`.

Detail: [`changes/2026-11-30-003-local-database-setup.md`](changes/2026-11-30-003-local-database-setup.md).

## [2026-11-30] 0.1.1 - Perbaikan analytics, importer, dan test runner

Status: **Selesai**, unit test **15/15 lolos**, seluruh file `.js` lolos `node --check`.

- [x] Perbaikan placeholder query filter tanggal pada `/analytics/sales-trend`.
- [x] Normalisasi nominal CSV untuk format rupiah Indonesia.
- [x] Importer dapat diimpor oleh test runner tanpa menjalankan main.
- [x] Pesan error port lebih jelas saat `EACCES`/`EADDRINUSE`.
- [x] `cross-env NODE_ENV=test` ditambahkan ke script test.
- [x] Unit test importer ditambahkan (total 15 test).

Detail: [`changes/2026-11-30-002-analytics-import-fixes.md`](changes/2026-11-30-002-analytics-import-fixes.md).

## [2026-11-30] 0.1.0 - Fondasi backend lengkap

Status: **Selesai dibuat**, unit test **12/12 lolos**, smoke test publik/auth **lolos**.

### Dimuat dalam perubahan ini

- [x] Setup proyek `sevenluck-backend` (Node.js + Express + Joi + pg + JWT + bcrypt).
- [x] Konfigurasi environment tervalidasi Joi dan `.env.example`.
- [x] Database pool, helper transaksi, health check, dan graceful shutdown.
- [x] Response standar `status/message/data/meta` dan error handler terpusat.
- [x] Migrasi awal: `users`, `orders`, `order_items`, `payments`, `payment_status_history`, `order_status_history`, `historical_sales`, `ai_extraction_logs`, sequence, index, dan trigger `updated_at`.
- [x] Seed admin dan importer CSV `historical_sales`.
- [x] Autentikasi login/logout/me dengan JWT dan bcrypt.
- [x] Orders API: create, list+filter+search+sort+pagination, detail, update, status transition, history, soft delete.
- [x] Payments API: create DP/pelunasan, confirm/reject dengan audit trail, ringkasan pembayaran.
- [x] Invoice API: dynamic invoice generation dan alias endpoint.
- [x] Analytics API: summary KPI, sales trend, status breakdown, data quality.
- [x] AI API: proxy ekstraksi teks, validasi output, log riwayat, dan fallback error.
- [x] Validasi Joi seluruh request dan query.
- [x] Unit test utilitas dan validator.
- [x] Folder dokumentasi `docs/` di root workspace dan di dalam backend.

Detail perubahan: [`changes/2026-11-30-001-initial-backend.md`](changes/2026-11-30-001-initial-backend.md).

### Catatan penting

- Port 5000 tidak tersedia di mesin pengembangan saat smoke test; gunakan `PORT=5055` atau port lain yang tersedia.
- Aturan DP 50% disiapkan sebagai flag `STRICT_DP_50_PERCENT`, default `false`, karena PRD menandainya **perlu konfirmasi PIC**.
- Endpoint AI memerlukan `AI_SERVICE_URL` dari tim Next-Gen AI. Tanpa itu, backend mengembalikan `503 AI_SERVICE_UNAVAILABLE` dan frontend tetap bisa memakai form manual.
