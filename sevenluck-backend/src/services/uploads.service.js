const fs = require('node:fs');
const path = require('node:path');

const AppError = require('../utils/AppError');
const {
  MAX_MOCKUP_FILES,
  toPublicMockupUrl,
  resolveMockupPathById,
  ensureMockupDir
} = require('../utils/mockupUpload');

function mapUploadedMockup(req, file) {
  const filename = file.filename;
  return {
    id: filename,
    url: toPublicMockupUrl(req, filename),
    filename: file.originalname || filename,
    size: Number(file.size || 0),
    mime_type: file.mimetype || 'image/*'
  };
}

async function uploadMockups(req) {
  const files = Array.isArray(req.files) ? req.files : [];
  if (files.length === 0) {
    throw AppError.badRequest('Minimal satu file mockup wajib diunggah.', [
      { field: 'files', message: 'Pilih minimal satu gambar mockup.' }
    ]);
  }

  if (files.length > MAX_MOCKUP_FILES) {
    throw AppError.badRequest(`Maksimal ${MAX_MOCKUP_FILES} file mockup per unggahan.`);
  }

  return files.map((file) => mapUploadedMockup(req, file));
}

async function deleteMockup(mockupId) {
  ensureMockupDir();
  const targetPath = resolveMockupPathById(mockupId);
  if (!targetPath) {
    throw AppError.badRequest('ID mockup tidak valid.');
  }

  const uploadsRoot = path.resolve(path.join(__dirname, '..', '..', 'uploads', 'mockups'));
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(uploadsRoot)) {
    throw AppError.badRequest('ID mockup tidak valid.');
  }

  try {
    await fs.promises.unlink(resolved);
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      throw AppError.notFound('File mockup tidak ditemukan.');
    }
    throw error;
  }

  return { id: path.basename(resolved), deleted: true };
}

module.exports = {
  uploadMockups,
  deleteMockup
};
