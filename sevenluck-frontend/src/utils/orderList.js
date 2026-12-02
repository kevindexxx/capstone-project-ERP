import { formatDateInput, isNearDeadline } from "@/utils/formatters";

/**
 * Helper defensif untuk data daftar pesanan.
 * Endpoint list backend mengirim `product_summary` (string) dan
 * `total_quantity`, tetapi beberapa respons bisa memuat `items` berupa array
 * atau string ringkasan. Semua bentuk tersebut harus aman dirender.
 */

export function getOrderId(order) {
  return order?.id ?? order?.order_id ?? null;
}

export function getOrderCode(order) {
  const code = order?.order_code;
  return typeof code === "string" && code.trim() ? code.trim() : "Tanpa kode";
}

export function getProductSummary(order) {
  const productSummary =
    typeof order?.product_summary === "string"
      ? order.product_summary.trim()
      : "";
  if (productSummary) return productSummary;

  const items = order?.items;

  if (typeof items === "string" && items.trim()) {
    return items.trim();
  }

  if (Array.isArray(items) && items.length) {
    const names = items
      .map((item) => {
        if (typeof item === "string") return item.trim();
        return typeof item?.product_type === "string"
          ? item.product_type.trim()
          : "";
      })
      .filter(Boolean);

    const uniqueNames = [...new Set(names)];
    if (uniqueNames.length) return uniqueNames.join(", ");
  }

  return "Belum ada produk";
}

export function getTotalQuantity(order) {
  const directTotal = Number(order?.total_quantity);
  if (Number.isFinite(directTotal) && directTotal > 0) return directTotal;

  if (Array.isArray(order?.items) && order.items.length) {
    const itemTotal = order.items.reduce((total, item) => {
      const quantity = Number(item?.quantity);
      return Number.isFinite(quantity) ? total + quantity : total;
    }, 0);

    if (itemTotal > 0) return itemTotal;
  }

  return Number.isFinite(directTotal) ? directTotal : 0;
}

/**
 * Mengembalikan "Terlambat" / "Mendekati Deadline" / null.
 * Tetap memakai isNearDeadline agar aturan PRD konsisten dengan halaman lain.
 */
export function getDeadlineWarning(order) {
  const deadline = order?.deadline_date;
  const workStatus = order?.work_status;

  if (!isNearDeadline(deadline, workStatus)) return null;

  const deadlineDate = formatDateInput(deadline);
  const today = formatDateInput(new Date());

  return deadlineDate && deadlineDate < today
    ? "Terlambat"
    : "Mendekati Deadline";
}
