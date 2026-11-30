# 06 - Setup & Konfigurasi

## Prasyarat

- Node.js >= 20
- npm >= 10
- PostgreSQL (lokal atau Neon)
- Git

## Langkah lokal

### 1. Install dependency

```bash
cd sevenluck-backend
npm install
```

### 2. Buat database lokal

Jalankan script dari dalam folder `sevenluck-backend`:

```powershell
.\database\setup-local-db.ps1
```

Script akan:

- meminta password admin PostgreSQL secara aman;
- membuat role aplikasi `sevenluck_app` dan database `sevenluck_erp`;
- menulis `DATABASE_URL` dan `DB_SSL=false` ke `.env`.

Untuk eksekusi non-interaktif (misalnya otomasi), gunakan salah satu bentuk berikut:

```powershell
.\database\setup-local-db.ps1 -PgAdminPassword '<password_admin>'
```

```powershell
$env:PG_ADMIN_PASSWORD = '<password_admin>'
.\database\setup-local-db.ps1
```

Default `psql` berada di `C:\Program Files\PostgreSQL\17\bin\psql.exe`. Jika berbeda, tambahkan `-PsqlPath 'C:\path\ke\psql.exe'`. Role dan password aplikasi juga bisa diganti lewat `-DbUser` / `-DbPassword`.

> Password admin tidak ditampilkan, tidak disimpan ke file, dan dibersihkan setelah script selesai.

### 3. Salin environment (bila belum ada)

Script pada langkah 2 sudah membuat `.env`. Jika menyiapkan manual, salin template terlebih dahulu:

```bash
copy .env.example .env
```

Lalu isi minimal:

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/sevenluck_erp
JWT_SECRET=secret_minimal_32_karakter_untuk_production
FRONTEND_URL=http://localhost:5173
PORT=5055
```

> Di mesin Windows tertentu port 5000 termasuk excluded port. Jika muncul `EACCES`, ganti `PORT` ke `5055` atau port lain.

### 4. Migrasi dan seed

```bash
npm run migrate
npm run seed
```

Seed memakai `SEED_ADMIN_EMAIL` dan `SEED_ADMIN_PASSWORD` dari `.env`. Gunakan alamat email dengan TLD yang dikenal Joi (misalnya `admin@sevenluck.com`); domain `.test` akan ditolak saat validasi environment.

### 5. Jalankan server

```bash
npm run dev   # auto reload
npm start     # production-like
```

Cek:

```text
GET http://localhost:5055/
GET http://localhost:5055/api/v1/health
GET http://localhost:5055/api/v1/health/database
```

## Konfigurasi lengkap

| Variable | Wajib | Default | Fungsi |
|----------|-------|---------|--------|
| `NODE_ENV` | Tidak | `development` | Mode aplikasi |
| `PORT` | Tidak | `5000` | Port listen |
| `DATABASE_URL` | Ya | - | Connection string PostgreSQL |
| `DB_SSL` | Tidak | `false` | Aktifkan SSL pool (`true` untuk Neon bila diperlukan) |
| `JWT_SECRET` | Production: ya | dev-only | Kunci tanda tangan JWT |
| `JWT_EXPIRES_IN` | Tidak | `7d` | Masa berlaku token |
| `FRONTEND_URL` | Tidak | `http://localhost:5173` | Origin CORS, boleh beberapa dipisah koma |
| `AI_SERVICE_URL` | Untuk fitur AI | kosong | Endpoint layanan Next-Gen AI |
| `AI_API_KEY` | Tidak | kosong | API key layanan AI |
| `AI_TIMEOUT_MS` | Tidak | `8000` | Batas waktu request AI |
| `STRICT_DP_50_PERCENT` | Tidak | `false` | Aktifkan syarat DP 50% sebelum Diproses |
| `BUSINESS_NAME` | Tidak | `Sevenluck Apparel` | Header invoice |
| `BUSINESS_CONTACT` | Tidak | kosong | Kontak invoice |
| `BUSINESS_ADDRESS` | Tidak | kosong | Alamat invoice |
| `SEED_ADMIN_*` | Tidak | lihat `.env.example` | Akun admin saat seed |

## Import dataset historis

```bash
npm run import:historical -- ./data/historical.csv
```

Format dan aturan ada di [`05-integrations.md`](05-integrations.md).

## Deployment Render + Neon (rencana)

1. Buat database Neon dan salin connection string ke `DATABASE_URL` di Render.
2. Set `NODE_ENV=production`, `JWT_SECRET`, `FRONTEND_URL` (URL Cloudflare Pages).
3. Build command: `npm install`.
4. Start command: `npm start` atau `npm run migrate && npm start` bila migrasi dijalankan saat deploy.
5. Jalankan seed/admin tidak otomatis pada setiap deploy; lakukan sekali secara terkontrol.
6. Pastikan `DB_SSL=true` bila connection string belum menyertakan `sslmode=require`.

## Keamanan environment

- `.env` tidak masuk Git; hanya `.env.example` yang dikomit.
- Jangan menaruh `DATABASE_URL`, `JWT_SECRET`, atau `AI_API_KEY` di source code.
- Gunakan secret manager/hosting environment variable untuk production.
- Token dan password tidak boleh muncul di log aplikasi.
