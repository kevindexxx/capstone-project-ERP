const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const multer = require('multer');

const AppError = require('./AppError');

const UPLOAD_ROOT = path.join(__dirname, '..', '..', 'uploads');
const MOCKUP_DIR = path.join(UPLOAD_ROOT, 'mockups');
const MAX_MOCKUP_FILES = 5;
const MAX_MOCKUP_SIZE_BYTES = 5 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp']
]);

function ensureMockupDir() {
  fs.mkdirSync(MOCKUP_DIR, { recursive: true });
}

function buildMockupFilename(originalName, mimeType) {
  const extFromMime = ALLOWED_MIME_TYPES.get(mimeType);
  const extFromName = path.extname(String(originalName || '')).toLowerCase();
  const safeExt = extFromMime || (['.jpg', '.jpeg', '.png', '.webp'].includes(extFromName) ? extFromName : '.jpg');
  const id = crypto.randomUUID();
  return `${Date.now()}-${id}${safeExt}`;
}

function getMockupDir() {
  ensureMockupDir();
  return MOCKUP_DIR;
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      ensureMockupDir();
      cb(null, MOCKUP_DIR);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    try {
      cb(null, buildMockupFilename(file.originalname, file.mimetype));
    } catch (error) {
      cb(error);
    }
  }
});

function fileFilter(req, file, cb) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(AppError.badRequest('Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.', [
      { field: 'files', message: `File "${file.originalname}" memiliki format tidak didukung.` }
    ]));
  }
  return cb(null, true);
}

const uploadMockups = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_MOCKUP_SIZE_BYTES,
    files: MAX_MOCKUP_FILES
  }
});

function toPublicMockupUrl(req, filename) {
  const base = `${req.protocol}://${req.get('host')}`;
  return `${base}/uploads/mockups/${encodeURIComponent(filename)}`;
}

function resolveMockupPathById(id) {
  const safeId = path.basename(String(id || ''));
  if (!safeId || safeId !== String(id || '')) {
    return null;
  }
  return path.join(MOCKUP_DIR, safeId);
}

module.exports = {
  UPLOAD_ROOT,
  MOCKUP_DIR,
  MAX_MOCKUP_FILES,
  MAX_MOCKUP_SIZE_BYTES,
  uploadMockups,
  toPublicMockupUrl,
  resolveMockupPathById,
  ensureMockupDir
};
