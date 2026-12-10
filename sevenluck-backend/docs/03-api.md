# 03 - Kontrak REST API

Base URL: `/api/v1`  
Format: JSON  
Autentikasi: `Authorization: Bearer <JWT>` untuk semua endpoint kecuali health dan login.

## Format response

### Success

```json
{
  "status": "success",
  "message": "Pesanan berhasil disimpan.",
  "data": {},
  "meta": null
}
```

### Pagination

```json
{
  "status": "success",
  "message": "Daftar pesanan berhasil diambil.",
  "data": [],
  "meta": { "page": 1, "limit": 20, "total": 45, "total_pages": 3 }
}
```

### Error

```json
{
  "status": "error",
  "code": "VALIDATION_ERROR",
  "message": "Data yang dikirim tidak valid.",
  "errors": [
    { "field": "deadline_date", "message": "Deadline tidak boleh lebih awal dari tanggal pesanan." }
  ]
}
```

## Kode status

| HTTP | Penggunaan |
|------|------------|
| 200 | Request berhasil |
| 201 | Data dibuat |
| 204 | Berhasil tanpa body (logout) |
| 400 | Validasi input/format |
| 401 | Tidak ada/invalid/expired token |
| 403 | Tidak memiliki akses |
| 404 | Resource tidak ditemukan |
| 409 | Konflik data unik |
| 422 | Melanggar aturan bisnis / constraint database |
| 500 | Kesalahan internal |
| 503 | Database/layanan eksternal tidak tersedia |

## Daftar endpoint

### Public

| Method | Endpoint | Fungsi |
|--------|----------|--------|
| GET | `/api/v1/health` | Status server |
| GET | `/api/v1/health/database` | Status koneksi database |
| POST | `/api/v1/auth/login` | Login |

### Auth (protected)

| Method | Endpoint | Fungsi |
|--------|----------|--------|
| POST | `/api/v1/auth/logout` | Mengakhiri sesi di sisi frontend |
| GET | `/api/v1/auth/me` | Data pengguna aktif |

Contoh login:

```json
// POST /api/v1/auth/login
{ "email": "admin@sevenluck.com", "password": "rahasia123" }
```

```json
{
  "status": "success",
  "message": "Login berhasil.",
  "data": {
    "user": { "id": 1, "name": "Administrator", "email": "admin@sevenluck.com" },
    "token": "<jwt>",
    "expires_in": "7d"
  }
}
```

> JWT bersifat stateless. `POST /logout` mengembalikan 204 dan frontend wajib menghapus token dari storage.

### Orders

| Method | Endpoint | Fungsi |
|--------|----------|--------|
| GET | `/api/v1/orders` | Daftar pesanan |
| POST | `/api/v1/orders` | Buat pesanan |
| GET | `/api/v1/orders/:id` | Detail pesanan |
| PUT | `/api/v1/orders/:id` | Ubah informasi pesanan |
| PATCH | `/api/v1/orders/:id/status` | Ubah status pengerjaan |
| GET | `/api/v1/orders/:id/history` | Riwayat status pengerjaan |
| DELETE | `/api/v1/orders/:id` | Soft delete |

Query GET `/orders`:

| Parameter | Contoh | Keterangan |
|-----------|--------|------------|
| `search` | `Budi` | Cari order code / nama / kontak |
| `work_status` | `Baru` | Filter status pengerjaan |
| `payment_status` | `DP` | Filter `Belum Bayar` / `DP` / `Lunas` |
| `order_channel` | `WhatsApp Business` | Filter kanal |
| `start_date`, `end_date` | `2026-11-01` | Rentang tanggal pesanan |
| `deadline_start`, `deadline_end` | `2026-11-30` | Rentang deadline |
| `sort` | `deadline_asc` | `order_date_desc/asc`, `deadline_asc/desc`, `total_amount_desc/asc` |
| `page`, `limit` | `1`, `20` | Pagination, limit maksimal 100 |

Contoh body create order:

