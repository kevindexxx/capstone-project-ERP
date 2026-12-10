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

async function getMockupFile(req, res) {
  const file = await uploadsService.getMockupFile(req.params.id);

  res.setHeader('Content-Type', file.mime_type || 'application/octet-stream');
  res.setHeader('Content-Length', String(file.size_bytes || file.file_data.length));
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  // inline agar bisa dipreview <img>; filename untuk fallback
  const safeName = String(file.original_filename || 'mockup').replace(/"/g, '');
  res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);

  return res.status(200).send(file.file_data);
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
  getMockupFile,
  deleteMockup
};
