# Perubahan 2026-11-30-005 - Validasi FRONTEND_URL Multi-Origin

## Alasan

`src/app.js` sudah memisah `FRONTEND_URL` dengan koma untuk daftar origin CORS, tetapi validasi Joi di `src/config/environment.js` masih mengira nilai tersebut satu URL. Akibatnya konfigurasi beberapa origin akan ditolak saat aplikasi start.

## Perubahan

1. **`src/config/environment.js`**
   - `FRONTEND_URL` divalidasi sebagai satu atau beberapa URL `http`/`https` yang dipisah koma.
   - Scheme selain HTTP/HTTPS tetap ditolak.

2. **`tests/unit/environment.test.js`** (baru)
   - Menguji penerimaan dua origin yang dipisah koma.
   - Menguji penolakan scheme `ftp://`.

## Verifikasi

```text
npm test
# tests 18, pass 18, fail 0
```

## Catatan

Perubahan ini murni validasi environment dan tidak mengubah kontrak API.
