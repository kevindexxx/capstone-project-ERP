const db = require('../config/database');
const ordersRepository = require('../repositories/orders.repository');
const paymentsRepository = require('../repositories/payments.repository');
const AppError = require('../utils/AppError');
const { computePaymentSummary, round2 } = require('../utils/payment');

/**
 * Transaksi pembayaran dapat dikoreksi, tetapi setiap perubahan dicatat.
 * Rejected -> Confirmed tidak diizinkan langsung; harus melalui Pending.
 */
const ALLOWED_STATUS_TRANSITIONS = {
  Pending: ['Confirmed', 'Rejected'],
  Rejected: ['Pending'],
  Confirmed: ['Rejected']
};

function mapPayment(row) {
  if (!row) return null;
  return {
    ...row,
    id: Number(row.id),
    order_id: Number(row.order_id),
    amount: Number(row.amount)
  };
}

async function loadOrder(orderId) {
  const order = await ordersRepository.findOrderById(orderId);
  if (!order) throw AppError.notFound('Pesanan tidak ditemukan.');
  return {
    id: Number(order.id),
    order_code: order.order_code,
    customer_name: order.customer_name,
    total_amount: Number(order.total_amount)
  };
}

async function createPayment(orderId, payload, user) {
  const order = await loadOrder(orderId);
  const payments = await paymentsRepository.findPaymentsByOrder(orderId);
  const summary = computePaymentSummary(order, payments);

  if (Number(payload.amount) > summary.outstanding) {
    throw AppError.unprocessable(
      `Nominal ${payload.amount} melebihi sisa tagihan ${summary.outstanding}.`,
      'PAYMENT_EXCEEDS_OUTSTANDING'
    );
  }

  const payment = await db.transaction(async (client) => {
    const created = await paymentsRepository.createPayment(client, orderId, payload);
    await paymentsRepository.createStatusHistory(
      client,
      created.id,
      user.id,
      null,
      'Pending',
      'Transaksi pembayaran dicatat.'
    );
    return created;
  });

  return mapPayment(payment);
}

async function updatePaymentStatus(id, payload, user) {
  const updated = await db.transaction(async (client) => {
    const payment = await paymentsRepository.findPaymentById(id, client, true);
    if (!payment) throw AppError.notFound('Transaksi pembayaran tidak ditemukan.');

    const target = payload.payment_status;
    if (payment.payment_status === target) {
      throw AppError.unprocessable('Status pembayaran tidak berubah.', 'NO_STATUS_CHANGE');
    }

    if (!(ALLOWED_STATUS_TRANSITIONS[payment.payment_status] || []).includes(target)) {
      throw AppError.unprocessable(
        `Perubahan status dari "${payment.payment_status}" ke "${target}" tidak diizinkan.`,
        'INVALID_PAYMENT_TRANSITION'
      );
    }

    if (target === 'Confirmed') {
      const allPayments = await paymentsRepository.findPaymentsByOrder(payment.order_id, client);
      const otherConfirmed = allPayments
        .filter((item) => Number(item.id) !== Number(payment.id) && item.payment_status === 'Confirmed')
        .reduce((sum, item) => sum + Number(item.amount), 0);

      const total = Number(payment.order_total_amount);
      if (round2(otherConfirmed + Number(payment.amount)) > total) {
        throw AppError.unprocessable(
          'Konfirmasi pembayaran ini menyebabkan total pembayaran melebihi total pesanan.',
          'PAYMENT_EXCEEDS_OUTSTANDING'
        );
      }
    }

    const result = await paymentsRepository.updatePaymentStatus(client, id, target);
    await paymentsRepository.createStatusHistory(
      client,
      id,
      user.id,
      payment.payment_status,
      target,
      payload.notes || null
    );
    return result;
  });

  return mapPayment(updated);
}

async function getPayment(id) {
  const payment = await paymentsRepository.findPaymentById(id);
  if (!payment) throw AppError.notFound('Transaksi pembayaran tidak ditemukan.');
  return mapPayment(payment);
}

async function listPayments(filters) {
  const result = await paymentsRepository.findPayments(filters);
  return {
    items: result.rows.map(mapPayment),
    meta: {
      page: filters.page,
      limit: filters.limit,
      total: result.total,
      total_pages: Math.ceil(result.total / filters.limit)
    }
  };
}

async function getOrderPayments(orderId) {
  await loadOrder(orderId);
  const payments = await paymentsRepository.findPaymentsByOrder(orderId);
  return payments.map(mapPayment);
}

async function getPaymentSummary(orderId) {
  const order = await loadOrder(orderId);
  const payments = await paymentsRepository.findPaymentsByOrder(orderId);
  return {
    order_id: order.id,
    order_code: order.order_code,
    ...computePaymentSummary(order, payments),
    transactions: payments.length
  };
}

async function getPaymentHistory(id) {
  const payment = await paymentsRepository.findPaymentById(id);
  if (!payment) throw AppError.notFound('Transaksi pembayaran tidak ditemukan.');
  return paymentsRepository.findPaymentHistory(id);
}

module.exports = {
  ALLOWED_STATUS_TRANSITIONS,
  createPayment,
  updatePaymentStatus,
  getPayment,
  listPayments,
  getOrderPayments,
  getPaymentSummary,
  getPaymentHistory
};
