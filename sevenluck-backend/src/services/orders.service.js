const env = require('../config/environment');
const db = require('../config/database');
const ordersRepository = require('../repositories/orders.repository');
const paymentsRepository = require('../repositories/payments.repository');
const aiRepository = require('../repositories/ai.repository');
const AppError = require('../utils/AppError');
const { canTransition } = require('../utils/orderStatus');
const { computeOrderTotal, computePaymentSummary, round2 } = require('../utils/payment');
const { generateOrderCode } = require('../utils/generateOrderCode');

function mapNumber(value) {
  return value === null || value === undefined ? null : Number(value);
}

function normalizeMockupUrls(value) {
  if (!Array.isArray(value)) return [];
  const cleaned = value
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean);
  // batasi sesuai kontrak frontend
  return cleaned.slice(0, 5);
}

function mapOrder(row) {
  if (!row) return null;
  return {
    ...row,
    id: Number(row.id),
    user_id: Number(row.user_id),
    total_amount: Number(row.total_amount),
    paid_amount: Number(row.paid_amount || 0),
    total_quantity: Number(row.total_quantity || 0),
    source_ai_log_id: mapNumber(row.source_ai_log_id),
    mockup_urls: normalizeMockupUrls(row.mockup_urls)
  };
}

function mapItem(row) {
  return {
    ...row,
    id: Number(row.id),
    order_id: Number(row.order_id),
    quantity: Number(row.quantity),
    unit_price: Number(row.unit_price),
    subtotal: Number(row.subtotal)
  };
}

function normalizeItems(items = []) {
  return items.map((item) => ({
    product_type: String(item.product_type).trim(),
    material_source: item.material_source,
    quantity: Number(item.quantity),
    unit_price: Number(item.unit_price),
    color: item.color || null,
    size_breakdown: item.size_breakdown && Object.keys(item.size_breakdown).length
      ? item.size_breakdown
      : null,
    item_notes: item.item_notes || null
  }));
}

function validateSizeBreakdown(items) {
  for (const item of items) {
    if (!item.size_breakdown) continue;
    const total = Object.values(item.size_breakdown).reduce((sum, value) => sum + Number(value), 0);
    if (total !== item.quantity) {
      throw AppError.badRequest(
        'Rincian ukuran harus memiliki total yang sama dengan quantity item.',
        [{ field: 'size_breakdown', message: `Jumlah ukuran ${total} tidak sesuai dengan quantity ${item.quantity}.` }]
      );
    }
  }
}

async function buildOrderDetail(orderId) {
  const order = mapOrder(await ordersRepository.findOrderById(orderId));
  if (!order) throw AppError.notFound('Pesanan tidak ditemukan.');

  const [items, payments, history] = await Promise.all([
    ordersRepository.findOrderItems(orderId),
    paymentsRepository.findPaymentsByOrder(orderId),
    ordersRepository.findStatusHistory(orderId)
  ]);

  return {
    ...order,
    items: items.map(mapItem),
    payments: payments.map((payment) => ({
      ...payment,
      id: Number(payment.id),
      order_id: Number(payment.order_id),
      amount: Number(payment.amount)
    })),
    payment_summary: computePaymentSummary(order, payments),
    status_history: history.map((entry) => ({
      ...entry,
      id: Number(entry.id),
      order_id: Number(entry.order_id),
      user_id: Number(entry.user_id)
    }))
  };
}

async function createOrder(payload, user) {
  const items = normalizeItems(payload.items);
  validateSizeBreakdown(items);
  const totalAmount = computeOrderTotal(items);
  const mockupUrls = normalizeMockupUrls(payload.mockup_urls);

  const order = await db.transaction(async (client) => {
    const sequence = await client.query("SELECT nextval('order_code_seq') AS value");
    const orderCode = generateOrderCode(sequence.rows[0].value, payload.order_date);

    const created = await ordersRepository.createOrder(
      client,
      { ...payload, mockup_urls: mockupUrls },
      user.id,
      totalAmount,
      orderCode
    );

    await ordersRepository.createOrderItems(client, created.id, items);
    await ordersRepository.createStatusHistory(
      client,
      created.id,
      user.id,
      null,
      'Baru',
      'Pesanan dibuat.'
    );

    if (payload.source_ai_log_id) {
      await aiRepository.markApplied(client, payload.source_ai_log_id);
    }

    return created;
  });

  return buildOrderDetail(order.id);
}

