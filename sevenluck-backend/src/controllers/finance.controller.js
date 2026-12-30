const financeService = require('../services/finance.service');
const parseId = require('../utils/parseId');
const { success } = require('../utils/response');

async function getSummary(req, res) {
  const data = await financeService.getSummary(req.query);
  return success(res, {
    message: 'Ringkasan keuangan berhasil diambil.',
    data
  });
}

async function getCashflowTrend(req, res) {
  const data = await financeService.getCashflowTrend(req.query);
  return success(res, {
    message: 'Tren arus kas dan laba bersih berhasil diambil.',
    data
  });
}

async function getOpeningBalance(req, res) {
  const data = await financeService.getOpeningBalance();
  return success(res, {
    message: 'Pengaturan saldo awal berhasil diambil.',
    data
  });
}

async function setOpeningBalance(req, res) {
  const data = await financeService.setOpeningBalance(req.body, req.user);
  return success(res, {
    message: 'Saldo awal berhasil disimpan.',
    data
  });
}

async function listExpenses(req, res) {
  const { items, meta } = await financeService.listExpenses(req.query);
  return success(res, {
    message: 'Daftar pengeluaran berhasil diambil.',
    data: items,
    meta
  });
}

async function createExpense(req, res) {
  const data = await financeService.createExpense(req.body, req.user);
  return success(res, {
    message: 'Pengeluaran berhasil dicatat.',
    data,
    statusCode: 201
  });
}

async function updateExpense(req, res) {
  const data = await financeService.updateExpense(parseId(req.params.id), req.body);
  return success(res, {
    message: 'Pengeluaran berhasil diperbarui.',
    data
  });
}

async function deleteExpense(req, res) {
  const data = await financeService.deleteExpense(parseId(req.params.id));
  return success(res, {
    message: 'Pengeluaran berhasil dihapus.',
    data
  });
}

module.exports = {
  getSummary,
  getCashflowTrend,
  getOpeningBalance,
  setOpeningBalance,
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense
};
