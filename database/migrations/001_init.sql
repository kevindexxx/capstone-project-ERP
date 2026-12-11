-- Sevenluck ERP - skema awal
-- Sesuai PRD section 5. Tabel payments menjadi sumber kebenaran pembayaran.

BEGIN;

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_extraction_logs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  extracted_json JSONB,
  model_used VARCHAR(80),
  status VARCHAR(20) NOT NULL DEFAULT 'failed'
    CHECK (status IN ('success', 'partial', 'failed')),
  error_message TEXT,
  latency_ms INTEGER,
  is_applied_to_order BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE SEQUENCE IF NOT EXISTS order_code_seq;

CREATE TABLE IF NOT EXISTS orders (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_code VARCHAR(30) UNIQUE NOT NULL,
  user_id BIGINT NOT NULL REFERENCES users(id),
  customer_name VARCHAR(120) NOT NULL,
  customer_contact VARCHAR(50) NOT NULL,
  customer_segment VARCHAR(50)
    CHECK (customer_segment IS NULL OR customer_segment IN (
      'Pribadi', 'Perusahaan', 'Sekolah', 'Komunitas', 'EO', 'Lainnya'
    )),
  order_channel VARCHAR(50) NOT NULL
    CHECK (order_channel IN (
      'WhatsApp Business', 'Media Sosial', 'Marketplace', 'Offline Store'
    )),
  order_date DATE NOT NULL DEFAULT CURRENT_DATE,
  deadline_date DATE NOT NULL,
  delivery_method VARCHAR(30) NOT NULL
    CHECK (delivery_method IN ('Offline', 'Ekspedisi')),
  work_status VARCHAR(20) NOT NULL DEFAULT 'Baru'
    CHECK (work_status IN ('Baru', 'Diproses', 'Selesai')),
  total_amount NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  notes TEXT,
  source_ai_log_id BIGINT REFERENCES ai_extraction_logs(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CHECK (deadline_date >= order_date)
);

CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_type VARCHAR(80) NOT NULL,
  material_source VARCHAR(30) NOT NULL
    CHECK (material_source IN ('Bahan Sevenluck', 'Bawa Bahan Sendiri')),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(14,2) NOT NULL CHECK (unit_price >= 0),
  subtotal NUMERIC(14,2) NOT NULL CHECK (subtotal >= 0),
  color VARCHAR(50),
  size_breakdown JSONB,
  item_notes TEXT,
  CHECK (subtotal = quantity * unit_price)
);

CREATE TABLE IF NOT EXISTS payments (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id),
  payment_type VARCHAR(20) NOT NULL
    CHECK (payment_type IN ('DP', 'Pelunasan', 'Lainnya')),
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  payment_method VARCHAR(50) NOT NULL
    CHECK (payment_method IN ('Transfer', 'Cash', 'Lainnya')),
  payment_status VARCHAR(20) NOT NULL DEFAULT 'Pending'
    CHECK (payment_status IN ('Pending', 'Confirmed', 'Rejected')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payment_status_history (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  payment_id BIGINT NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  changed_by BIGINT NOT NULL REFERENCES users(id),
  old_status VARCHAR(20),
  new_status VARCHAR(20) NOT NULL
    CHECK (new_status IN ('Pending', 'Confirmed', 'Rejected')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_status_history (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id),
  user_id BIGINT NOT NULL REFERENCES users(id),
  old_status VARCHAR(20),
  new_status VARCHAR(20) NOT NULL
    CHECK (new_status IN ('Baru', 'Diproses', 'Selesai')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS historical_sales (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source_reference VARCHAR(100) NOT NULL,
  transaction_date DATE,
  product_category VARCHAR(80),
  quantity INTEGER,
  total_amount NUMERIC(14,2),
  validation_flag VARCHAR(30) NOT NULL DEFAULT 'verified'
    CHECK (validation_flag IN ('verified', 'unverified_anomaly')),
  anomaly_note TEXT,
  imported_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_order_date ON orders(order_date);
CREATE INDEX IF NOT EXISTS idx_orders_deadline ON orders(deadline_date);
CREATE INDEX IF NOT EXISTS idx_orders_work_status ON orders(work_status);
CREATE INDEX IF NOT EXISTS idx_orders_customer_name ON orders(customer_name);
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(payment_status);
CREATE INDEX IF NOT EXISTS idx_historical_sales_date ON historical_sales(transaction_date);
CREATE INDEX IF NOT EXISTS idx_ai_logs_created_at ON ai_extraction_logs(created_at);

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_orders_updated_at ON orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_payments_updated_at ON payments;
CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

COMMIT;
