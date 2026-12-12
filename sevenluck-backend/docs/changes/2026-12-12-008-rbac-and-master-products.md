# 2026-12-12 - RBAC Admin/Superadmin dan Master Data Produk

## Ringkasan

Menambahkan pembatasan akses berbasis role (`admin` / `superadmin`), manajemen akun admin, serta master data produk untuk mendukung dropdown dan insert cepat pada form pesanan.

## Perubahan

- Migrasi `004_rbac_and_master_products.sql`:
  - Kolom `users.role VARCHAR(20) NOT NULL DEFAULT 'admin'` dengan CHECK `admin`/`superadmin`.
  - Kolom `users.is_active BOOLEAN NOT NULL DEFAULT TRUE`.
  - Promosi otomatis akun lama beremail `superadmin%` menjadi `superadmin`.
  - Tabel `master_products` dengan `default_price`, `category`, `is_active`, trigger `updated_at`, dan unique index `LOWER(TRIM(name))`.
  - Seed idempoten 10 produk awal (`ON CONFLICT DO NOTHING`).
- Environment & seed:
  - `SEED_SUPERADMIN_NAME`, `SEED_SUPERADMIN_EMAIL`, `SEED_SUPERADMIN_PASSWORD` (punya default).
  - `database/seeds/001_admin.js` meng-upsert dua akun dengan role masing-masing.
- Autentikasi & RBAC:
  - `sanitizeUser` dan `GET /auth/me` menyertakan `role` dan `is_active`.
  - Login menolak akun nonaktif dengan `403 FORBIDDEN`.
  - JWT memuat `role`; middleware `authenticate` membaca `req.user.role` dengan fallback `admin`.
  - Middleware `authorizeRoles(...allowedRoles)` mengembalikan `403 FORBIDDEN` bila role tidak diizinkan.
- Modul users (khusus `superadmin`):
  - `GET /api/v1/users` (filter `search`, `role`).
  - `POST /api/v1/users` (password bcrypt salt rounds 12, email unik).
  - `PATCH /api/v1/users/:id` (nama/role/is_active; cegah superadmin menonaktifkan atau menurunkan role sendiri).
- Modul master products:
  - `GET /api/v1/master-products` dan `POST /api/v1/master-products` untuk semua user login.
  - `PUT` dan `DELETE /api/v1/master-products/:id` khusus `superadmin`.
  - Delete bersifat soft-deactivate agar riwayat order lama tetap aman.
- Analytics tetap dapat diakses semua user login agar dashboard `admin` tidak rusak.

## Catatan

- Jalankan `npm run migrate` lalu `npm run seed` setelah pull/update.
- Akun seed superadmin default: `superadmin@sevenluck.com` / `superadmin123` (ubah melalui env).
- Unit test baru: `tests/unit/rbacAndMaster.test.js`; total `npm test` menjadi 31/31 lolos.
