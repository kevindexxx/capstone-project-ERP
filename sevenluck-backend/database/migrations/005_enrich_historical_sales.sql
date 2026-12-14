-- Melengkapi tabel historical_sales agar selaras dengan dataset
-- orders_clean.csv dari tim Data Science (19 kolom sumber + metadata import).
-- Migrasi ini idempoten sehingga aman dijalankan berulang kali.

BEGIN;

ALTER TABLE historical_sales
  ADD COLUMN IF NOT EXISTS source_month VARCHAR(20),
  ADD COLUMN IF NOT EXISTS deadline_date DATE,
  ADD COLUMN IF NOT EXISTS lead_time_days INTEGER,
  ADD COLUMN IF NOT EXISTS customer_name VARCHAR(150),
  ADD COLUMN IF NOT EXISTS unit_price_avg NUMERIC(14,2),
  ADD COLUMN IF NOT EXISTS order_status VARCHAR(30),
  ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50),
  ADD COLUMN IF NOT EXISTS payment_status VARCHAR(50),
  ADD COLUMN IF NOT EXISTS dp_amount NUMERIC(14,2),
  ADD COLUMN IF NOT EXISTS remaining_amount NUMERIC(14,2),
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS payment_raw TEXT,
  ADD COLUMN IF NOT EXISTS recipient VARCHAR(100),
  ADD COLUMN IF NOT EXISTS raw_flag_data TEXT;

-- Data lama hanya memiliki transaction_date. Isi sumber_bulan agar export
-- historis tetap memiliki bulan sumber yang konsisten.
UPDATE historical_sales
SET source_month = TO_CHAR(transaction_date, 'YYYY-MM')
WHERE source_month IS NULL
  AND transaction_date IS NOT NULL;

-- Referensi sumber harus unik sebelum import ulang memakai
-- ON CONFLICT (source_reference) DO UPDATE. Hapus duplikat lama dengan
-- menyisakan baris terbaru (id terbesar) agar migrasi tidak gagal.
DELETE FROM historical_sales older
USING historical_sales newer
WHERE older.id < newer.id
  AND older.source_reference = newer.source_reference;

CREATE UNIQUE INDEX IF NOT EXISTS idx_historical_sales_source_ref
  ON historical_sales (source_reference);

CREATE INDEX IF NOT EXISTS idx_historical_sales_validation_flag
  ON historical_sales (validation_flag);

COMMIT;
