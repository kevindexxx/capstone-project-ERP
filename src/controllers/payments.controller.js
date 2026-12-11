const paymentsService = require('../services/payments.service');
const parseId = require('../utils/parseId');
const { success } = require('../utils/response');

async function list(req, res) {
  const { items, meta } = await paymentsService.listPayments(req.query);
  return success(res, {
    message: 'Daftar pembayaran berhasil diambil.',
    data: items,
    meta
  });
}

async function get(req, res) {
  const payment = await paymentsService.getPayment(parseId(req.params.id));
  return success(res, {
    message: 'Detail pembayaran berhasil diambil.',
    data: payment
  });
}

async function create(req, res) {
  const payment = await paymentsService.createPayment(
    parseId(req.params.id),
    req.body,
    req.user
  );
  return success(res, {
    message: 'Transaksi pembayaran berhasil dicatat. Status awal: Pending.',
    data: payment,
    statusCode: 201
  });
}

async function updateStatus(req, res) {
  const payment = await paymentsService.updatePaymentStatus(
    parseId(req.params.id),
    req.body,
    req.user
  );
  return success(res, {
    message: 'Status pembayaran berhasil diperbarui.',
    data: payment
  });
}

async function listByOrder(req, res) {
  const data = await paymentsService.getOrderPayments(parseId(req.params.id));
  return success(res, {
    message: 'Riwayat pembayaran pesanan berhasil diambil.',
    data
  });
}

async function summaryByOrder(req, res) {
  const data = await paymentsService.getPaymentSummary(parseId(req.params.id));
  return success(res, {
    message: 'Ringkasan pembayaran berhasil dihitung.',
    data
  });
}

async function history(req, res) {
  const data = await paymentsService.getPaymentHistory(parseId(req.params.id));
  return success(res, {
    message: 'Riwayat perubahan status pembayaran berhasil diambil.',
    data
  });
}

module.exports = {
  list,
  get,
  create,
  updateStatus,
  listByOrder,
  summaryByOrder,
  history
};
