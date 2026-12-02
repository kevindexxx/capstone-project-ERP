# Perubahan 2026-12-02-006 - Hapus Persiapan Deploy Render

## Alasan

Rencana deploy ke Render dibatalkan. Artefak dan dokumentasi yang spesifik untuk Render tidak lagi diperlukan di repository backend.

## Perubahan

1. **File dihapus**
   - `render.yaml`
   - `docs/10-deployment.md`
   - `docs/changes/2026-11-30-005-render-neon-deployment.md` (diganti catatan 005 yang hanya membahas validasi `FRONTEND_URL`)

2. **Referensi dibersihkan**
   - `README.md`: tautan panduan deploy dihapus.
   - `docs/README.md`: indeks `10-deployment.md` dihapus.
   - `docs/06-setup.md`: bagian "Deployment Render + Neon (rencana)" dihapus.
   - `docs/07-testing.md`: status deployment dan bukti screenshot disesuaikan.
   - `docs/08-decisions.md`: penyebutan Render pada keputusan database produksi dihapus.
   - `docs/CHANGELOG.md`: entri 0.1.4 ditulis ulang tanpa Render; entri 0.1.5 ditambahkan.

3. **`package.json` dan `package-lock.json`**
   - Versi dinaikkan ke `0.1.5`.

## Tidak diubah

- `Product_Requirements_Document_ERP_1.md` tetap apa adanya karena merupakan dokumen requirement sumber, bukan artefak implementasi backend.
- Kode validasi `FRONTEND_URL` multi-origin tetap dipertahankan.
- Panduan Postman dan setup database lokal tetap tersedia.

## Verifikasi

```text
npm test
# tests 18, pass 18, fail 0
```
