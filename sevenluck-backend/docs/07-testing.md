# 07 - Pengujian Backend

## Perintah

```bash
npm test
```

Menjalankan seluruh file di `tests/unit/*.test.js` dengan Node test runner bawaan.

## Hasil terakhir

```text
# 2026-12-14 (0.1.8)
tests 41
pass  41
fail  0
```

### Daftar unit test

| File | Fokus |
|------|-------|
| `tests/unit/payment.test.js` | Total order, status pembayaran, hanya transaksi Confirmed, outstanding tidak negatif |
| `tests/unit/orderStatus.test.js` | Transisi Baru -> Diproses -> Selesai dan penolakan transisi invalid |
| `tests/unit/generateOrderCode.test.js` | Format `ORD-YYYYMM-XXXX`, input `Date`/string ISO, dan turunan `INV-...` |
| `tests/unit/validators.test.js` | Schema order valid/invalid, deadline, quantity, panjang teks AI |
| `tests/unit/importer.test.js` | Normalisasi nominal rupiah dan tanggal CSV |
| `tests/unit/environment.test.js` | Validasi `FRONTEND_URL` multi-origin dan penolakan scheme non-HTTP |
| `tests/unit/rbacAndMaster.test.js` | `authorizeRoles`, fallback role token lama, validator users dan master products |
| `tests/unit/export.test.js` | CSV escaping RFC-4180, BOM/CRLF, mapper `orders_clean.csv`, validasi export, dan workbook XLSX |

## Smoke test manual

Dilakukan dengan `PORT=5055` karena port 5000 tidak tersedia di mesin pengembangan.

```text
GET /                                -> 200
GET /api/v1/orders tanpa token       -> 401
GET /api/v1/health/database          -> 200, data.status = up
```

Alur integrasi lokal juga sudah dijalankan: login → create order → create DP → confirm DP → payment summary → invoice. Semua mengembalikan `status: success`.

## Pengujian yang masih perlu dilakukan

| Jenis | Status | Catatan |
|-------|--------|---------|
| Unit test | Selesai | 41/41 lolos |
| Migrasi + seed database | Selesai | PostgreSQL lokal `sevenluck_erp` |
| Integration test order/payment | Selesai (smoke) | Alur login → order → DP → confirm → invoice berhasil |
| API testing Postman | Collection tersedia | Lihat [`09-postman.md`](09-postman.md) |
| Validasi CORS multi-origin | Selesai | `FRONTEND_URL` boleh beberapa origin dipisah koma |
| AI integration test | Belum | Perlu `AI_SERVICE_URL` tim AE; saat ini 503 sesuai desain |
| Analytics test dengan dataset DS | Sebagian | Mapper + importer `orders_clean.csv` sudah diuji; integration dengan DB belum |
| Deployment smoke test | Belum direncanakan | Fokus saat ini: pengujian lokal dan Postman |

## Skenario yang perlu dicakup saat integration test

Sesuai PRD bagian 9:

### Auth

- TC-AUTH-01 login valid
- TC-AUTH-02 password salah
- TC-AUTH-03 endpoint tanpa token -> 401
- TC-AUTH-04 `GET /auth/me`
- TC-AUTH-05 logout

### Order

- TC-ORD-01 sampai TC-ORD-12, termasuk transisi status invalid dan soft delete dengan transaksi tetap terjaga.

### Payment

- TC-PAY-01 sampai TC-PAY-10, termasuk pending tidak dihitung dan pembayaran melebihi sisa tagihan ditolak.

### Invoice

- TC-INV-01 sampai TC-INV-06, termasuk nomor invoice konsisten saat dibuka ulang.

### DS

- TC-DS-01 sampai TC-DS-09, termasuk source historical/operational dan dataset belum tersedia.

### AI

- TC-AI-01 sampai TC-AI-10, termasuk output invalid, timeout, dan form manual tetap bekerja.

## Bukti yang perlu disimpan tim

- Hasil `npm test` (terminal/screenshot).
- Postman collection dan hasil run.
- Screenshot Neon untuk persistensi data bila database produksi dipakai.
- Catatan UAT bersama PIC.
