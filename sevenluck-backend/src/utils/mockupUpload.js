const path = require('node:path');
const crypto = require('node:crypto');
const multer = require('multer');

const AppError = require('./AppError');

const MAX_MOCKUP_FILES = 5;
const MAX_MOCKUP_SIZE_BYTES = 5 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp']
]);

function buildMockupFilename(originalName, mimeType) {
  const extFromMime = ALLOWED_MIME_TYPES.get(mimeType);
  const extFromName = path.extname(String(originalName || '')).toLowerCase();
  const safeExt = extFromMime || (['.jpg', '.jpeg', '.png', '.webp'].includes(extFromName) ? extFromName : '.jpg');
  const id = crypto.randomUUID();
  return `${Date.now()}-${id}${safeExt}`;
}

function sanitizeStoredName(id) {
  const safeId = path.basename(String(id || ''));
  if (!safeId || safeId !== String(id || '')) return null;
  // hanya izinkan nama file yang kita generate (angka-uuid.ext)
  if (!/^[0-9]+-[a-f0-9-]+\.(jpg|jpeg|png|webp)$/i.test(safeId)) return null;
  return safeId;
}

function fileFilter(req, file, cb) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(AppError.badRequest('Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.', [
      { field: 'files', message: `File "${file.originalname}" memiliki format tidak didukung.` }
    ]));
  }
  return cb(null, true);
}

const uploadMockups = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: {
    fileSize: MAX_MOCKUP_SIZE_BYTES,
    files: MAX_MOCKUP_FILES
  }
});

function getPublicBaseUrl(req) {
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  const protocol = forwardedProto || req.protocol || 'https';
  const host = req.get('host');
  return `${protocol}://${host}`;
}

function toPublicMockupUrl(req, storedName) {
  return `${getPublicBaseUrl(req)}/uploads/mockups/${encodeURIComponent(storedName)}`;
}

module.exports = {
  MAX_MOCKUP_FILES,
  MAX_MOCKUP_SIZE_BYTES,
  uploadMockups,
  buildMockupFilename,
  sanitizeStoredName,
  toPublicMockupUrl
};
