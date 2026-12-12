# 01 - Arsitektur Backend

## Pendekatan

Backend adalah REST API server-based yang menjadi pusat business logic, validasi, akses database, dan integrasi eksternal. Frontend tidak pernah mengakses database atau layanan AI secara langsung.

```text
Frontend (React + Axios)
        |
        | HTTPS JSON /api/v1
        v
Express API
  Routes -> Validators -> Controllers -> Services -> Repositories -> PostgreSQL
                 |             |            |
                 |             |            +-- Database transaction
                 |             +-- AppError + response standar
                 +-- JWT auth middleware
                            |
                            +-- AI Service (server-to-server, timeout)
```

## Struktur direktori

```text
sevenluck-backend/
├── database/
│   ├── migrations/001_init.sql
│   ├── seeds/001_admin.js
│   ├── import-historical-sales.js
│   └── run-migration.js
├── docs/
├── src/
│   ├── config/
│   │   ├── database.js
│   │   └── environment.js
│   ├── controllers/
│   ├── middlewares/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── app.js
│   └── server.js
├── tests/unit/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Tanggung jawab layer

| Layer | Tanggung jawab | Tidak boleh |
|-------|----------------|-------------|
| routes | Definisi endpoint dan pemasangan middleware | Berisi business logic |
| validators | Schema Joi untuk body dan query | Mengakses database |
| controllers | Membaca request, memanggil service, mengirim response | Query SQL langsung |
| services | Business logic dan orkestrasi transaksi | Menulis SQL mentah |
| repositories | Query SQL terparameterisasi | Mengambil keputusan bisnis |
| middlewares | Auth, validasi, error, 404 | Mengubah data bisnis |
| utils | Fungsi murni yang dapat dipakai ulang | Menyimpan state global |

## Penambahan terhadap struktur PRD

| Folder/file | Alasan |
|-------------|--------|
| `src/routes/index.js` | Menggabungkan semua router dan memisahkan area public/protected |
| `src/validators/common.js` | Helper schema tanggal ISO dan teks opsional agar tidak duplikat |
| `src/validators/analytics.validator.js` | Validasi query analytics yang belum tercantum di daftar PRD |
| `src/utils/AppError.js` | Error domain standar untuk error handler terpusat |
| `src/utils/parseId.js` | Validasi parameter ID sebelum masuk service |
| `payment_status_history` | Audit trail perubahan status transaksi sesuai FR-03 aturan bisnis no. 9 |
| `src/routes/invoices.routes.js` | Alias `GET /api/v1/invoices/:id`; endpoint utama tetap di orders |

## Keamanan

- Password di-hash dengan bcrypt (salt rounds 12).
- JWT memakai `sub = user id` dan `expiresIn` dari `JWT_EXPIRES_IN`.
- Endpoint internal dilindungi `authenticate`; health dan login bersifat publik.
- CORS mengizinkan origin default (localhost `5173`/`4173` dan frontend production `https://sevenluck-apparel-erp.vercel.app`) ditambah origin yang tercantum di `FRONTEND_URL` (bisa lebih dari satu, dipisah koma).
- Semua query memakai parameter `$1`, `$2`, ...
- Error 500 tidak mengembalikan stack trace atau detail SQL kepada client.
- Log tidak menyimpan password, token, API key, atau teks WhatsApp mentah.
