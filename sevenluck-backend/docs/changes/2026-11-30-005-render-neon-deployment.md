# Perubahan 2026-11-30-005 - Persiapan Deploy Render + Neon

## Alasan

Frontend akan dikoneksikan ke backend yang tidak bergantung pada laptop developer. Backend Express perlu di-deploy ke hosting, dengan PostgreSQL Neon sebagai database. Selain itu, validasi `FRONTEND_URL` belum mendukung beberapa origin yang dipisah koma, padahal aplikasi `cors` sudah memisahkannya.

## Perubahan

1. **`render.yaml`** (baru)
   - Blueprint Render untuk Web Service Node di region Singapore, plan Free.
   - `buildCommand: npm install`.
   - `startCommand: npm run migrate && npm start` karena skema awal idempoten (`IF NOT EXISTS`).
   - `healthCheckPath: /api/v1/health` dan `initialDeployHook: npm run seed` untuk seed sekali setelah deploy pertama.
   - Secret (`DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, kredensial seed) memakai `sync: false`, tidak ditulis di file.

2. **`src/config/environment.js`**
   - `FRONTEND_URL` kini menerima satu atau beberapa URL `http`/`https` yang dipisah koma.
   - Scheme selain HTTP/HTTPS tetap ditolak.
   - Ini membuat konfigurasi CORS multi-origin di `src/app.js` benar-benar bisa dipakai.

3. **`tests/unit/environment.test.js`** (baru)
   - Menguji penerimaan dua origin yang dipisah koma.
   - Menguji penolakan scheme `ftp://`.

4. **`docs/10-deployment.md`** (baru)
   - Langkah Neon: buat project, salin connection string pooled, simpan aman.
   - Langkah Render: Blueprint/Web Service, env production, health check, seed sekali via Shell.
   - Verifikasi deploy, update Postman, koneksi frontend, import CSV historis, troubleshooting, dan keamanan.

5. **`docs/07-testing.md`, `docs/README.md`, `README.md`**
   - Indeks dokumen dan status pengujian diperbarui.

6. **`package.json`, `package-lock.json`**
   - Versi dinaikkan ke `0.1.4`.

## Verifikasi

```text
npm test
# tests 18, pass 18, fail 0

node --check seluruh file .js -> OK
```

Deploy aktual ke Render/Neon belum dijalankan karena memerlukan akun, connection string Neon, dan nilai secret dari pemilik project.

## Catatan penting

- Neon hanya database; backend Express tetap harus berjalan di Render.
- `PORT` tidak diatur manual di production karena Render menyediakannya otomatis.
- `DB_SSL=true` dipakai untuk koneksi Neon.
- `FRONTEND_URL` harus origin persis frontend, tanpa path `/api`.
- `JWT_SECRET` production minimal 32 karakter; menggantinya mengharuskan user login ulang.
- Seed dijalankan sekali lewat Render Shell dan akan mereset password admin bila diulang.
