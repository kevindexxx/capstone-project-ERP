# Dokumentasi Tim Sevenluck ERP

Folder ini menjadi indeks dokumentasi bersama tim A26-CS180.

Dokumentasi teknis backend berada di [`sevenluck-backend/docs`](../sevenluck-backend/docs/README.md).

## Dokumentasi Backend

Dokumen berikut menjadi sumber kebenaran teknis untuk modul backend:

| Dokumen | Isi |
|---------|-----|
| [CHANGELOG.md](../sevenluck-backend/docs/CHANGELOG.md) | Riwayat seluruh perubahan backend |
| [changes/](../sevenluck-backend/docs/changes/) | Catatan detail per perubahan |
| [01-architecture.md](../sevenluck-backend/docs/01-architecture.md) | Arsitektur dan struktur direktori |
| [02-database.md](../sevenluck-backend/docs/02-database.md) | Schema, relasi, indexing, dan transaksi |
| [03-api.md](../sevenluck-backend/docs/03-api.md) | Kontrak REST API lengkap |
| [04-business-rules.md](../sevenluck-backend/docs/04-business-rules.md) | Aturan bisnis order, status, dan pembayaran |
| [05-integrations.md](../sevenluck-backend/docs/05-integrations.md) | Integrasi Data Science dan Generative AI |
| [06-setup.md](../sevenluck-backend/docs/06-setup.md) | Instalasi, migrasi, seed, dan konfigurasi |
| [07-testing.md](../sevenluck-backend/docs/07-testing.md) | Pengujian yang tersedia dan hasil terakhir |
| [08-decisions.md](../sevenluck-backend/docs/08-decisions.md) | Keputusan teknis dan yang perlu dikonfirmasi tim/PIC |
| [09-postman.md](../sevenluck-backend/docs/09-postman.md) | Panduan import collection, urutan request, dan persiapan koneksi frontend |

## Aturan dokumentasi

Setiap perubahan kode wajib:

1. Menambah entri baru di [`sevenluck-backend/docs/CHANGELOG.md`](../sevenluck-backend/docs/CHANGELOG.md).
2. Menambah file catatan perubahan di `sevenluck-backend/docs/changes/` dengan format `YYYY-MM-DD-NNN-nama-perubahan.md`.
3. Memperbarui dokumen modul yang terkait apakah kontrak API, schema database, atau aturan bisnis berubah.