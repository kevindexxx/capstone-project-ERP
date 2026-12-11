const aiService = require('../services/ai.service');
const parseId = require('../utils/parseId');
const { success } = require('../utils/response');

async function extractOrder(req, res) {
  const data = await aiService.extractOrder(req.body.raw_text);
  return success(res, {
    message: 'Teks berhasil diekstrak. Silakan periksa kembali hasilnya.',
    data
  });
}

async function listLogs(req, res) {
  const { items, meta } = await aiService.listLogs(req.query);
  return success(res, {
    message: 'Riwayat ekstraksi AI berhasil diambil.',
    data: items,
    meta
  });
}

async function getLog(req, res) {
  const data = await aiService.getLog(parseId(req.params.id, 'log id'));
  return success(res, {
    message: 'Detail riwayat ekstraksi AI berhasil diambil.',
    data
  });
}

module.exports = {
  extractOrder,
  listLogs,
  getLog
};