```json
{
  "customer_name": "Budi",
  "customer_contact": "081234567890",
  "customer_segment": "Perusahaan",
  "order_channel": "WhatsApp Business",
  "order_date": "2026-11-20",
  "deadline_date": "2026-11-30",
  "delivery_method": "Ekspedisi",
  "notes": "Mohon dikirim sebelum tanggal 30",
  "source_ai_log_id": null,
  "mockup_urls": [
    "http://localhost:5000/uploads/mockups/1730000000000-mockup-depan.webp"
  ],
  "items": [
    {
      "product_type": "Kaos Sablon",
      "material_source": "Bahan Sevenluck",
      "quantity": 24,
      "unit_price": 100000,
      "color": "Hitam",
      "size_breakdown": { "S": 5, "M": 10, "L": 7, "XL": 2 },
      "item_notes": "Logo di dada depan"
    }
  ]
}
```

Catatan:
- `mockup_urls` opsional (array URL string, maksimal 5). Jika dikirim saat create/update, nilai ini disimpan ke order.
- Response detail/list order mengembalikan `mockup_urls` (array string).

Contoh body update status:

```json
{ "work_status": "Diproses", "notes": "DP sudah terkonfirmasi" }
```

### Uploads (Mockup Desain)

| Method | Endpoint | Fungsi |
|--------|----------|--------|
| POST | `/api/v1/uploads/mockups` | Upload gambar mockup desain (multipart) |
| DELETE | `/api/v1/uploads/mockups/:id` | Hapus file mockup berdasarkan ID/filename |

Aturan upload:
- Auth: wajib Bearer token (admin) untuk upload/delete.
- Content-Type: `multipart/form-data`.
- Field file: `files` (mendukung multiple, maksimal 5 file per request).
- Format diizinkan: `jpg`, `jpeg`, `png`, `webp`.
- Ukuran maksimal: 5 MB per file.
- File disimpan di database (`uploaded_mockups`) agar kompatibel dengan deployment serverless (Vercel).
- File disajikan publik via `GET /uploads/mockups/:id` (URL ini yang dikembalikan pada field `url`).

Contoh response upload:

```json
{
  "status": "success",
  "message": "Mockup berhasil diunggah.",
  "data": [
    {
      "id": "1730000000000-uuid.webp",
      "url": "http://localhost:5000/uploads/mockups/1730000000000-uuid.webp",
      "filename": "desain-depan.webp",
      "size": 245120,
      "mime_type": "image/webp"
    }
  ]
}
```

Catatan frontend:
- Frontend mengaktifkan integrasi API mockup dengan `VITE_ENABLE_MOCKUP_API=true`.
- Setelah upload, frontend menyimpan daftar URL ke field `mockup_urls` pada order.

### Payments

| Method | Endpoint | Fungsi |
|--------|----------|--------|
| GET | `/api/v1/payments` | Daftar transaksi |
| GET | `/api/v1/payments/:id` | Detail transaksi |
| GET | `/api/v1/payments/:id/history` | Riwayat perubahan status transaksi |
| PATCH | `/api/v1/payments/:id/status` | Konfirmasi/tolak/koreksi status |
| GET | `/api/v1/orders/:id/payments` | Riwayat pembayaran satu pesanan |
| POST | `/api/v1/orders/:id/payments` | Catat pembayaran |
| GET | `/api/v1/orders/:id/payment-summary` | Ringkasan pembayaran |

Contoh body create pembayaran:

```json
{
  "payment_type": "DP",
  "amount": 1000000,
  "payment_date": "2026-11-25",
  "payment_method": "Transfer",
  "notes": "Transfer BCA"
}
```

Contoh body update status:

```json
{ "payment_status": "Confirmed", "notes": "Sudah cocok dengan mutasi" }
```

### Invoice

| Method | Endpoint | Fungsi |
|--------|----------|--------|
| GET | `/api/v1/orders/:id/invoice` | Data invoice (endpoint utama PRD) |
| GET | `/api/v1/invoices/:id` | Alias endpoint invoice |

