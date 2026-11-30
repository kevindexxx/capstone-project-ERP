# Perubahan 2026-11-30-003 - Setup Database Lokal & Validasi Email Seed

## Alasan

Backend perlu terhubung ke PostgreSQL lokal agar migrasi, seed, dan health check database dapat diverifikasi. Password admin PostgreSQL diberikan secara privat, sehingga script setup perlu mendukung mode non-interaktif tanpa menyimpan atau menampilkan password tersebut.

## Perubahan

1. **`database/setup-local-db.ps1`**
   - Parameter baru `-PgAdminPassword` ditambahkan untuk eksekusi non-interaktif.
   - Fallback environment variable `PG_ADMIN_PASSWORD` ditambahkan; secure prompt tetap digunakan bila keduanya tidak ada.
   - Password admin dibersihkan dari variabel dan `PGPASSWORD` di blok `finally`, serta tidak pernah dicetak ke layar atau ditulis ke file.

2. **`.env` (lokal, tidak dikomit)**
   - `DATABASE_URL` diisi oleh script dengan role aplikasi `sevenluck_app` pada database `sevenluck_erp`.
   - `DB_SSL=false` untuk koneksi lokal.
   - `PORT=5055` karena port 5000 terblokir (`EACCES`) di mesin pengembangan.

3. **`.env.example`, `.env`, `src/config/environment.js`, `docs/03-api.md`**
   - Email seed/admin diubah dari domain `.test` menjadi `.com`.
   - Joi `string().email()` menolak TLD `.test`, sehingga `npm run migrate` sebelumnya gagal dengan `SEED_ADMIN_EMAIL must be a valid email`.

4. **`package.json` dan `package-lock.json`**
   - Versi backend dinaikkan ke `0.1.2`.

## Eksekusi yang sudah dijalankan

```text
database/setup-local-db.ps1 -PgAdminPassword <password_admin>
# Role sevenluck_app dan database sevenluck_erp berhasil dibuat.

npm run migrate
# [migrate] Skema database berhasil diterapkan.

npm run seed
# [seed] Admin siap digunakan.

npm test
# tests 15, pass 15, fail 0

GET /api/v1/health/database
# status: success, data.status: up
```

## Dampak dokumentasi

- `docs/CHANGELOG.md` mendapat entri `0.1.2`.
- `docs/06-setup.md` diperbarui dengan alur script setup lokal dan opsi non-interaktif.
- `README.md` quick start diperbarui untuk memakai script setup lokal.

## Catatan keamanan

- Password admin tidak disimpan di repository, tidak muncul di log, dan tidak dicantumkan dalam dokumentasi.
- Kredensial aplikasi hanya berada di `.env` lokal yang sudah masuk `.gitignore`.
- Untuk production, tetap gunakan secret manager / environment variable hosting, bukan file `.env`.
