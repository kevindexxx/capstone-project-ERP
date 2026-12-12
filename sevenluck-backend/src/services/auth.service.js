const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const env = require('../config/environment');
const db = require('../config/database');
const AppError = require('../utils/AppError');

function sanitizeUser(user) {
  return {
    id: Number(user.id),
    name: user.name,
    email: user.email,
    role: user.role || 'admin',
    is_active: user.is_active !== false
  };
}

function signToken(user) {
  return jwt.sign(
    { name: user.name, email: user.email, role: user.role || 'admin' },
    env.JWT_SECRET,
    {
      subject: String(user.id),
      expiresIn: env.JWT_EXPIRES_IN
    }
  );
}

async function login(email, password) {
  const result = await db.query(
    'SELECT id, name, email, password_hash, role, is_active FROM users WHERE LOWER(email) = LOWER($1)',
    [email]
  );

  const user = result.rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw AppError.unauthorized('Email atau password tidak valid.');
  }

  if (user.is_active === false) {
    throw AppError.forbidden('Akun Anda dinonaktifkan. Hubungi superadmin.');
  }

  const safeUser = sanitizeUser(user);
  return {
    user: safeUser,
    token: signToken(safeUser),
    expires_in: env.JWT_EXPIRES_IN
  };
}

async function getMe(userId) {
  const result = await db.query(
    'SELECT id, name, email, role, is_active, created_at FROM users WHERE id = $1',
    [userId]
  );

  const user = result.rows[0];
  if (!user) throw AppError.notFound('Akun pengguna tidak ditemukan.');

  return {
    ...user,
    id: Number(user.id),
    role: user.role || 'admin',
    is_active: user.is_active !== false
  };
}

module.exports = {
  login,
  getMe,
  sanitizeUser
};