Response memuat `invoice_number`, `invoice_date`, `business`, `customer`, `items`, `payment` (result `payment_summary`), dan `dynamic: true`. Pencetakan/PDF dilakukan frontend.

### Analytics

| Method | Endpoint | Fungsi |
|--------|----------|--------|
| GET | `/api/v1/analytics/summary` | KPI dan ringkasan |
| GET | `/api/v1/analytics/sales-trend` | Tren penjualan |
| GET | `/api/v1/analytics/order-status` | Distribusi status pesanan |
| GET | `/api/v1/analytics/data-quality` | Kualitas data historis |

Query:

| Parameter | Nilai | Default |
|-----------|-------|---------|
| `start_date`, `end_date` | `YYYY-MM-DD` | semua periode |
| `source` | `historical`, `operational`, `combined` | `combined` |
| `period` | `day`, `week`, `month` | `month` |

Contoh ringkasan (angka ilustrasi):

```json
{
  "status": "success",
  "message": "Ringkasan analytics berhasil diambil.",
  "data": {
    "source": { "historical": true, "operational": true },
    "kpi": {
      "total_orders": 45,
      "total_order_value": 25000000,
      "payment_received": 18000000,
      "outstanding_payment": 7000000,
      "active_orders": 13,
      "completed_orders": 12,
      "validated_historical_revenue": 31000000,
      "unverified_records_count": 3
    },
    "historical_sales_trend": [],
    "operational_sales_trend": [],
    "status_breakdown": [
      { "status": "Baru", "count": 5 },
      { "status": "Diproses", "count": 8 },
      { "status": "Selesai", "count": 12 }
    ],
    "data_quality": {
      "unverified_records_count": 3,
      "note": "Terdapat 3 data historis yang belum tervalidasi dan dikecualikan dari perhitungan omzet."
    }
  }
}
```

### Generative AI

| Method | Endpoint | Fungsi |
|--------|----------|--------|
| POST | `/api/v1/ai/extract-order` | Ekstrak teks WhatsApp menjadi draft |
| GET | `/api/v1/ai/logs` | Riwayat ekstraksi |
| GET | `/api/v1/ai/logs/:id` | Detail riwayat |

Contoh request:

```json
{
  "raw_text": "Halo kak Sevenluck, saya Budi dari PT Maju. Mau pesan kaos sablon 24 pcs bahan dari Sevenluck, deadline 30 November 2026 ya."
}
```

Contoh response:

```json
{
  "status": "success",
  "message": "Teks berhasil diekstrak. Silakan periksa kembali hasilnya.",
  "data": {
    "ai_log_id": 12,
    "extracted_draft": {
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
    },
    "needs_review": true
  }
}
```

## Error code khusus

| Code | HTTP | Arti |
|------|------|------|
| `VALIDATION_ERROR` | 400 | Joi menolak body/query |
| `UNAUTHORIZED` | 401 | Token tidak ada/invalid/expired |
| `NOT_FOUND` | 404 | Data tidak ditemukan |
| `CONFLICT` | 409 | Pelanggaran unique constraint |
| `INVALID_STATUS_TRANSITION` | 422 | Transisi status pengerjaan tidak sesuai alur |
| `DP_REQUIREMENT_NOT_MET` | 422 | Flag DP 50% aktif dan syarat belum terpenuhi |
| `PAYMENT_EXCEEDS_OUTSTANDING` | 422 | Nominal melebihi sisa tagihan |
| `INVALID_PAYMENT_TRANSITION` | 422 | Perubahan status transaksi tidak diizinkan |
| `TOTAL_BELOW_PAID_AMOUNT` | 422 | Update total membuat total lebih kecil dari pembayaran terkonfirmasi |
| `AI_SERVICE_UNAVAILABLE` | 503 | Layanan AI tidak terkonfigurasi/gagal/timeout |
| `AI_INVALID_RESPONSE` | 503 | Output AI tidak sesuai schema |
| `DATABASE_UNAVAILABLE` | 503 | Health check database gagal |
