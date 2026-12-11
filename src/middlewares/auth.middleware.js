const jwt = require('jsonwebtoken');

const env = require('../config/environment');
const AppError = require('../utils/AppError');

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(AppError.unauthorized('Token akses diperlukan.'));
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    req.user = {
      id: payload.sub,
      name: payload.name,
      email: payload.email
    };
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(AppError.unauthorized('Token akses sudah kedaluwarsa. Silakan login kembali.'));
    }
    return next(AppError.unauthorized('Token akses tidak valid.'));
  }
}

module.exports = {
  authenticate
};
