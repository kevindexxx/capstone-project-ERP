/**
 * Helper defensif untuk data pembayaran dari GET /payments.
 * Backend mengirim `order_code` dan `customer_name` hasil JOIN, tetapi
 * helper ini tetap aman jika suatu saat response memakai bentuk bersarang.
 */

export function getPaymentId(payment) {
  return payment?.id ?? payment?.payment_id ?? null;
}

export function getPaymentOrderId(payment) {
  return payment?.order_id ?? payment?.order?.id ?? null;
}

export function getPaymentOrderCode(payment) {
  const code = payment?.order_code ?? payment?.order?.order_code;
  return typeof code === "string" && code.trim() ? code.trim() : "—";
}

export function getPaymentCustomerName(payment) {
  const name = payment?.customer_name ?? payment?.order?.customer_name;
  return typeof name === "string" && name.trim() ? name.trim() : "Tanpa nama";
}

export function getPaymentMethod(payment) {
  const method = payment?.payment_method;
  return typeof method === "string" && method.trim() ? method.trim() : "—";
}

export function getPaymentNotes(payment) {
  return typeof payment?.notes === "string" ? payment.notes.trim() : "";
}

export function getPaymentSearchText(payment) {
  return [
    getPaymentOrderCode(payment),
    getPaymentCustomerName(payment),
    payment?.payment_type,
    payment?.payment_method,
    payment?.payment_status,
    payment?.notes,
    payment?.amount,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

/**
 * Pencarian klien untuk kolom yang tidak didukung query backend
 * (kode pesanan, nama pelanggan, catatan, dsb).
 */
export function matchesPaymentSearch(payment, query) {
  const normalized = String(query ?? "")
    .trim()
    .toLowerCase();
  if (!normalized) return true;

  const haystack = getPaymentSearchText(payment);
  return normalized
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}
