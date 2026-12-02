# Perubahan 2026-11-30-002 - Perbaikan Analytics, Importer, dan Test Runner

## Alasan

Peninjauan kode menemukan beberapa masalah kecil yang dapat mengganggu saat integrasi database dan CI.

## Perubahan

1. **`src/repositories/analytics.repository.js`**
   - Placeholder tanggal pada query `getSalesTrend` diubah mulai dari `$3`.
   - Sebelumnya `$1`/`$2` dipakai bersamaan untuk `DATE_TRUNC`/`TO_CHAR`, sehingga filter tanggal bisa terbaca sebagai format periode.

2. **`database/import-historical-sales.js`**
   - Normalisasi nominal CSV diperbaiki agar `1.000.000`, `2.500,50`, dan `1,000,000` terbaca benar.
   - Helper `toNumber` dan `normalizeDate` diekspor untuk pengujian.
   - Eksekusi script dibungkus `require.main === module` agar bisa diimpor oleh test runner.

3. **`src/server.js`**
   - Error `EACCES` / `EADDRINUSE` saat listen kini menghasilkan pesan yang menyarankan pergantian `PORT`.

4. **`package.json`**
   - Script test memakai `cross-env NODE_ENV=test` agar konfigurasi environment valid di Windows.
   - Dependency `cross-env` ditambahkan.
   - Versi dinaikkan ke `0.1.1`.

5. **`tests/unit/importer.test.js`** (baru)
   - Menguji normalisasi nominal rupiah dan tanggal.

## Dampak dokumentasi

- `docs/CHANGELOG.md` mendapat entri 0.1.1.
- `docs/07-testing.md` diperbarui menjadi 15 test.
- `docs/06-setup.md` tetap menyarankan `PORT=5055` bila 5000 terblokir.

## Verifikasi

```text
npm test
# tests 15, pass 15, fail 0

node --check semua file .js -> OK
```
