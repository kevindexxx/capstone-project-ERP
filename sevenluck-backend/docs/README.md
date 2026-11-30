# Dokumentasi Backend Sevenluck ERP

Dokumen ini menjadi sumber kebenaran teknis untuk modul backend.

## Indeks

| Dokumen | Isi |
|---------|-----|
| [CHANGELOG.md](CHANGELOG.md) | Riwayat seluruh perubahan backend |
| [changes/](changes/) | Catatan detail per perubahan |
| [01-architecture.md](01-architecture.md) | Arsitektur dan struktur direktori |
| [02-database.md](02-database.md) | Schema, relasi, indexing, dan transaksi |
| [03-api.md](03-api.md) | Kontrak REST API lengkap |
| [04-business-rules.md](04-business-rules.md) | Aturan bisnis order, status, dan pembayaran |
| [05-integrations.md](05-integrations.md) | Integrasi Data Science dan Generative AI |
| [06-setup.md](06-setup.md) | Instalasi, migrasi, seed, dan konfigurasi |
| [07-testing.md](07-testing.md) | Pengujian yang tersedia dan hasil terakhir |
| [08-decisions.md](08-decisions.md) | Keputusan teknis dan yang perlu dikonfirmasi tim/PIC |
| [09-postman.md](09-postman.md) | Panduan import collection, urutan request, dan persiapan koneksi frontend |
| [10-deployment.md](10-deployment.md) | Deploy backend ke Render + Neon, env production, dan verifikasi |

## Aturan update dokumentasi

Setiap perubahan kode wajib:

1. Menambah entri di `CHANGELOG.md`.
2. Membuat file baru di `changes/` dengan format `YYYY-MM-DD-NNN-slug.md`.
3. Memperbarui dokumen modul terkait bila kontrak API, schema, atau aturan bisnis berubah.
4. Menjalankan `npm test` dan mencatat hasilnya di catatan perubahan.
