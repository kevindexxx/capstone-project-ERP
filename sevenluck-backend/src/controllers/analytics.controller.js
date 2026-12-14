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

async function exportData(req, res) {
  const file = await analyticsService.exportAnalytics(req.query);

  res.setHeader('Content-Type', file.contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
  res.setHeader('Content-Length', file.buffer.length);

  return res.status(200).send(file.buffer);
}

async function importData(req, res) {
  const result = await analyticsService.importHistoricalSales(req.file);

  return success(res, {
    message: 'Import data historis berhasil diproses.',
    data: result
  });
}

module.exports = {
  summary,
  salesTrend,
  orderStatus,
  dataQuality,
  exportData,
  importData
};
