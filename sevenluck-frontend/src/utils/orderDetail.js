/**
 * Helper defensif untuk halaman detail pesanan.
 * Semua angka pembayaran tetap berasal dari backend (`payment_summary`);
 * frontend hanya menghitung persentase progress untuk visualisasi.
 */

function toNumberOrNull(value) {
  if (value === null || value === undefined || value === "") return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

export const ORDER_STATUS_FLOW = ["Baru", "Diproses", "Selesai"];

export const NEXT_ORDER_STATUS = {
  Baru: "Diproses",
  Diproses: "Selesai",
  Selesai: null,
};

export function getPaymentSnapshot(order = {}) {
  const summary = order?.payment_summary ?? {};

  const totalAmount =
    toNumberOrNull(summary.total_amount) ??
    toNumberOrNull(order?.total_amount) ??
    0;
  const totalPaid =
    toNumberOrNull(summary.total_paid) ??
    toNumberOrNull(order?.paid_amount) ??
    0;
  const outstanding =
    toNumberOrNull(summary.outstanding) ??
    Math.max(totalAmount - totalPaid, 0);
  const paymentStatus = summary.payment_status ?? order?.payment_status ?? null;

  const dpTarget = totalAmount * 0.5;
  const percentage =
    totalAmount > 0
      ? Math.min(100, Math.max(0, (totalPaid / totalAmount) * 100))
      : 0;

  return {
    totalAmount,
    totalPaid,
    outstanding,
    paymentStatus,
    dpTarget,
    percentage,
    isDpMet: totalPaid >= dpTarget,
  };
}

/**
 * `size_breakdown` dapat berupa object JSONB, string JSON, atau null.
 * Hasilkan daftar { size, quantity } yang aman dirender.
 */
export function getSizeBreakdownEntries(value) {
  let data = value;

  if (typeof data === "string") {
    if (!data.trim()) return [];
    try {
      data = JSON.parse(data);
    } catch {
      return [];
    }
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) return [];

  return Object.entries(data)
    .map(([size, quantity]) => {
      const numeric = Number(quantity);
      return {
        size: String(size),
        quantity: Number.isFinite(numeric) ? numeric : 0,
      };
    })
    .filter((entry) => entry.size && entry.quantity > 0);
}

/**
 * Ubah kontak Indonesia menjadi nomor wa.me yang aman.
 * Mengembalikan null bila kontak tidak memuat nomor yang masuk akal.
 */
export function getWhatsAppNumber(contact) {
  const digits = String(contact ?? "").replace(/\D/g, "");
  if (!digits) return null;

  let normalized = digits;
  if (normalized.startsWith("0")) normalized = `62${normalized.slice(1)}`;
  else if (normalized.startsWith("8")) normalized = `62${normalized}`;

  return normalized.length >= 8 && normalized.length <= 15 ? normalized : null;
}

export function getItemSubtotal(item = {}) {
  const subtotal = toNumberOrNull(item?.subtotal);
  if (subtotal !== null) return subtotal;

  const quantity = toNumberOrNull(item?.quantity) ?? 0;
  const unitPrice = toNumberOrNull(item?.unit_price) ?? 0;
  return quantity * unitPrice;
}

export function getOrderItemCount(items) {
  if (!Array.isArray(items)) return 0;
  return items.reduce((total, item) => {
    const quantity = toNumberOrNull(item?.quantity) ?? 0;
    return total + quantity;
  }, 0);
}
