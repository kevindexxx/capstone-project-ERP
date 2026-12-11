/**
 * Opsi pembayaran & identitas bisnis untuk invoice.
 *
 * Nilai enum WAJIB 100% sinkron dengan validator Joi backend:
 * `sevenluck-backend/src/validators/payments.validator.js`.
 *
 * Catatan perbedaan dengan PRD:
 * - PRD menyebut metode seperti "Transfer Bank" / "QRIS", tetapi backend
 *   aktual hanya menerima: Transfer, Cash, Lainnya.
 * - `payment_type` backend: DP, Pelunasan, Lainnya.
 * - `payment_status` transaksi: Pending, Confirmed, Rejected.
 *   Status pesanan (Belum Bayar/DP/Lunas) adalah status turunan, bukan enum
 *   transaksi, dan berada di `src/constants/orderOptions.js` sebagai
 *   `PAYMENT_ORDER_STATUSES`.
 */

export const PAYMENT_TYPES = ["DP", "Pelunasan", "Lainnya"];

export const PAYMENT_METHODS = ["Transfer", "Cash", "Lainnya"];

export const PAYMENT_TX_STATUSES = ["Pending", "Confirmed", "Rejected"];

/**
 * Fallback identitas bisnis untuk header invoice.
 * Response `GET /orders/:id/invoice` sudah membawa objek `business` dari
 * environment backend (`BUSINESS_NAME`, `BUSINESS_CONTACT`,
 * `BUSINESS_ADDRESS`). Konstanta ini dipakai sebagai fallback UI dan agar
 * tagline/kontak/alamat cukup diubah di satu tempat.
 */
export const BUSINESS_INFO = {
  name: "Sevenluck Apparel",
  tagline: "Jasa Sablon",
  contact: "085173005949",
  address: "Jl. Simo Sidomulyo VI No.43, Petemon, Kec. Sawahan, Surabaya, Jawa Timur 60252",
};
