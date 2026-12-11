import { deriveInvoiceNumber } from "@/utils/formatters";

function toAmount(value) {
  if (value === null || value === undefined || value === "") return 0;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Nomor invoice tampilan untuk daftar; preview memakai response backend. */
export function getInvoiceNumber(order) {
  const orderCode =
    typeof order?.order_code === "string" ? order.order_code : "";

  return deriveInvoiceNumber(orderCode);
}

export function getInvoiceCustomerName(order) {
  const name = order?.customer_name;
  return typeof name === "string" && name.trim() ? name.trim() : "Tanpa nama";
}

/**
 * GET /orders mengirim total_amount dan paid_amount (hanya transaksi
 * Confirmed). Sisa tagihan diturunkan dari dua angka backend tersebut.
 */
export function getInvoiceAmounts(order) {
  const total = round2(toAmount(order?.total_amount));
  const paid = round2(toAmount(order?.paid_amount));

  return {
    total,
    paid,
    outstanding: round2(Math.max(total - paid, 0)),
  };
}

/**
 * Backend mencari order_code, bukan nomor invoice turunan. Ubah awalan
 * INV- menjadi ORD- agar pencarian nomor invoice tetap bekerja di server.
 */
export function normalizeInvoiceSearch(value) {
  return String(value ?? "")
    .trim()
    .replace(/^INV-/i, "ORD-");
}
