const analyticsService = require('../services/analytics.service');
const { success } = require('../utils/response');

async function summary(req, res) {
  const data = await analyticsService.getSummary(req.query);
  return success(res, {
    message: 'Ringkasan analytics berhasil diambil.',
    data
  });
}

async function salesTrend(req, res) {
  const data = await analyticsService.getSalesTrend(req.query);
  return success(res, {
    message: 'Tren penjualan berhasil diambil.',
    data
  });
}

async function orderStatus(req, res) {
  const data = await analyticsService.getOrderStatus(req.query);
  return success(res, {
    message: 'Distribusi status pesanan berhasil diambil.',
    data
  });
}

async function dataQuality(req, res) {
  const data = await analyticsService.getDataQuality(req.query);
  return success(res, {
    message: 'Informasi kualitas data berhasil diambil.',
    data
  });
}

module.exports = {
  summary,
  salesTrend,
  orderStatus,
  dataQuality
};
