const db = require('../config/database');

const USER_COLUMNS = 'id, name, email, role, is_active, created_at';

async function findUsers(filters = {}) {
  const params = [];
  const where = [];

  if (filters.search) {
    params.push(`%${filters.search}%`);
    const index = params.length;
    where.push(`(name ILIKE $${index} OR email ILIKE $${index})`);
  }

  if (filters.role) {
    params.push(filters.role);
    where.push(`role = $${params.length}`);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const result = await db.query(
    `SELECT ${USER_COLUMNS}
     FROM users
     ${whereSql}
     ORDER BY id ASC`,
    params
  );

  return result.rows;
}

async function findUserById(id) {
  const result = await db.query(
    `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function findUserByEmail(email) {
  const result = await db.query(
    `SELECT ${USER_COLUMNS} FROM users WHERE LOWER(email) = LOWER($1)`,
    [email]
  );
  return result.rows[0] || null;
}

async function createUser(payload) {
  const result = await db.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING ${USER_COLUMNS}`,
    [payload.name, payload.email, payload.password_hash, payload.role]
  );
  return result.rows[0];
}

async function updateUser(id, payload) {
  const result = await db.query(
    `UPDATE users
     SET name = COALESCE($2, name),
         role = COALESCE($3, role),
         is_active = COALESCE($4, is_active),
         updated_at = NOW()
     WHERE id = $1
     RETURNING ${USER_COLUMNS}`,
    [
      id,
      payload.name === undefined ? null : payload.name,
      payload.role === undefined ? null : payload.role,
      payload.is_active === undefined ? null : payload.is_active
    ]
  );
  return result.rows[0] || null;
}

async function updateUserPassword(id, passwordHash) {
  const result = await db.query(
    `UPDATE users
     SET password_hash = $2, updated_at = NOW()
     WHERE id = $1
     RETURNING ${USER_COLUMNS}`,
    [id, passwordHash]
  );
  return result.rows[0] || null;
}

module.exports = {
  findUsers,
  findUserById,
  findUserByEmail,
  createUser,
  updateUser,
  updateUserPassword
};
