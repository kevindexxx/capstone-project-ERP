-- RBAC pengguna dan master data produk
-- Menambah role/is_active pada users serta tabel master_products yang dapat
-- dipakai sebagai sumber dropdown produk pada form pesanan.

BEGIN;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'admin';

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'users_role_check'
  ) THEN
    ALTER TABLE users
      ADD CONSTRAINT users_role_check
      CHECK (role IN ('admin', 'superadmin'));
  END IF;
END $$;

-- Kompatibilitas data lama: akun seed superadmin otomatis dipromosikan.
UPDATE users
SET role = 'superadmin'
WHERE LOWER(email) LIKE 'superadmin%'
  AND role <> 'superadmin';

CREATE TABLE IF NOT EXISTS master_products (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  default_price NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (default_price >= 0),
  category VARCHAR(50),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_master_products_name_lower
  ON master_products (LOWER(TRIM(name)));

CREATE INDEX IF NOT EXISTS idx_master_products_is_active
  ON master_products (is_active);

DROP TRIGGER IF EXISTS trg_master_products_updated_at ON master_products;
CREATE TRIGGER trg_master_products_updated_at
  BEFORE UPDATE ON master_products
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

INSERT INTO master_products (name, default_price, category)
VALUES
  ('Kaos Sablon', 0, 'Kaos'),
  ('Kaos Polos', 0, 'Kaos'),
  ('Polo Shirt', 0, 'Polo'),
  ('Kemeja', 0, 'Kemeja'),
  ('Jaket', 0, 'Jaket'),
  ('Hoodie', 0, 'Hoodie'),
  ('Jersey', 0, 'Jersey'),
  ('Totebag', 0, 'Tas'),
  ('Seragam', 0, 'Seragam'),
  ('Lainnya', 0, 'Lainnya')
ON CONFLICT DO NOTHING;

COMMIT;
