-- Simpan file mockup di database agar kompatibel dengan deployment serverless (Vercel).

BEGIN;

CREATE TABLE IF NOT EXISTS uploaded_mockups (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  stored_name VARCHAR(255) NOT NULL UNIQUE,
  original_filename VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  size_bytes INTEGER NOT NULL CHECK (size_bytes >= 0),
  file_data BYTEA NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_uploaded_mockups_stored_name ON uploaded_mockups(stored_name);

COMMIT;
