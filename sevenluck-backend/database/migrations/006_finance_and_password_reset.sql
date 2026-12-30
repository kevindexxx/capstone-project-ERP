-- 006_finance_and_password_reset.sql
-- Addendum Fase 7: Modul Keuangan Arus Kas & Autentikasi (Lupa Password)
-- Idempoten: aman dijalankan berulang.

BEGIN;

-- =====================================================
-- 1. TABEL PENGELUARAN (expenses)
-- =====================================================
CREATE TABLE IF NOT EXISTS expenses (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id),
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  category VARCHAR(50) NOT NULL CHECK (
    category IN ('Bahan Baku', 'Sablon & Tinta', 'Operasional', 'Gaji & Upah', 'Pengiriman', 'Peralatan', 'Lainnya')
  ),
  description VARCHAR(150) NOT NULL,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  payment_method VARCHAR(50) NOT NULL CHECK (payment_method IN ('Transfer', 'Cash', 'Lainnya')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(expense_date);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category);
CREATE INDEX IF NOT EXISTS idx_expenses_deleted_at ON expenses(deleted_at);

-- Trigger updated_at (pakai fungsi set_updated_at() yang sudah ada dari 001)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_expenses_updated_at'
  ) THEN
    CREATE TRIGGER trg_expenses_updated_at
      BEFORE UPDATE ON expenses
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at();
  END IF;
END $$;

-- =====================================================
-- 2. TABEL PENGATURAN SALDO AWAL (cash_balance_settings)
-- =====================================================
CREATE TABLE IF NOT EXISTS cash_balance_settings (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  opening_balance NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (opening_balance >= 0),
  effective_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  updated_by BIGINT REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cash_balance_settings_effective_date
  ON cash_balance_settings(effective_date DESC, id DESC);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_cash_balance_settings_updated_at'
  ) THEN
    CREATE TRIGGER trg_cash_balance_settings_updated_at
      BEFORE UPDATE ON cash_balance_settings
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at();
  END IF;
END $$;

-- =====================================================
-- 3. TABEL TOKEN RESET PASSWORD (password_reset_tokens)
-- =====================================================
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_user_id ON password_reset_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_password_reset_expires_at ON password_reset_tokens(expires_at);

COMMIT;
