const uploadsService = require('../services/uploads.service');
const { success } = require('../utils/response');

async function uploadMockups(req, res) {
  const items = await uploadsService.uploadMockups(req);
  return success(res, {
    message: 'Mockup berhasil diunggah.',
    data: items,
    statusCode: 201
  });
}

async function deleteMockup(req, res) {
  const result = await uploadsService.deleteMockup(req.params.id);
  return success(res, {
    message: 'Mockup berhasil dihapus.',
    data: result
  });
}

module.exports = {
  uploadMockups,
  deleteMockup
};
