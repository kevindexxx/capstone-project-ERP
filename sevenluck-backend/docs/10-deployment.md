# 10 - Deployment Render + Neon

Panduan menaruh backend Sevenluck ERP di Render dengan database PostgreSQL Neon, agar frontend bisa memanggil API tanpa menjalankan backend di laptop.

Arsitektur akhir:

```text
Frontend (Cloudflare Pages / localhost)
        ↓ HTTPS
Backend Express (Render Web Service)
        ↓ TLS
Neon PostgreSQL
```

Neon adalah **database**, bukan server backend. Backend Express tetap harus berjalan; di produksi yang menjalankan adalah Render.

## 1. Siapkan Neon

1. Masuk ke https://neon.tech dan buat project baru.
2. Pilih region terdekat, misalnya `Singapore (ap-southeast-1)`.
3. Setelah database dibuat, buka **Connection Details**.
4. Salin connection string yang memakai endpoint **pooled**, biasanya:

   ```text
   postgresql://<user>:<password>@<cluster>-pooler.<region>.aws.neon.tech/<db>?sslmode=require
   ```

5. Simpan sementara di tempat aman. Jangan commit ke repository.

> Jika migrasi gagal pada endpoint pooler, coba connection string **direct** untuk `DATABASE_URL`, lalu deploy ulang. Untuk aplikasi normal, endpoint pooled disarankan.

## 2. Siapkan repository / folder backend

File [`render.yaml`](../render.yaml) sudah disiapkan di folder `sevenluck-backend/`. Blueprint ini berisi:

```yaml
runtime: node
buildCommand: npm install
startCommand: npm run migrate && npm start
healthCheckPath: /api/v1/health
initialDeployHook: npm run seed
```

`npm run migrate` dijalankan saat start karena skema awal menggunakan `CREATE TABLE IF NOT EXISTS`, sehingga aman diulang. `initialDeployHook` menjalankan seed sekali setelah deploy pertama berhasil. Jika perlu mengulang seed, gunakan Render Shell seperti di langkah 5.

## 3. Buat Web Service di Render

1. Buka https://dashboard.render.com → **New +** → **Blueprint** (atau **Web Service** jika ingin manual).
2. Hubungkan repository GitHub: `https://github.com/kevindexxx/capstone-project-ERP`.
3. Jika memakai Blueprint, set **Blueprint Path** ke `sevenluck-backend/render.yaml` (bukan default `render.yaml` di root repo).
4. Jika membuat manual, pilih **Root Directory** = `sevenluck-backend`, lalu isi:

   | Field | Nilai |
   |-------|-------|
   | Runtime | Node |
   | Plan | Free |
   | Region | Singapore |
   | Build Command | `npm install` |
   | Start Command | `npm run migrate && npm start` |
   | Health Check Path | `/api/v1/health` |

5. Isi environment variable berikut di dashboard Render:

   | Variable | Nilai | Catatan |
   |----------|-------|---------|
   | `NODE_ENV` | `production` | Wajib agar validasi production aktif |
   | `DATABASE_URL` | connection string Neon | Secret; jangan dicommit |
   | `DB_SSL` | `true` | Diperlukan Neon |
   | `JWT_SECRET` | minimal 32 karakter | Secret; ganti nilai unik |
   | `FRONTEND_URL` | origin frontend | Bisa lebih dari satu, dipisah koma |
   | `SEED_ADMIN_NAME` | `Administrator` | Boleh default |
   | `SEED_ADMIN_EMAIL` | email admin produksi | Mis. `admin@sevenluck.com` |
   | `SEED_ADMIN_PASSWORD` | password admin produksi | Secret; minimal 6 karakter |
   | `STRICT_DP_50_PERCENT` | `false` | Sesuai keputusan sementara; ubah setelah konfirmasi PIC |

   Contoh `FRONTEND_URL`:

   ```text
   https://sevenluck-fe.pages.dev
   ```

   atau beberapa origin:

   ```text
   http://localhost:5173,https://sevenluck-fe.pages.dev
   ```

   > `FRONTEND_URL` harus berupa **origin** persis yang dipakai browser: skema + host + port jika bukan 80/443. Jangan menambahkan path seperti `/api`.

6. Klik **Create Web Service** dan tunggu deploy selesai.

Render otomatis menyediakan env `PORT`; jangan mengatur `PORT` manual di production.

## 4. Verifikasi deploy

Ganti `<BACKEND_URL>` dengan URL Render, misalnya `https://sevenluck-erp-backend.onrender.com`.

