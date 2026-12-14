# 2026-12-14 - Dataset `orders_clean.csv` dan Export CSV/XLSX Superadmin

## Ringkasan

Menambahkan dukungan penuh dataset Data Science `orders_clean.csv` ke tabel `historical_sales`, importer idempoten, serta endpoint export CSV/XLSX khusus `superadmin` yang seluruh file-nya dibuat di memory.

## Perubahan

- Migrasi `005_enrich_historical_sales.sql` (idempoten):
  - 14 kolom pelengkap `historical_sales`: `source_month`, `deadline_date`, `lead_time_days`, `customer_name`, `unit_price_avg`, `order_status`, `payment_method`, `payment_status`, `dp_amount`, `remaining_amount`, `notes`, `payment_raw`, `recipient`, `raw_flag_data`.
  - Backfill `source_month` dari `transaction_date`.
  - Deduplikasi `source_reference` lama, lalu unique index `idx_historical_sales_source_ref`.
  - Index tambahan `idx_historical_sales_validation_flag`.
- Importer `database/import-historical-sales.js`:
  - Mendukung header lama dan seluruh header `orders_clean.csv`.
  - `validation_flag = 'unverified_anomaly'` bila `flag_data` terisi, flag sumber `unverified_anomaly`, tanggal kosong, atau nominal null/negatif; `anomaly_note` diisi dari `flag_data`/`anomaly_note`.
  - Upsert `INSERT ... ON CONFLICT (source_reference) DO UPDATE` sehingga aman dijalankan ulang.
  - Normalisasi tanggal ISO/`dd-mm-yyyy` tanpa pergeseran zona waktu.
- Endpoint `GET /api/v1/analytics/export`:
  - Khusus `superadmin`; endpoint analytics lain tetap dapat diakses `admin`.
  - Query `start_date`, `end_date`, `source`, dan `format` (`csv`/`xlsx`).
  - CSV RFC-4180 dengan BOM UTF-8; XLSX berisi sheet `Ringkasan` dan `Data Penjualan` (header gelap `#171717`, autofilter, lebar proporsional, format Rupiah).
  - Nama file `sevenluck-sales-<source>-<YYYY-MM-DD>.<ext>` dan `Content-Disposition` diekspos melalui CORS.
- Dependency baru: `exceljs` (`^4.4.0`).
- Unit test baru `tests/unit/export.test.js`; total `npm test` menjadi 41/41 lolos.

## Catatan

- Jalankan `npm run migrate` sebelum `npm run import:historical` agar unique index dan kolom baru tersedia.
- Contoh: `npm run import:historical -- database/data/orders_clean.csv`.
- Tidak ada file sementara di disk; generasi CSV/XLSX memakai string/Buffer agar kompatibel dengan Vercel Serverless.
