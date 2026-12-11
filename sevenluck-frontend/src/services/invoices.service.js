import api from "@/services/api";

/**
 * GET /orders/:id/invoice
 * Response: { message, data: {
 *   invoice_number, invoice_date, order_code, deadline_date,
 *   business: { name, contact, address },
 *   customer: { name, contact, segment },
 *   items: [{ product_type, material_source, quantity, unit_price,
 *             subtotal, color, size_breakdown, item_notes }],
 *   payment: { total_amount, total_paid, outstanding, payment_status },
 *   notes, dynamic
 * } }
 *
 * Catatan: total pembayaran TIDAK berada di top-level response, melainkan
 * di dalam objek `payment`.
 */
export async function getOrderInvoice(orderId) {
  const response = await api.get(`/orders/${orderId}/invoice`);
  return response.data;
}

export const invoicesService = {
  getOrderInvoice,
};

export default invoicesService;
