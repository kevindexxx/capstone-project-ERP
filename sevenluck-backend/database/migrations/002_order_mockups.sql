-- Tambah kolom mockup desain pada pesanan
-- Menyimpan array URL mockup (JSONB) agar kompatibel dengan payload frontend (mockup_urls).

BEGIN;

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS mockup_urls JSONB NOT NULL DEFAULT '[]'::jsonb;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'orders_mockup_urls_is_array'
  ) THEN
    ALTER TABLE orders
      ADD CONSTRAINT orders_mockup_urls_is_array
      CHECK (jsonb_typeof(mockup_urls) = 'array');
  END IF;
END $$;

COMMIT;
