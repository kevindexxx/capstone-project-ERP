# Perubahan 2026-11-30-001 - Initial Backend

## Tujuan

Mewujudkan fondasi backend Sevenluck ERP sesuai PRD `Product_Requirements_Document_ERP_1.md` bagian 3.3, 4, 5, 6, 7, 10, dan 11.

## File baru (ringkasan per grup)

### Root proyek

- `package.json` - dependency dan script `dev`, `start`, `migrate`, `seed`, `import:historical`, `test`.
- `.env.example` - template konfigurasi backend.
- `.gitignore` - mencegah `.env`, `node_modules`, dan log masuk repository.
- `README.md` - panduan cepat.

### Konfigurasi dan infra

- `src/config/environment.js` - validasi env memakai Joi; production mewajibkan `DATABASE_URL` dan `JWT_SECRET` minimal 32 karakter.
- `src/config/database.js` - `pg.Pool`, `query`, `getClient`, `transaction`, `healthCheck`, `close`.
- `src/app.js` - CORS sesuai `FRONTEND_URL`, JSON parser, mount `/api/v1`, notFound, error handler.
- `src/server.js` - start server dan graceful shutdown.

### Database

- `database/migrations/001_init.sql` - schema lengkap.
- `database/run-migration.js` - runner migrasi.
- `database/seeds/001_admin.js` - upsert admin dengan bcrypt hash.
- `database/import-historical-sales.js` - import CSV Data Science; baris tidak valid ditandai `unverified_anomaly`.

### Layer aplikasi

- `src/utils/` - response standar, `AppError`, async handler, parse ID, kode order/invoice, kalkulasi pembayaran, transisi status.
- `src/validators/` - Joi schema auth, order, payment, analytics, AI, dan common ISO date.
- `src/middlewares/` - authenticate JWT, validate Joi, notFound, centralized error handler.
- `src/repositories/` - query SQL terparameterisasi untuk order, payment, analytics, AI log.
- `src/services/` - business logic dan database transaction.
- `src/controllers/` - request/response adapter.
- `src/routes/` - definisi endpoint dan proteksi auth.

### Testing dan dokumentasi

- `tests/unit/*.test.js` - 12 test kasus.
- `docs/` - changelog, catatan ini, dan dokumen modul.
- `docs/README.md` di root workspace sebagai indeks bersama tim.

## Perilaku yang diimplementasikan

1. Semua endpoint internal memerlukan `Authorization: Bearer <token>`; tanpa token menghasilkan `401`.
2. Pesanan dibuat dalam satu transaksi: header order + item + status awal `Baru` + penandaan AI log bila ada.
3. `order_code` unik dari sequence PostgreSQL dengan format `ORD-YYYYMM-XXXX`.
4. Total pesanan dihitung ulang backend dari `quantity * unit_price`.
5. Pembayaran baru selalu berstatus `Pending`; hanya `Confirmed` yang masuk perhitungan.
6. Status pembayaran pesanan diturunkan: `Belum Bayar`, `DP`, atau `Lunas`.
7. Transisi status pengerjaan hanya `Baru -> Diproses -> Selesai` dan dicatat di `order_status_history`.
8. Soft delete tidak menghapus pembayaran maupun riwayat status.
9. Analytics memisahkan data historis dan operasional agar tidak terjadi double counting.
10. AI hanya mengembalikan draft; teks mentah tidak disimpan di database.

## Verifikasi

```text
npm test
# tests 12, pass 12, fail 0

curl /                         -> 200
curl /api/v1/orders (tanpa token) -> 401
```

## Dampak ke tim lain

- Frontend: kontrak API tersedia di [`../03-api.md`](../03-api.md).
- Data Science: format CSV dan aturan import ada di [`../05-integrations.md`](../05-integrations.md).
- Next-Gen AI: format request/response dan schema output ada di [`../05-integrations.md`](../05-integrations.md).
