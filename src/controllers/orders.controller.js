const ordersService = require('../services/orders.service');
const parseId = require('../utils/parseId');
const { success } = require('../utils/response');

async function list(req, res) {
  const { items, meta } = await ordersService.listOrders(req.query);
  return success(res, {
    message: 'Daftar pesanan berhasil diambil.',
    data: items,
    meta
  });
}

async function get(req, res) {
  const order = await ordersService.getOrder(parseId(req.params.id));
  return success(res, {
    message: 'Detail pesanan berhasil diambil.',
    data: order
  });
}

async function create(req, res) {
  const order = await ordersService.createOrder(req.body, req.user);
  return success(res, {
    message: 'Pesanan berhasil disimpan.',
    data: order,
    statusCode: 201
  });
}

async function update(req, res) {
  const order = await ordersService.updateOrder(parseId(req.params.id), req.body);
  return success(res, {
    message: 'Pesanan berhasil diperbarui.',
    data: order
  });
}

async function updateStatus(req, res) {
  const order = await ordersService.updateWorkStatus(parseId(req.params.id), req.body, req.user);
  return success(res, {
    message: 'Status pengerjaan berhasil diperbarui.',
    data: order
  });
}

async function history(req, res) {
  const data = await ordersService.getOrderHistory(parseId(req.params.id));
  return success(res, {
    message: 'Riwayat status pesanan berhasil diambil.',
    data
  });
}

async function remove(req, res) {
  const result = await ordersService.softDelete(parseId(req.params.id));
  return success(res, {
    message: 'Pesanan berhasil dinonaktifkan.',
    data: result
  });
}

module.exports = {
  list,
  get,
  create,
  update,
  updateStatus,
  history,
  remove
};
