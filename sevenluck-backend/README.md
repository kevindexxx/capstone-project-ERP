# Sevenluck ERP - Backend

REST API untuk sistem manajemen pesanan dan pencatatan penjualan Sevenluck Apparel.

Teknologi: Node.js, Express, PostgreSQL (`pg`), Joi, JWT, bcrypt.

## Quick start

```bash
npm install
.\database\setup-local-db.ps1
# atau: .\database\setup-local-db.ps1 -PgAdminPassword '<password_admin>'
npm run migrate
npm run seed
npm run dev
```

Script setup membuat database/role aplikasi dan menulis `DATABASE_URL` ke `.env`. Default server: `http://localhost:5055` di mesin lokal (port 5000 dapat terblokir); sesuaikan `PORT` di `.env` bila perlu.

Base URL API: `/api/v1`.

## Endpoint ringkas

| Grup | Endpoint |
|------|----------|
| Health | `/health`, `/health/database` |
| Auth | `/auth/login`, `/auth/logout`, `/auth/me` |
| Orders | `/orders`, `/orders/:id`, `/orders/:id/status`, `/orders/:id/history` |
| Payments | `/payments`, `/orders/:id/payments`, `/orders/:id/payment-summary` |
| Invoice | `/orders/:id/invoice`, `/invoices/:id` |
| Analytics | `/analytics/summary`, `/analytics/sales-trend`, `/analytics/order-status`, `/analytics/data-quality`, `/analytics/export` (khusus `superadmin`) |
| AI | `/ai/extract-order`, `/ai/logs`, `/ai/logs/:id` |
| Users | `/users`, `/users/:id` (khusus `superadmin`) |
| Master Products | `/master-products`, `/master-products/:id` |

Semua endpoint di atas diawali `/api/v1`. Kecuali health dan login, endpoint memerlukan header `Authorization: Bearer <token>`.

## Testing

```bash
npm test
```

Untuk pengujian manual, import koleksi dan environment dari `docs/postman/` lalu ikuti [`docs/09-postman.md`](docs/09-postman.md).

## Dokumentasi

Lihat [`docs/README.md`](docs/README.md) untuk indeks lengkap: arsitektur, database, kontrak API, aturan bisnis, integrasi DS/AI, setup, testing, dan keputusan teknis.

Setiap perubahan kode wajib menambah entri di [`docs/CHANGELOG.md`](docs/CHANGELOG.md) dan file baru di [`docs/changes/`](docs/changes/).
