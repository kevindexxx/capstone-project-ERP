import api from "@/services/api";

const MAX_ALL_PAGES = 20;
const ALL_PAGE_SIZE = 100;

function sanitizeParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => {
      if (value === undefined || value === null) return false;
      if (typeof value === "string" && value.trim() === "") return false;
      return true;
    }),
  );
}

/**
 * GET /payments
 * Query yang didukung backend: page, limit, order_id, payment_status,
 * payment_type, start_date, end_date.
 * Response: { message, data: Payment[], meta: { page, limit, total, total_pages } }
 */
export async function getPayments(params) {
  const response = await api.get("/payments", {
    params: sanitizeParams(params),
  });
  return response.data;
}

/**
 * Mengambil seluruh transaksi yang cocok dengan filter server.
 *
 * `GET /payments` belum mendukung `search` maupun `payment_method`, sehingga
 * halaman Payments memakai fungsi ini hanya ketika salah satu filter klien
 * tersebut aktif. Data diambil bertahap (maks 100 per halaman, maks 20
 * halaman) agar pencarian tidak berhenti di halaman pertama.
 */
export async function getAllPayments(params = {}) {
  const first = await getPayments({
    ...params,
    page: 1,
    limit: ALL_PAGE_SIZE,
  });

  const items = Array.isArray(first?.data) ? [...first.data] : [];
  const serverTotal = Math.max(
    0,
    Number(first?.meta?.total) || items.length,
  );
  const totalPages = Math.max(1, Math.ceil(serverTotal / ALL_PAGE_SIZE));
  const pagesToFetch = Math.min(totalPages, MAX_ALL_PAGES);

  for (let page = 2; page <= pagesToFetch; page += 1) {
    const next = await getPayments({
      ...params,
      page,
      limit: ALL_PAGE_SIZE,
    });

    if (Array.isArray(next?.data)) items.push(...next.data);
  }

  return {
    message: first?.message,
    data: items,
    meta: {
      page: 1,
      limit: items.length || ALL_PAGE_SIZE,
      total: items.length,
      total_pages: 1,
      truncated: serverTotal > items.length,
    },
  };
}

/**
 * GET /payments/:id
 * Response: { message, data: Payment }
 */
export async function getPaymentById(id) {
  const response = await api.get(`/payments/${id}`);
  return response.data;
}

/**
 * GET /orders/:id/payments
 * Response: { message, data: Payment[] }
 */
export async function getOrderPayments(orderId) {
  const response = await api.get(`/orders/${orderId}/payments`);
  return response.data;
}

/**
 * GET /orders/:id/payment-summary
 * Response: { message, data: {
 *   order_id, order_code, total_amount, total_paid, outstanding,
 *   payment_status, transactions
 * } }
 */
export async function getOrderPaymentSummary(orderId) {
  const response = await api.get(`/orders/${orderId}/payment-summary`);
  return response.data;
}

/**
 * POST /orders/:id/payments
 * Payload: { payment_type, amount, payment_date?, payment_method, notes? }
 * Server selalu membuat transaksi baru dengan status awal `Pending`.
 * Response: { message, data: Payment } (HTTP 201)
 */
export async function createOrderPayment(orderId, payload) {
  const response = await api.post(`/orders/${orderId}/payments`, payload);
  return response.data;
}

/**
 * PATCH /payments/:id/status
 * Payload: { payment_status: 'Pending' | 'Confirmed' | 'Rejected', notes? }
 * Response: { message, data: Payment }
 */
export async function updatePaymentStatus(paymentId, payload) {
  const response = await api.patch(`/payments/${paymentId}/status`, payload);
  return response.data;
}

export const paymentsService = {
  getPayments,
  getAllPayments,
  getPaymentById,
  getOrderPayments,
  getOrderPaymentSummary,
  createOrderPayment,
  updatePaymentStatus,
};

export default paymentsService;