```text
GET <BACKEND_URL>/                              -> 200
GET <BACKEND_URL>/api/v1/health                 -> 200
GET <BACKEND_URL>/api/v1/health/database        -> 200, data.status = up
```

Contoh hasil health database:

```json
{
  "status": "success",
  "message": "Koneksi database aktif.",
  "data": { "status": "up" },
  "meta": null
}
```

Jika `health/database` gagal, cek `DATABASE_URL`, `DB_SSL`, dan status project Neon.

## 5. Seed admin

Jika `initialDeployHook` aktif, seed sudah dijalankan otomatis setelah deploy pertama. Untuk memastikan atau mengulang, buka service Render → tab **Shell**, lalu jalankan:

```bash
npm run seed
```

Seed memakai `SEED_ADMIN_EMAIL` dan `SEED_ADMIN_PASSWORD` dari environment variable Render. Perintah ini upsert berdasarkan email, jadi bisa diulang, tetapi akan **mengreset password hash** admin tersebut.

Setelah itu coba login:

```text
POST <BACKEND_URL>/api/v1/auth/login
```

```json
{
  "email": "admin@sevenluck.com",
  "password": "<SEED_ADMIN_PASSWORD>"
}
```

## 6. Update Postman

Buka environment **Sevenluck ERP - Local**, ubah `baseUrl`:

```text
https://<BACKEND_URL>/api/v1
```

Simpan, lalu jalankan ulang `00 - Health` dan `Login Admin`. Token akan otomatis terisi lagi.

## 7. Hubungkan frontend

Di project frontend, simpan base URL sebagai environment variable, misalnya untuk Vite:

```dotenv
VITE_API_URL=https://<BACKEND_URL>/api/v1
```

Contoh pemakaian:

```js
const API_URL = import.meta.env.VITE_API_URL;

await fetch(`${API_URL}/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});
```

Untuk endpoint terlindungi:

```js
await fetch(`${API_URL}/orders`, {
  headers: { Authorization: `Bearer ${token}` }
});
```

Catatan:

- Simpan token di `localStorage`/`sessionStorage`; hapus saat logout.
- Backend JWT stateless: logout hanya mengembalikan `204`.
- Setiap perubahan `FRONTEND_URL` di Render memerlukan redeploy/restart agar CORS diperbarui.
- Endpoint AI masih mengembalikan `503` sampai `AI_SERVICE_URL` diisi tim AI.

## 8. Data historis

Jika CSV dari tim DS sudah tersedia, import lewat Render Shell:

```bash
npm run import:historical -- ./data/historical.csv
```

Pastikan file CSV ikut ter-upload/deploy, atau unggah sementara ke service melalui Shell sebelum import.

## 9. Troubleshooting

| Masalah | Kemungkinan | Solusi |
|---------|-------------|--------|
| `ERR_CONNECTION_REFUSED` / network error di frontend | Backend sleep atau URL salah | Cek URL Render; request pertama setelah idle bisa lambat |
| `health/database` error | `DATABASE_URL`/`DB_SSL` salah | Pastikan `sslmode=require` dan `DB_SSL=true` |
| CORS error di browser | `FRONTEND_URL` tidak persis sama dengan origin frontend | Sesuaikan origin, tanpa trailing path, lalu restart backend |
| `401` setelah deploy | Token lama dari backend lokal | Login ulang; mengganti `JWT_SECRET` juga invalidasi token lama |
| `JWT_SECRET minimal 32 karakter` | Secret production terlalu pendek | Isi minimal 32 karakter di Render |
| `SEED_ADMIN_EMAIL must be a valid email` | Email seed memakai TLD tidak dikenal Joi | Pakai domain seperti `.com` |
| Deploy gagal saat migrate | Neon pooler menolak DDL | Coba connection string direct untuk `DATABASE_URL` |
| Login gagal | Seed belum dijalankan atau password beda | Jalankan `npm run seed` di Render Shell |

## 10. Keamanan

- Jangan menaruh `DATABASE_URL`, `JWT_SECRET`, `AI_API_KEY`, atau password admin di source code/`render.yaml`.
- Di Blueprint, bagian dengan `sync: false` wajib diisi lewat dashboard Render.
- `.env` lokal tidak ikut dipakai Render; Render memakai environment variable dashboard.
- Untuk produksi, rotasi `JWT_SECRET` secara berkala; semua user perlu login ulang setelah rotasi.
