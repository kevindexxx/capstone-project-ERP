# Perubahan 2026-11-30-004 - Koleksi Postman, Panduan Frontend, dan Perbaikan Kode Order

## Alasan

Backend akan diuji manual lewat Postman sebelum dihubungkan ke frontend. Saat alur create order dicoba dengan body Postman, endpoint mengembalikan `500 INTERNAL_SERVER_ERROR` karena utilitas kode order mengira `order_date` selalu berupa objek `Date`, padahal validator Joi menghasilkan string `YYYY-MM-DD`.

## Perubahan

1. **`src/utils/generateOrderCode.js`**
   - `generateOrderCode` sekarang menerima `Date` maupun string tanggal ISO.
   - Helper `toDate` ditambahkan dengan validasi tanggal; string invalid menghasilkan `TypeError`.

2. **`tests/unit/generateOrderCode.test.js`**
   - Test baru untuk input string ISO dan tanggal invalid.

3. **`docs/postman/Sevenluck-ERP.postman_collection.json`** (baru)
   - Koleksi Postman v2.1 berisi Health, Auth, Orders, Payments, Invoice, Analytics, dan AI.
   - Bearer token otomatis diambil dari response login.
   - `orderId`, `paymentId`, `orderCode`, `today`, `deadline_date`, dan `payment_date` diisi otomatis oleh pre-request/test script.
   - Test script memverifikasi login, health database, create order, create payment, dan ringkasan pembayaran.

4. **`docs/postman/Sevenluck-ERP.local.postman_environment.json`** (baru)
   - Environment lokal dengan `baseUrl=http://localhost:5055/api/v1` dan kredensial admin default hasil seed.

5. **`docs/09-postman.md`** (baru)
   - Panduan import, urutan request, format respons, catatan CORS/token untuk frontend, dan troubleshooting.

6. **`docs/07-testing.md`, `docs/README.md`, `README.md`**
   - Status pengujian diperbarui; indeks dokumentasi dan quick start diperbarui.

7. **`package.json`, `package-lock.json`**
   - Versi dinaikkan ke `0.1.3`.

## Verifikasi

```text
npm test
# tests 16, pass 16, fail 0

Alur smoke dengan body yang sama seperti collection Postman:
Login      -> success
Order      -> success, ORD-202611-0003
Payment DP -> success, Pending
Confirm DP -> success, Confirmed
Summary    -> total_paid 425000, outstanding 425000, status DP
Invoice    -> success, INV-202611-0003
```

## Catatan

- Endpoint AI tetap mengembalikan `503 AI_SERVICE_UNAVAILABLE` sampai `AI_SERVICE_URL` diisi tim AI.
- Soft delete sengaja ditempatkan di akhir urutan Postman agar tidak mengganggu request pembayaran/invoice.
- Koleksi dan environment tidak menyimpan token; token dibuat ulang setiap login.
