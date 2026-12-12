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
      email: payload.email,
      role: payload.role || 'admin'
    };
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(AppError.unauthorized('Token akses sudah kedaluwarsa. Silakan login kembali.'));
    }
    return next(AppError.unauthorized('Token akses tidak valid.'));
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    const role = (req.user && req.user.role) || 'admin';
    if (!allowedRoles.includes(role)) {
      return next(AppError.forbidden('Anda tidak memiliki izin untuk mengakses fitur ini.'));
    }
    return next();
  };
}

module.exports = {
  authenticate,
  authorizeRoles
};
