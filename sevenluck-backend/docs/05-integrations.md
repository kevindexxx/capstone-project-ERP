# 05 - Integrasi Data Science & Generative AI

## Data Science

### Model integrasi

Data Science menyerahkan CSV tervalidasi + data dictionary. Backend mengimpornya ke `historical_sales`, lalu menyajikan analytics melalui REST API. Tidak ada layanan DS yang harus aktif saat runtime.

```text
CSV DS -> import-historical-sales.js -> historical_sales -> /analytics/* -> Dashboard
```

### Format CSV minimum

Kolom yang dikenali importer:

| Kolom | Tipe | Wajib | Keterangan |
|-------|------|-------|------------|
| `transaction_date` | `YYYY-MM-DD` | Ya* | Bisa juga kolom `date` |
| `product_category` | teks | Tidak | Kategori produk |
| `quantity` | integer | Tidak | Jumlah |
| `total_amount` | decimal | Ya* | Bisa juga kolom `amount`; ribuan boleh pakai titik/koma |
| `validation_flag` | `verified` / `unverified_anomaly` | Tidak | Default `verified` |
| `anomaly_note` | teks | Tidak | Catatan anomali |
| `source_reference` | teks | Tidak | Default `CSV-<nomor baris>` |

*Baris tanpa tanggal atau nominal valid tetap diimpor, tetapi ditandai `unverified_anomaly` dan tidak masuk omzet tervalidasi.

### Perintah import

```bash
npm run import:historical -- ./path/dataset.csv
```

Importer:

- Memakai parser CSV yang mengerti header dan BOM.
- Membuang karakter non-numerik pada nominal.
- Menandai baris invalid sebagai `unverified_anomaly` dengan catatan otomatis.
- Menjalankan seluruh insert dalam satu transaksi.

### Yang masih harus disepakati dengan tim DS

1. Satu baris CSV mewakili satu pesanan atau satu transaksi?
2. Definisi resmi omzet yang dipakai DS.
3. Aturan duplikasi (apakah perlu kolom `source_reference` unik).
4. Periode final dataset (PRD menyebut Juli-September 2026).
5. Format tanggal akhir yang dipakai.

Selama hal ini belum disepakati, backend tidak mengubah data historis secara otomatis.

## Generative AI

### Alur

```text
Frontend -> POST /api/v1/ai/extract-order -> Backend -> AI Service (server-to-server)
                                                  |
                                                  +-> ai_extraction_logs
Frontend <- draft JSON + ai_log_id <--------------+
```

### Request backend ke layanan AI

```http
POST {AI_SERVICE_URL}
Authorization: Bearer {AI_API_KEY}
Content-Type: application/json

{
  "raw_text": "..."
}
```

- Timeout diatur oleh `AI_TIMEOUT_MS` (default 8000 ms).
- Backend tidak meneruskan header/token frontend ke layanan AI.
- Backend tidak mengirim data selain `raw_text`.

### Output yang diharapkan

```json
{
  "customer_name": "Budi",
  "customer_contact": null,
  "customer_segment": "Perusahaan",
  "items": [
    {
      "product_type": "Kaos Sablon",
      "material_source": "Bahan Sevenluck",
      "quantity": 24,
      "unit_price": null,
      "size_breakdown": null,
      "item_notes": null
    }
  ],
  "deadline_date": "2026-11-30",
  "missing_fields": ["customer_contact", "unit_price"],
  "needs_review": true
}
```

Backend juga menerima bentuk `{ "data": { ... }, "model": "..." }` dan mengambil objek dari `data`.

Metadata opsional yang dikenali: `model`, `model_used`.

### Aturan validasi output

- Field harus sesuai schema; field tambahan ditolak.
- `deadline_date` harus ISO `YYYY-MM-DD` atau `null`.
- `quantity` integer atau `null`.
- `unit_price` angka atau `null`.
- `missing_fields` array string.
- `needs_review` boolean.
- AI tidak boleh menetapkan total tagihan.

Jika validasi gagal, backend menyimpan log `failed` dan mengembalikan `503 AI_INVALID_RESPONSE`.

### Status log

| Status | Arti |
|--------|------|
| `success` | Output lengkap dan `needs_review=false` |
| `partial` | Output valid tetapi ada `missing_fields` atau `needs_review=true` |
| `failed` | Service gagal/timeout/output invalid |

### Privasi

- Teks WhatsApp mentah tidak menjadi kolom di `ai_extraction_logs`.
- Yang disimpan: output terstruktur, model, status, latency, error umum, dan flag penggunaan.
- `error_message` dipotong maksimal 300 karakter dan tidak memuat body permintaan.

### Yang masih harus disepakati dengan tim Next-Gen AI

1. URL final `AI_SERVICE_URL` dan mekanisme API key.
2. Nama field final (PRD menandai format contoh sebagai kesepakatan awal).
3. Apakah layanan mengembalikan objek langsung atau membungkusnya di `data`.
4. Nama/versi model yang dikirim sebagai metadata.
5. Format error dari layanan AI.
6. Batas retry (saat ini backend hanya sekali request + timeout).
