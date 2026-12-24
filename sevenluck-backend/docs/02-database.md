# 02 - Database

Sumber DDL:
- [`../database/migrations/001_init.sql`](../database/migrations/001_init.sql)
- [`../database/migrations/002_order_mockups.sql`](../database/migrations/002_order_mockups.sql)
- [`../database/migrations/003_uploaded_mockups.sql`](../database/migrations/003_uploaded_mockups.sql)
- [`../database/migrations/004_rbac_and_master_products.sql`](../database/migrations/004_rbac_and_master_products.sql)
- [`../database/migrations/005_enrich_historical_sales.sql`](../database/migrations/005_enrich_historical_sales.sql)

## Daftar tabel

| Tabel | Fungsi | Catatan penting |
|-------|--------|-----------------|
| `users` | Akun internal | Password hanya `password_hash` (bcrypt); `role` (`admin` / `superadmin`), `is_active` untuk menonaktifkan akun |
| `master_products` | Master data produk | Nama unik case-insensitive; `is_active` untuk soft-deactivate agar riwayat order aman |
| `orders` | Header pesanan | `order_code` unik, `work_status`, `total_amount`, `deleted_at`, `mockup_urls` (JSONB array URL) |
| `order_items` | Rincian produk | `subtotal = quantity * unit_price` (CHECK), `size_breakdown JSONB` |
| `payments` | Transaksi pembayaran | Sumber kebenaran pembayaran; default `Pending` |
| `payment_status_history` | Audit status transaksi | Dicatat saat status berubah |
| `order_status_history` | Audit status pengerjaan | Dicatat saat order dibuat dan status diubah |
| `historical_sales` | Dataset DS tervalidasi | `validation_flag`: `verified` / `unverified_anomaly`; kolom pelengkap selaras `orders_clean.csv`; `source_reference` unik |
| `ai_extraction_logs` | Riwayat ekstraksi AI | Menyimpan output terstruktur + metadata, bukan teks mentah |
| `uploaded_mockups` | File mockup desain | `file_data` (BYTEA), disajikan via `/uploads/mockups/:id` |

## Relasi

```text
users 1 ---< orders 1 ---< order_items
                  |
                  +---< payments 1 ---< payment_status_history
                  |
                  +---< order_status_history
ai_extraction_logs 0..1 ---> orders.source_ai_log_id

historical_sales: tidak berelasi dengan orders (sumber data berbeda)
```

## Keputusan desain

1. **Tidak ada `paid_amount` / `payment_status` di `orders` sebagai sumber kebenaran.**  
   Keduanya dihitung dari `payments` yang berstatus `Confirmed`. Endpoint boleh mengembalikan nilai turunan untuk keperluan tampilan.

2. **Invoice tidak punya tabel sendiri.**  
   Invoice dibuat dinamis dari data order terbaru sesuai keputusan MVP PRD.

3. **Data pelanggan disimpan langsung di `orders`.**  
   Modul CRM terpisah masuk future development.

4. **Soft delete.**  
   `DELETE /orders/:id` hanya mengisi `deleted_at`. Item, pembayaran, dan riwayat status tetap tersimpan.

5. **Nomor order unik.**  
   Sequence `order_code_seq` dipakai dalam transaksi, lalu diformat `ORD-YYYYMM-XXXX`. Sequence tidak di-reset tiap bulan agar tidak bentrok.

6. **Nomor invoice deterministik.**  
   `INV-YYYYMM-XXXX` diturunkan dari `order_code`; tidak berubah saat invoice dibuka ulang.

7. **RBAC disimpan langsung di `users`.**
   Role hanya `admin` atau `superadmin`. Akun nonaktif (`is_active = false`) tidak boleh login. Kompatibilitas data lama: email yang diawali `superadmin` otomatis dipromosikan saat migrasi.

8. **Master produk memakai soft-deactivate.**
   `DELETE /master-products/:id` mengisi `is_active = FALSE`, bukan menghapus baris. Data order lama tetap valid karena `order_items.product_type` menyimpan teks produk.