async function listOrders(filters) {
  const result = await ordersRepository.findOrders(filters);
  const totalPages = Math.ceil(result.total / filters.limit);

  return {
    items: result.rows.map(mapOrder),
    meta: {
      page: filters.page,
      limit: filters.limit,
      total: result.total,
      total_pages: totalPages
    }
  };
}

async function getOrder(id) {
  return buildOrderDetail(id);
}

async function getOrderHistory(id) {
  const order = mapOrder(await ordersRepository.findOrderById(id));
  if (!order) throw AppError.notFound('Pesanan tidak ditemukan.');
  return ordersRepository.findStatusHistory(id);
}

async function updateOrder(id, payload) {
  const existing = mapOrder(await ordersRepository.findOrderById(id));
  if (!existing) throw AppError.notFound('Pesanan tidak ditemukan.');

  const items = payload.items ? normalizeItems(payload.items) : null;
  if (items) validateSizeBreakdown(items);

  const existingItems = items ? [] : await ordersRepository.findOrderItems(id);
  const newTotal = items ? computeOrderTotal(items) : computeOrderTotal(existingItems);

  const summary = computePaymentSummary(
    existing,
    await paymentsRepository.findPaymentsByOrder(id)
  );
  if (Number(summary.total_paid) > newTotal) {
    throw AppError.unprocessable(
      'Total pesanan tidak boleh lebih kecil daripada pembayaran yang sudah terkonfirmasi.',
      'TOTAL_BELOW_PAID_AMOUNT'
    );
  }

  const orderDate = payload.order_date || existing.order_date;
  const deadlineDate = payload.deadline_date || existing.deadline_date;
  if (deadlineDate < orderDate) {
    throw AppError.badRequest(
      'Deadline tidak boleh lebih awal dari tanggal pesanan.',
      [{ field: 'deadline_date', message: 'Deadline tidak boleh lebih awal dari tanggal pesanan.' }]
    );
  }

  const normalizedPayload = { ...payload, order_date: orderDate, deadline_date: deadlineDate };
  if (Object.prototype.hasOwnProperty.call(payload, 'mockup_urls')) {
    normalizedPayload.mockup_urls = normalizeMockupUrls(payload.mockup_urls);
  }

  await db.transaction(async (client) => {
    await ordersRepository.updateOrder(client, id, normalizedPayload, newTotal);
    if (items) {
      await ordersRepository.deleteOrderItems(client, id);
      await ordersRepository.createOrderItems(client, id, items);
    }
  });

  return buildOrderDetail(id);
}

async function updateWorkStatus(id, payload, user) {
  const order = mapOrder(await ordersRepository.findOrderById(id));
  if (!order) throw AppError.notFound('Pesanan tidak ditemukan.');

  const target = payload.work_status;

  if (!canTransition(order.work_status, target)) {
    throw AppError.unprocessable(
      `Transisi status dari "${order.work_status}" ke "${target}" tidak diizinkan. Alur yang benar: Baru -> Diproses -> Selesai.`,
      'INVALID_STATUS_TRANSITION'
    );
  }

  if (target === 'Diproses' && env.STRICT_DP_50_PERCENT) {
    const minimum = round2(Number(order.total_amount) * 0.5);
    if (Number(order.paid_amount) < minimum) {
      throw AppError.unprocessable(
        `DP terkonfirmasi harus minimal 50% (${minimum}) sebelum pesanan diproses.`,
        'DP_REQUIREMENT_NOT_MET'
      );
    }
  }

  await db.transaction(async (client) => {
    await ordersRepository.updateWorkStatus(client, id, target);
    await ordersRepository.createStatusHistory(
      client,
      id,
      user.id,
      order.work_status,
      target,
      payload.notes || null
    );
  });

  return buildOrderDetail(id);
}

async function softDelete(id) {
  const deleted = await db.transaction((client) => ordersRepository.softDelete(client, id));
  if (!deleted) throw AppError.notFound('Pesanan tidak ditemukan atau sudah dinonaktifkan.');
  return { id: Number(id), deleted_at: new Date().toISOString() };
}

module.exports = {
  createOrder,
  listOrders,
  getOrder,
  getOrderHistory,
  updateOrder,
  updateWorkStatus,
  softDelete,
  buildOrderDetail
};
