# 04 - Aturan Bisnis yang Diterapkan Backend

## Order

| Aturan | Implementasi | Sumber |
|--------|--------------|--------|
| Minimal satu item | Joi `items.min(1)` | FR-01 |
| Nama pelanggan 2-120 karakter | Joi trim/min/max | FR-01 |
| Kontak 8-20 karakter | Joi regex | FR-01 |
| Deadline >= tanggal pesanan | Validasi Joi object + CHECK database + pengecekan ulang saat update | FR-01 |
| Quantity integer > 0 | Joi + CHECK `quantity > 0` | FR-01 |
| Harga satuan >= 0 | Joi + CHECK `unit_price >= 0` | FR-01 |
| `size_breakdown` opsional; jumlahnya harus sama dengan quantity | Pengecekan di service sebelum insert | PRD 5.3.C |
| Subtotal = quantity x unit price | Dihitung backend + CHECK database | FR-01 |
| Total pesanan = seluruh subtotal | `computeOrderTotal()` dan disimpan di `orders.total_amount` | FR-01 |
| Status awal `Baru` | Default DB dan explicit insert | FR-01 |
| Nomor order unik | Sequence + UNIQUE constraint | FR-01 |
| Pesanan baru tidak otomatis lunas | Tidak ada pembayaran dibuat saat create | FR-01 |

## Status pengerjaan

Alur: `Baru -> Diproses -> Selesai`.

- `Baru -> Selesai`, `Diproses -> Baru`, `Selesai -> apa pun` ditolak dengan `422 INVALID_STATUS_TRANSITION`.
- Status yang sama ke status yang sama ditolak sebagai transisi tidak valid.
- Setiap perubahan menulis `order_status_history` berisi status lama, status baru, user, waktu, dan catatan.
- Koreksi status yang sudah terlanjur dibuat tetap dicatat, bukan diubah diam-diam.

### DP 50% (flag)

PRD menandai aturan ini **perlu konfirmasi PIC**. Implementasi:

- `STRICT_DP_50_PERCENT=false` (default): transisi `Baru -> Diproses` diizinkan tanpa syarat DP.
- `STRICT_DP_50_PERCENT=true`: transisi `Baru -> Diproses` ditolak bila total pembayaran `Confirmed` < 50% dari total pesanan.
- Pembayaran `Pending` tidak dihitung.

## Pembayaran

| Aturan | Implementasi |
|--------|--------------|
| Satu pesanan dapat memiliki banyak transaksi | Relasi `payments.order_id -> orders.id` |
| Nominal > 0 | Joi positive + CHECK database |
| Status awal transaksi `Pending` | Default service dan DB |
| Status transaksi: Pending / Confirmed / Rejected | CHECK database + Joi |
| Hanya `Confirmed` dihitung sebagai uang diterima | `computePaymentSummary()` |
| Pending tidak masuk `total_paid` | Filter status di kalkulasi |
| Order `Belum Bayar` bila total paid = 0 | `derivePaymentStatus()` |
| Order `DP` bila 0 < total paid < total order | `derivePaymentStatus()` |
| Order `Lunas` bila total paid = total order | `derivePaymentStatus()` |
| Pembayaran melebihi sisa tagihan ditolak saat create | Cek terhadap `outstanding` dari payment Confirmed |
| Konfirmasi yang membuat total melebihi pesanan ditolak | Cek ulang di dalam transaksi dengan row lock |
| Overpayment tidak didukung di MVP | Tidak ada saldo negatif; semua kelebihan ditolak |
| Perubahan status transaksi diaudit | `payment_status_history` |
| Transaksi tidak dihapus permanen | Tidak ada endpoint DELETE payment |

### Transisi status transaksi

```text
Pending  --Confirm-->  Confirmed
Pending  --Reject---->  Rejected
Rejected --Reset----->  Pending
Confirmed --Cancel-->   Rejected
```

`Rejected -> Confirmed` langsung ditolak agar setiap koreksi punya jejak.

## Invoice

- Nomor invoice = order code dengan prefix `ORD-` diganti `INV-`.
- Nomor stabil untuk order yang sama.
- Data invoice selalu mengambil data terbaru (*dynamic invoice*, sesuai PRD MVP).
- Total pada invoice memakai `orders.total_amount` yang sudah diverifikasi backend.
- Informasi pembayaran memakai ringkasan dari transaksi `Confirmed`.
- Backend hanya mengembalikan JSON; cetak / Save as PDF menjadi tanggung jawab frontend.

## Analytics

- `Total Orders`: jumlah order operasional non-deleted pada periode.
- `Total Order Value`: akumulasi `orders.total_amount`.
- `Payment Received`: akumulasi pembayaran `Confirmed`.
- `Outstanding Payment`: `Total Order Value - Payment Received`.
- `Active Orders`: status `Baru` + `Diproses`.
- `Completed Orders`: status `Selesai`.
- `Validated Historical Revenue`: akumulasi `historical_sales.total_amount` yang `verified`.
- Data `unverified_anomaly` tidak masuk omzet tervalidasi dan jumlahnya ditampilkan.
- Data historis dan operasional dikembalikan dalam dua array terpisah; source `combined` tidak menjumlahkan keduanya langsung.

## AI

- Input `raw_text` 10-10000 karakter.
- Backend yang memanggil layanan AI, bukan frontend.
- Output wajib lolos `aiExtractionOutputSchema`.
- Field tidak ditemukan harus `null`; backend tidak mengarang data.
- Hasil hanya draft; pesanan baru tetap dibuat lewat endpoint order normal.
- `source_ai_log_id` pada order menandakan draft AI yang dipakai dan log ditandai `is_applied_to_order = true`.
- Teks mentah WhatsApp tidak disimpan permanen.
- Kegagalan AI menghasilkan `503` dan tidak mengganggu form manual.
