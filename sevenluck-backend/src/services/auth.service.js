const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const env = require('../config/environment');
const db = require('../config/database');
const AppError = require('../utils/AppError');
const mailer = require('../utils/mailer');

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

function hashResetToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function buildResetUrl(token) {
  const base = (env.APP_FRONTEND_BASE_URL || 'http://localhost:5173').replace(/\/+$/, '');
  return `${base}/reset-password?token=${encodeURIComponent(token)}`;
}

async function forgotPassword(email) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const genericMessage = 'Jika email terdaftar, tautan reset password telah dikirim.';

  const userResult = await db.query(
    'SELECT id, name, email, is_active FROM users WHERE LOWER(email) = LOWER($1)',
    [normalizedEmail]
  );
  const user = userResult.rows[0];

  // Anti-enumerasi: selalu balas sukses generik.
  if (!user || user.is_active === false) {
    return { message: genericMessage };
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashResetToken(rawToken);
  const expiresMinutes = Number(env.PASSWORD_RESET_EXPIRES_MINUTES || 30);
  const expiresAt = new Date(Date.now() + expiresMinutes * 60 * 1000);

  const client = await db.getClient();
  try {
    await client.query('BEGIN');
    // Invalidasi token lama yang belum dipakai agar hanya token terbaru yang berlaku.
    await client.query(
      `UPDATE password_reset_tokens
       SET used_at = NOW()
       WHERE user_id = $1 AND used_at IS NULL`,
      [user.id]
    );
    await client.query(
      `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [user.id, tokenHash, expiresAt]
    );
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  const resetUrl = buildResetUrl(rawToken);
  const subject = 'Reset Password Sevenluck ERP';
  const text = [
    `Halo ${user.name || 'Pengguna'},`,
    '',
    'Kami menerima permintaan reset password untuk akun Sevenluck ERP Anda.',
    `Gunakan tautan berikut untuk membuat password baru (berlaku ${expiresMinutes} menit):`,
    resetUrl,
    '',
    'Jika Anda tidak merasa meminta reset password, abaikan email ini.',
    '',
    '— Sevenluck ERP'
  ].join('\n');

  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111">
      <h2 style="margin:0 0 12px">Reset Password Sevenluck ERP</h2>
      <p>Halo ${user.name || 'Pengguna'},</p>
      <p>Kami menerima permintaan reset password untuk akun Sevenluck ERP Anda.</p>
      <p>
        <a href="${resetUrl}" style="display:inline-block;padding:10px 16px;background:#171717;color:#fff;text-decoration:none;border-radius:6px">
          Reset Password
        </a>
      </p>
      <p>Atau salin tautan ini ke browser:<br><a href="${resetUrl}">${resetUrl}</a></p>
      <p>Tautan ini berlaku <strong>${expiresMinutes} menit</strong> dan hanya bisa dipakai sekali.</p>
      <p style="color:#666;font-size:12px">Jika Anda tidak merasa meminta reset password, abaikan email ini.</p>
    </div>
  `;

  await mailer.sendMail({ to: user.email, subject, text, html });

  return { message: genericMessage };
}

async function resetPassword(token, newPassword) {
  const tokenHash = hashResetToken(String(token || '').trim());

  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    const tokenResult = await client.query(
      `SELECT prt.id, prt.user_id, prt.expires_at, prt.used_at, u.is_active
       FROM password_reset_tokens prt
       JOIN users u ON u.id = prt.user_id
       WHERE prt.token_hash = $1
       LIMIT 1
       FOR UPDATE OF prt`,
      [tokenHash]
    );

    const row = tokenResult.rows[0];
    if (!row) {
      throw new AppError(400, 'INVALID_RESET_TOKEN', 'Token reset password tidak valid atau sudah tidak berlaku.');
    }
    if (row.used_at) {
      throw new AppError(400, 'RESET_TOKEN_USED', 'Token reset password sudah pernah digunakan. Silakan ajukan reset ulang.');
    }
    if (new Date(row.expires_at).getTime() < Date.now()) {
      throw new AppError(400, 'RESET_TOKEN_EXPIRED', 'Token reset password sudah kedaluwarsa. Silakan ajukan reset ulang.');
    }
    if (row.is_active === false) {
      throw AppError.forbidden('Akun Anda dinonaktifkan. Hubungi superadmin.');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await client.query(
      `UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`,
      [passwordHash, row.user_id]
    );
    await client.query(
      `UPDATE password_reset_tokens
       SET used_at = NOW()
       WHERE id = $1`,
      [row.id]
    );
    // Invalidate any other outstanding tokens for the same user.
    await client.query(
      `UPDATE password_reset_tokens
       SET used_at = NOW()
       WHERE user_id = $1 AND used_at IS NULL`,
      [row.user_id]
    );

    await client.query('COMMIT');
    return { reset: true };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = {
  login,
  getMe,
  sanitizeUser,
  forgotPassword,
  resetPassword
};
