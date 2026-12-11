const db = require('../config/database');
const AppError = require('../utils/AppError');
const {
  MAX_MOCKUP_FILES,
  buildMockupFilename,
  sanitizeStoredName,
  toPublicMockupUrl
} = require('../utils/mockupUpload');

function mapRow(row, req) {
  return {
    id: row.stored_name,
    url: toPublicMockupUrl(req, row.stored_name),
    filename: row.original_filename,
    size: Number(row.size_bytes || 0),
    mime_type: row.mime_type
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

  const created = [];
  for (const file of files) {
    const storedName = buildMockupFilename(file.originalname, file.mimetype);
    const originalFilename = String(file.originalname || storedName).slice(0, 255);
    const mimeType = file.mimetype || 'application/octet-stream';
    const sizeBytes = Number(file.size || (file.buffer ? file.buffer.length : 0));

    const result = await db.query(
      `INSERT INTO uploaded_mockups (stored_name, original_filename, mime_type, size_bytes, file_data)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING stored_name, original_filename, mime_type, size_bytes`,
      [storedName, originalFilename, mimeType, sizeBytes, file.buffer]
    );

    created.push(mapRow(result.rows[0], req));
  }

  return created;
}

async function getMockupFile(storedName) {
  const safeName = sanitizeStoredName(storedName);
  if (!safeName) {
    throw AppError.badRequest('ID mockup tidak valid.');
  }

  const result = await db.query(
    `SELECT stored_name, original_filename, mime_type, size_bytes, file_data
     FROM uploaded_mockups
     WHERE stored_name = $1`,
    [safeName]
  );

  const row = result.rows[0];
  if (!row) {
    throw AppError.notFound('File mockup tidak ditemukan.');
  }

  return row;
}

async function deleteMockup(mockupId) {
  const safeName = sanitizeStoredName(mockupId);
  if (!safeName) {
    throw AppError.badRequest('ID mockup tidak valid.');
  }

  const result = await db.query(
    `DELETE FROM uploaded_mockups WHERE stored_name = $1 RETURNING stored_name`,
    [safeName]
  );

  if (result.rowCount === 0) {
    throw AppError.notFound('File mockup tidak ditemukan.');
  }

  return { id: safeName, deleted: true };
}

module.exports = {
  uploadMockups,
  getMockupFile,
  deleteMockup
};