9. **Nama master produk unik case-insensitive.**
   Unique index `LOWER(TRIM(name))` mencegah duplikat seperti `Kaos Sablon` dan `kaos sablon`. Jika produk nonaktif dibuat ulang, baris lama diaktifkan kembali.

10. **Dataset historis diselaraskan dengan `orders_clean.csv`.**
    Migrasi `005_enrich_historical_sales.sql` menambahkan 14 kolom pelengkap (`source_month`, `deadline_date`, `lead_time_days`, `customer_name`, `unit_price_avg`, `order_status`, `payment_method`, `payment_status`, `dp_amount`, `remaining_amount`, `notes`, `payment_raw`, `recipient`, `raw_flag_data`). Unique index `idx_historical_sales_source_ref` memungkinkan import ulang memakai `ON CONFLICT (source_reference) DO UPDATE` tanpa data ganda.

## Index

| Index | Tujuan |
|-------|--------|
| `idx_orders_order_date` | Filter dan analytics periode pesanan |
| `idx_orders_deadline` | Sorting deadline terdekat |
| `idx_orders_work_status` | Filter status pengerjaan |
| `idx_orders_customer_name` | Pencarian nama pelanggan |
| `idx_payments_order_id` | Aggregate pembayaran per order |
| `idx_payments_status` | Filter pembayaranConfirmed |
| `idx_historical_sales_date` | Analytics historis per tanggal |
| `idx_historical_sales_source_ref` | Keunikan `source_reference` untuk upsert import ulang |
| `idx_historical_sales_validation_flag` | Filter data historis verified/unverified |
| `idx_ai_logs_created_at` | Riwayat AI terbaru |
| `idx_master_products_name_lower` | Keunikan nama produk case-insensitive |
| `idx_master_products_is_active` | Filter produk aktif untuk dropdown |

## Transaksi database

Operasi multi-tabel dibungkus `db.transaction(callback)`:

- **Buat pesanan:** `nextval` -> insert `orders` -> insert `order_items` -> insert status awal `Baru` -> opsional tandai AI log terpakai.
- **Ubah status:** update `orders.work_status` + insert `order_status_history`.
- **Buat pembayaran:** insert `payments` + insert history `Pending`.
- **Ubah status pembayaran:** lock row (`FOR UPDATE`), validasi batas total, update status + insert `payment_status_history`.
- **Import CSV:** seluruh baris dalam satu transaksi.

Jika salah satu query gagal, `ROLLBACK` dijalankan otomatis.

## Migrasi dan seed

```bash
npm run migrate
npm run seed
```

Seed Admin & Superadmin memakai:

- `SEED_ADMIN_NAME`
- `SEED_ADMIN_EMAIL`
- `SEED_ADMIN_PASSWORD`
- `SEED_SUPERADMIN_NAME`
- `SEED_SUPERADMIN_EMAIL`
- `SEED_SUPERADMIN_PASSWORD`

Seed membuat/upsert dua akun: `SEED_ADMIN_EMAIL` dengan `role = 'admin'` dan `SEED_SUPERADMIN_EMAIL` dengan `role = 'superadmin'`. Perintah seed bersifat upsert berdasarkan email, sehingga aman dijalankan ulang dan akan mengaktifkan kembali akun seed.

## Pembersihan data dummy

```bash
npm run clear:dummy -- --yes
npm run clear:dummy -- --yes --admin-password=password_baru
```

Skrip `database/clear-dummy-data.js` mengosongkan tabel operasional uji (`uploaded_mockups`, `payment_status_history`, `order_status_history`, `payments`, `order_items`, `orders`, `ai_extraction_logs`), menghapus akun uji tambahan, mereset `order_code_seq` ke `1`, dan opsional memperbarui password akun admin seed. `historical_sales` dan `master_products` sengaja tidak dihapus. Seluruh operasi dijalankan dalam satu transaksi dan memerlukan flag `--yes`.
