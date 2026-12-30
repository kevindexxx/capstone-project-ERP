const bcrypt = require('bcrypt');

const db = require('../config/database');
const usersRepository = require('../repositories/users.repository');
const AppError = require('../utils/AppError');

function mapUser(row) {
  if (!row) return null;
  return {
    ...row,
    id: Number(row.id),
    role: row.role || 'admin',
    is_active: row.is_active !== false
  };
}

async function listUsers(filters) {
  const users = await usersRepository.findUsers(filters);
  return users.map(mapUser);
}

async function createUser(payload) {
  const existing = await usersRepository.findUserByEmail(payload.email);
  if (existing) {
    throw AppError.conflict('Email sudah terdaftar.');
  }

  const passwordHash = await bcrypt.hash(payload.password, 12);
  const created = await usersRepository.createUser({
    name: payload.name,
    email: payload.email,
    password_hash: passwordHash,
    role: payload.role || 'admin'
  });

  return mapUser(created);
}

async function updateUser(id, payload, actor) {
  const existing = await usersRepository.findUserById(id);
  if (!existing) throw AppError.notFound('Pengguna tidak ditemukan.');

  const isSelf = Number(actor && actor.id) === Number(id);
  const isDeactivatingSelf = payload.is_active === false;
  const isDemotingSelf = payload.role !== undefined && payload.role !== 'superadmin';

  if (isSelf && (isDeactivatingSelf || isDemotingSelf)) {
    throw AppError.unprocessable(
      'Superadmin tidak dapat menonaktifkan atau menurunkan role akun sendiri.',
      'CANNOT_MODIFY_SELF'
    );
  }

  const updated = await usersRepository.updateUser(id, payload);
  return mapUser(updated);
}

async function resetUserPassword(id, newPassword) {
  const existing = await usersRepository.findUserById(id);
  if (!existing) throw AppError.notFound('Pengguna tidak ditemukan.');

  const passwordHash = await bcrypt.hash(newPassword, 12);
  const updated = await usersRepository.updateUserPassword(id, passwordHash);

  // Invalidasi token reset mandiri yang masih aktif agar tidak membingungkan.
  await db.query(
    `UPDATE password_reset_tokens
     SET used_at = NOW()
     WHERE user_id = $1 AND used_at IS NULL`,
    [id]
  );

  return mapUser(updated);
}

module.exports = {
  mapUser,
  listUsers,
  createUser,
  updateUser,
  resetUserPassword
};
