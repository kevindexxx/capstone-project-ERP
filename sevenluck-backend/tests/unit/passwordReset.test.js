const test = require('node:test');
const assert = require('node:assert/strict');

const { forgotPasswordSchema, resetPasswordSchema } = require('../../src/validators/auth.validator');
const { resetUserPasswordSchema } = require('../../src/validators/users.validator');

test('forgotPasswordSchema menerima email valid dan menormalisasi lowercase', () => {
  const { error, value } = forgotPasswordSchema.validate({ email: 'ADMIN@Sevenluck.com' });
  assert.equal(error, undefined);
  assert.equal(value.email, 'admin@sevenluck.com');
});

test('forgotPasswordSchema menolak email kosong/tidak valid', () => {
  const missing = forgotPasswordSchema.validate({});
  assert.ok(missing.error);

  const invalid = forgotPasswordSchema.validate({ email: 'bukan-email' });
  assert.ok(invalid.error);
});

test('resetPasswordSchema menerima token dan password baru valid', () => {
  const { error, value } = resetPasswordSchema.validate({
    token: 'a'.repeat(64),
    new_password: 'rahasia123'
  });
  assert.equal(error, undefined);
  assert.equal(value.new_password, 'rahasia123');
});

test('resetPasswordSchema menolak token kosong dan password terlalu pendek', () => {
  const missingToken = resetPasswordSchema.validate({ new_password: 'rahasia123' });
  assert.ok(missingToken.error);

  const shortPassword = resetPasswordSchema.validate({
    token: 'a'.repeat(64),
    new_password: '123'
  });
  assert.ok(shortPassword.error);
  assert.match(
    shortPassword.error.details.map((d) => d.message).join(' '),
    /minimal 6 karakter/i
  );
});

test('resetUserPasswordSchema (superadmin reset) mewajibkan password baru min 6 karakter', () => {
  const ok = resetUserPasswordSchema.validate({ new_password: 'admin123' });
  assert.equal(ok.error, undefined);

  const bad = resetUserPasswordSchema.validate({ new_password: '123' });
  assert.ok(bad.error);
});

test('normalizeFrom membersihkan tanda kutip pada MAIL_FROM', () => {
  const { normalizeFrom } = require('../../src/utils/mailer');
  assert.equal(
    normalizeFrom('"Sevenluck ERP <no-reply@sevenluck.com>"'),
    'Sevenluck ERP <no-reply@sevenluck.com>'
  );
  assert.equal(
    normalizeFrom("'Sevenluck ERP <onboarding@resend.dev>'"),
    'Sevenluck ERP <onboarding@resend.dev>'
  );
});

test('sendMail (SMTP) membungkus kegagalan autentikasi menjadi 503 dengan meta diagnostik', async () => {
  const nodemailer = require('nodemailer');
  const { sendMail } = require('../../src/utils/mailer');

  const originalCreateTransport = nodemailer.createTransport;
  nodemailer.createTransport = () => ({
    sendMail: async () => {
      const error = new Error('Invalid login');
      error.code = 'EAUTH';
      error.response = '535-2.7.0 Authentication credentials invalid';
      throw error;
    }
  });

  try {
    await assert.rejects(
      () => sendMail({ to: 'user@sevenluck.com', subject: 'Reset', text: 'x', html: 'x' }),
      (error) => {
        assert.equal(error.statusCode, 503);
        assert.equal(error.code, 'MAIL_SEND_FAILED');
        assert.equal(error.meta.provider, 'smtp');
        assert.equal(error.meta.code, 'EAUTH');
        return true;
      }
    );
  } finally {
    nodemailer.createTransport = originalCreateTransport;
  }
});

test('forgotPassword menyimpan hash token (bukan token mentah) dan mengirim tautan reset', async () => {
  const db = require('../../src/config/database');
  const mailer = require('../../src/utils/mailer');
  const { forgotPassword } = require('../../src/services/auth.service');

  const originalQuery = db.query;
  const originalGetClient = db.getClient;
  const originalSendMail = mailer.sendMail;
  const clientQueries = [];
  let sentMail = null;

  db.query = async () => ({
    rows: [{ id: 7, name: 'Super Administrator', email: 'super@sevenluck.com', is_active: true }]
  });
  db.getClient = async () => ({
    query: async (sql, params) => {
      clientQueries.push({ sql, params });
      return { rows: [] };
    },
    release: () => {}
  });
  mailer.sendMail = async (message) => {
    sentMail = message;
  };

  try {
    const result = await forgotPassword('SUPER@sevenluck.com');
    assert.match(result.message, /Jika email terdaftar/i);

    const insert = clientQueries.find((q) => q.sql.includes('INSERT INTO password_reset_tokens'));
    assert.ok(insert, 'token harus disimpan ke password_reset_tokens');

    const match = sentMail.html.match(/token=([a-f0-9]{64})/);
    assert.ok(match, 'email harus berisi tautan reset dengan token 64 hex');
    const rawToken = match[1];
    assert.notEqual(insert.params[1], rawToken, 'token di DB harus berupa hash SHA-256');
    assert.equal(
      insert.params[1],
      require('node:crypto').createHash('sha256').update(rawToken).digest('hex')
    );
  } finally {
    db.query = originalQuery;
    db.getClient = originalGetClient;
    mailer.sendMail = originalSendMail;
  }
});

test('resetPassword menolak token terpakai dan menerima token aktif', async () => {
  const db = require('../../src/config/database');
  const { resetPassword } = require('../../src/services/auth.service');

  const originalGetClient = db.getClient;
  let row = {
    id: 3,
    user_id: 7,
    expires_at: new Date(Date.now() + 60 * 1000),
    used_at: null,
    is_active: true
  };
  const clientQueries = [];

  db.getClient = async () => ({
    query: async (sql, params) => {
      clientQueries.push({ sql, params });
      if (sql.includes('FROM password_reset_tokens')) return { rows: [row] };
      return { rows: [] };
    },
    release: () => {}
  });

  try {
    row = { ...row, used_at: new Date() };
    await assert.rejects(() => resetPassword('a'.repeat(64), 'passwordbaru123'), /sudah pernah digunakan/i);

    row = { ...row, used_at: null };
    const result = await resetPassword('a'.repeat(64), 'passwordbaru123');
    assert.deepEqual(result, { reset: true });
    assert.ok(clientQueries.some((q) => q.sql.includes('UPDATE users SET password_hash')));
  } finally {
    db.getClient = originalGetClient;
  }
});
