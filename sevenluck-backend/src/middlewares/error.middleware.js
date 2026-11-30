const env = require('../config/environment');
const AppError = require('../utils/AppError');
const { error: errorResponse } = require('../utils/response');

function normalizePostgresError(error) {
  if (error.code === '23505') {
    return new AppError(409, 'CONFLICT', 'Data dengan nilai yang sama sudah ada.', null);
  }

  if (error.code === '23503') {
    return new AppError(422, 'RELATED_DATA_NOT_FOUND', 'Data terkait tidak ditemukan.', null);
  }

  if (error.code === '23514' || error.code === '23502') {
    return new AppError(422, 'DATABASE_CONSTRAINT', 'Data melanggar aturan integritas database.', null);
  }

  if (error.code === '22P02' || error.code === '22003') {
    return new AppError(400, 'INVALID_INPUT', 'Format angka atau tanggal tidak valid.', null);
  }

  return null;
}

function errorHandler(error, req, res, next) {
  const normalized = error instanceof AppError ? error : normalizePostgresError(error);

  if (normalized) {
    return errorResponse(res, {
      statusCode: normalized.statusCode,
      code: normalized.code,
      message: normalized.message,
      errors: normalized.errors,
      meta: normalized.meta
    });
  }

  if (env.NODE_ENV !== 'test') {
    console.error('[error]', error);
  }

  return errorResponse(res, {
    statusCode: 500,
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Terjadi kesalahan internal. Silakan coba beberapa saat lagi.'
  });
}

module.exports = {
  errorHandler
};
