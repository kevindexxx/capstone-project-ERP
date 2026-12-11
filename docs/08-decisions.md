# 08 - Keputusan Teknis & Yang Perlu Dikonfirmasi

## Keputusan sudah diambil untuk implementasi

| No | Keputusan | Alasan |
|----|-----------|--------|
| 1 | PostgreSQL + driver `pg`, tanpa Prisma | Sesuai PRD 3.2; tim punya kontrol penuh atas query dan transaksi |
| 2 | Express 4 | Stabilitas middleware dan kompatibilitas dependency |
| 3 | JWT stateless untuk auth | Sederhana untuk MVP; logout = frontend menghapus token |
| 4 | `bcrypt` salt rounds 12 | Sesuai checklist PRD |
| 5 | Validasi Joi di semua endpoint | Sesuai PRD 6.6 |
| 6 | `payment_status_history` ditambahkan | FR-03 mensyaratkan perubahan status transaksi dapat ditelusuri |
| 7 | Invoice dinamis, tanpa tabel `invoices` | Sesuai keputusan MVP PRD |
| 8 | DP 50% menjadi flag `STRICT_DP_50_PERCENT` | PRD menandai perlu konfirmasi PIC; default tidak memblokir |
| 9 | Analytics `combined` tidak menjumlahkan data historis + operasional | Mencegah double counting sesuai PRD 4.5/4.6 |
| 10 | AI log hanya menyimpan output + metadata | Privasi teks WhatsApp sesuai PRD 4.7 |
| 11 | `csv-parse` dipakai untuk importer DS | Parser CSV lebih aman daripada `split(',')` |
| 12 | `order_code_seq` tidak di-reset tiap bulan | Menjaga keunikan tanpa race condition |
| 13 | Port default 5000, tetapi dapat diganti lewat `.env` | Mengatasi excluded port di Windows |
| 14 | Root folder `docs/` + `sevenluck-backend/docs/` | Root untuk dokumentasi bersama, backend untuk detail teknis |

## Masih perlu disepakati

| No | Keputusan | Status | Dampak ke backend |
|----|-----------|--------|-------------------|
| 1 | DP minimal 50% sebagai syarat `Diproses` | Perlu konfirmasi PIC | Jika disetujui, set `STRICT_DP_50_PERCENT=true` |
| 2 | Neon sebagai database produksi | Perlu keputusan final tim | Isi `DATABASE_URL` dan `DB_SSL` di environment hosting |
| 3 | JSON schema final AI | Perlu kesepakatan dengan tim AE | Sesuaikan `src/validators/ai.validator.js` bila field berubah |
| 4 | `AI_SERVICE_URL` dan API key final | Perlu tim AE | Isi environment variable |
| 5 | Format CSV final dan definisi satu baris data | Perlu tim DS | Sesuaikan importer bila header berbeda |
| 6 | Penyimpanan teks WhatsApp mentah | Perlu izin/privasi | Saat ini tidak disimpan |
| 7 | Nama domain frontend production | Perlu tim FS | Isi `FRONTEND_URL` untuk CORS |
| 8 | Strategi penggantian JWT saat logout | Perlu keputusan tim | Saat ini stateless; opsi lain: denylist/refresh token |

## Penyimpangan kecil dari contoh PRD

1. Contoh response analytics di PRD menunjukkan KPI gabungan. Implementasi memisahkan `validated_historical_revenue` dari `total_order_value` agar tidak menyesatkan.
2. Router `invoices` ditambahkan sebagai alias; endpoint utama tetap `GET /orders/:id/invoice`.
3. `payment_status_history` tidak ada di daftar tabel PRD, tetapi dibutuhkan oleh aturan bisnis FR-03.
4. `payment_method` dibatasi `Transfer`, `Cash`, `Lainnya`; nilai lain dapat ditambahkan lewat migrasi bila PIC meminta.

## Rencana perubahan berikutnya

Setiap perubahan harus mencatat:

- Tanggal dan nomor urut file di `docs/changes/`.
- Entri baru di `docs/CHANGELOG.md`.
- Versi `package.json` bila perubahan bersifat signifikan.
- Hasil `npm test` terbaru.
