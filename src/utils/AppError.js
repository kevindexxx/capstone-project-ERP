class AppError extends Error {
  constructor(statusCode, code, message, errors = null, meta = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
    this.meta = meta;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message = 'Request tidak valid.', errors = null, code = 'VALIDATION_ERROR') {
    return new AppError(400, code, message, errors);
  }

  static unauthorized(message = 'Autentikasi diperlukan.') {
    return new AppError(401, 'UNAUTHORIZED', message);
  }

  static forbidden(message = 'Anda tidak memiliki akses untuk melakukan ini.') {
    return new AppError(403, 'FORBIDDEN', message);
  }

  static notFound(message = 'Data tidak ditemukan.') {
    return new AppError(404, 'NOT_FOUND', message);
  }

  static conflict(message = 'Data bertentangan dengan data yang sudah ada.', code = 'CONFLICT') {
    return new AppError(409, code, message);
  }

  static unprocessable(message = 'Aturan bisnis tidak terpenuhi.', code = 'BUSINESS_RULE_VIOLATION', errors = null) {
    return new AppError(422, code, message, errors);
  }

  static serviceUnavailable(message = 'Layanan eksternal sedang tidak tersedia.', code = 'SERVICE_UNAVAILABLE') {
    return new AppError(503, code, message);
  }
}

module.exports = AppError;
