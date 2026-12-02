/**
 * Opsi form pesanan.
 * Nilai WAJIB 100% sinkron dengan validator Joi backend
 * (`sevenluck-backend/src/validators/orders.validator.js`).
 */

export const CUSTOMER_SEGMENTS = [
  "Pribadi",
  "Perusahaan",
  "Sekolah",
  "Komunitas",
  "EO",
  "Lainnya",
];

export const ORDER_CHANNELS = [
  "WhatsApp Business",
  "Media Sosial",
  "Marketplace",
  "Offline Store",
];

export const MATERIAL_SOURCES = [
  "Bahan Sevenluck",
  "Bawa Bahan Sendiri",
];

export const DELIVERY_METHODS = ["Offline", "Ekspedisi"];

export const WORK_STATUSES = ["Baru", "Diproses", "Selesai"];

export const PAYMENT_ORDER_STATUSES = ["Belum Bayar", "DP", "Lunas"];

// product_type BUKAN enum di Joi backend: bebas teks 2-80 karakter.
// Daftar ini hanya preset UI (dokumentasi API memakai "Kaos Sablon",
// Postman collection memakai "Kaos Custom"); input custom tetap diizinkan.
export const PRODUCT_TYPE_MIN_LENGTH = 2;
export const PRODUCT_TYPE_MAX_LENGTH = 80;
export const PRODUCT_TYPES = ["Kaos Sablon", "Kaos Custom"];

// Tidak ada enum ukuran persis di validator backend (size_breakdown adalah
// pattern object dinamis). Opsi ini mengikuti contoh pada dokumentasi API.
export const SIZE_OPTIONS = ["S", "M", "L", "XL", "XXL"];

// Nilai sort WAJIB sinkron dengan SORT_MAP di
// `sevenluck-backend/src/repositories/orders.repository.js`.
export const ORDER_SORT_OPTIONS = [
  { value: "order_date_desc", label: "Pesanan Terbaru" },
  { value: "deadline_asc", label: "Deadline Terdekat" },
  { value: "total_amount_desc", label: "Total Tertinggi" },
];

export const DEFAULT_ORDER_SORT = "order_date_desc";
