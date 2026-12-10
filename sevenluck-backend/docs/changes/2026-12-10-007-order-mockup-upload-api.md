# 2026-12-10 - API Upload Mockup Desain Order

## Ringkasan

Menambahkan dukungan backend untuk fitur mockup desain baju pada order (sebelumnya hanya frontend/local preview).

## Perubahan

- Menambah endpoint upload mockup:
  - `POST /api/v1/uploads/mockups` (multipart/form-data, field `files`, maks 5 file, 5MB/file, JPG/PNG/WEBP)
  - `DELETE /api/v1/uploads/mockups/:id`
  - `GET /uploads/mockups/:id` (public) untuk menyajikan file mockup
- Menyimpan file mockup di database (`uploaded_mockups`, BYTEA) melalui migrasi `003_uploaded_mockups.sql` agar kompatibel dengan deployment serverless Vercel.
- Menambah kolom `mockup_urls` (JSONB array string) pada tabel `orders` melalui migrasi `002_order_mockups.sql`.
- Mengizinkan field opsional `mockup_urls` pada create/update order; response order kini mengembalikan `mockup_urls`.
- Menambah dependensi `multer` untuk parsing multipart upload.

## Kontrak Frontend

- Frontend mengaktifkan mode API dengan `VITE_ENABLE_MOCKUP_API=true`.
- Upload response mengembalikan array item `{ id, url, filename, size, mime_type }`.
- Order payload menyertakan `mockup_urls` (array URL string).

## Catatan

- Jalankan migrasi setelah pull/update: `npm run migrate` (termasuk `003_uploaded_mockups.sql`).
- Untuk deployment Vercel, pastikan env backend (`DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`) sudah benar. Storage file memakai DB sehingga tidak butuh filesystem persisten.
