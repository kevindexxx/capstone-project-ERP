# 09 - Pengujian Manual dengan Postman

Panduan ini untuk mencoba API backend langsung dari Postman sebelum dihubungkan ke frontend.

## 1. Jalankan backend

Dari folder `sevenluck-backend`:

```bash
npm run dev
```

Server berjalan di `http://localhost:5055` (lihat `PORT` di `.env`). Base URL API: `http://localhost:5055/api/v1`.

Cek cepat:

```text
GET http://localhost:5055/api/v1/health
GET http://localhost:5055/api/v1/health/database
```

## 2. Import ke Postman

Import dua file berikut melalui **File → Import**:

| File | Fungsi |
|------|--------|
| [`postman/Sevenluck-ERP.postman_collection.json`](postman/Sevenluck-ERP.postman_collection.json) | Seluruh request + test script otomatis |
| [`postman/Sevenluck-ERP.local.postman_environment.json`](postman/Sevenluck-ERP.local.postman_environment.json) | Variabel `baseUrl`, email/password admin, dan placeholder ID |

Pilih environment **Sevenluck ERP - Local** di dropdown kanan atas Postman.

> Password di environment adalah nilai default `SEED_ADMIN_PASSWORD` dari `.env.example`. Jika Anda mengubahnya di `.env`, ubah juga variabel `adminPassword` di Postman.

## 3. Urutan disarankan

Jalankan folder/request ini berurutan:

1. **00 - Health**
   - `Health Check`
   - `Database Health`
2. **01 - Auth**
   - `Login Admin` → test script menyimpan `token` otomatis.
   - `Get Me` → memastikan token berfungsi.
   - `Logout` → mengembalikan `204`; token di Postman tetap ada sampai Anda mengosongkannya manual atau login ulang.
3. **02 - Orders**
   - `List Orders`
   - `Create Order` → test script menyimpan `orderId` dan `orderCode`.
   - `Get Order Detail`, `Update Order`, `Update Work Status`, `Order Status History`
   - `Soft Delete Order` → **jalankan paling akhir**, karena order akan dinonaktifkan.
4. **03 - Payments**
   - `Create DP Payment` → menyimpan `paymentId`.
   - `Confirm DP Payment`
   - `Payment Summary by Order` → `total_paid = 425000`, `outstanding = 425000`, `payment_status = DP`.
   - Request pembayaran lain untuk verifikasi audit trail.
5. **04 - Invoice**
   - `Invoice by Order (utama)`
   - `Invoice Alias`
6. **05 - Analytics**
   - `Summary`, `Sales Trend`, `Order Status Breakdown`, `Data Quality`
7. **06 - AI**
   - `Extract Order` akan mengembalikan `503 AI_SERVICE_UNAVAILABLE` sampai `AI_SERVICE_URL` diisi tim AI. Ini perilaku yang diharapkan.

## 4. Variabel otomatis

Collection ini memakai collection variable:

| Variable | Diisi oleh | Dipakai oleh |
|----------|-----------|--------------|
| `token` | Test script `Login Admin` | Semua request terlindungi lewat `Authorization: Bearer {{token}}` |
| `orderId` | Test script `Create Order` | Detail order, pembayaran, invoice |
| `paymentId` | Test script `Create DP Payment` | Detail/konfirmasi/history pembayaran |
| `today`, `deadline_date`, `payment_date` | Pre-request script collection | Body Create Order dan Create Payment |

Jika `orderId` kosong dan Anda membuka detail order, respons akan `404`. Jalankan `Create Order` terlebih dahulu.

## 5. Format respons

Sukses:

```json
{
  "status": "success",
  "message": "...",
  "data": {},
  "meta": null
}
```

Error:

```json
{
  "status": "error",
  "code": "VALIDATION_ERROR",
  "message": "...",
  "errors": []
}
```

Daftar `meta` (pagination) hanya muncul pada endpoint list seperti `/orders` dan `/payments`.

## 6. Catatan untuk koneksi frontend

- Base URL frontend: `http://localhost:5055/api/v1`.
- CORS sudah diizinkan untuk `FRONTEND_URL=http://localhost:5173`. Jika frontend memakai port lain, tambahkan ke `.env`, misalnya `FRONTEND_URL=http://localhost:5173,http://localhost:3000`, lalu restart server.
- Simpan token hasil login di `localStorage`/`sessionStorage`, lalu kirim header:
  ```text
  Authorization: Bearer <token>
  ```
- Jangan menaruh token di URL atau query string.
- Saat logout, hapus token di sisi frontend. Backend JWT bersifat stateless dan hanya mengembalikan `204`.
- Untuk form AI, tetap sediakan input manual: endpoint AI belum aktif sampai layanan tim AE tersedia.
- Saat dataset historis tersedia, import dengan `npm run import:historical -- ./data/historical.csv` sebelum menguji analytics `source=historical`.

## 7. Troubleshooting cepat

| Gejala | Penyebab | Solusi |
|--------|----------|--------|
| `401 UNAUTHORIZED` | Token belum ada/expired | Jalankan `Login Admin` lagi |
| `404 NOT_FOUND` pada detail | `orderId`/`paymentId` kosong | Jalankan request Create terkait |
| `ECONNREFUSED` | Server belum jalan | `npm run dev` dari folder backend |
| `EACCES` saat start | Port 5000 terblokir | Set `PORT=5055` di `.env` dan samakan `baseUrl` Postman |
| `503 AI_SERVICE_UNAVAILABLE` | `AI_SERVICE_URL` kosong | Sudah diperkirakan; tunggu tim AI |
| `403/ERR_CORS` di browser | Origin frontend belum diizinkan | Update `FRONTEND_URL`, restart backend |
