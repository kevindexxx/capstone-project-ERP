const nodemailer = require('nodemailer');

const env = require('../config/environment');
const AppError = require('./AppError');

let transporter = null;

function normalizeFrom(value) {
  // Nilai env yang disalin dengan tanda kutip (mis. dari .env ke Vercel) harus dibersihkan.
  return String(value ?? '').trim().replace(/^["']+|["']+$/g, '').trim();
}

function getTransporter() {
  if (transporter) return transporter;

  const port = Number(normalizeFrom(env.SMTP_PORT) || 587);
  transporter = nodemailer.createTransport({
    host: normalizeFrom(env.SMTP_HOST),
    port,
    secure: port === 465,
    auth: {
      user: normalizeFrom(env.SMTP_USER),
      pass: normalizeFrom(env.SMTP_PASS)
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });
  return transporter;
}

async function sendWithSmtp({ to, subject, text, html }) {
  const host = normalizeFrom(env.SMTP_HOST);
  const user = normalizeFrom(env.SMTP_USER);
  const pass = normalizeFrom(env.SMTP_PASS);

  if (!host || !user || !pass) {
    throw AppError.serviceUnavailable(
      'Layanan email (SMTP) belum dikonfigurasi. Hubungi superadmin untuk reset password.',
      'MAIL_NOT_CONFIGURED'
    );
  }

  if (!host.includes('.')) {
    throw AppError.serviceUnavailable(
      'Konfigurasi SMTP_HOST tidak valid (gunakan hostname lengkap, mis. smtp.gmail.com).',
      'MAIL_NOT_CONFIGURED'
    );
  }

  try {
    const tx = getTransporter();
    await tx.sendMail({
      from: normalizeFrom(env.MAIL_FROM),
      to,
      subject,
      text,
      html
    });
  } catch (error) {
    console.error('[mailer] SMTP gagal:', error.code || error.name, error.message);
    const err = AppError.serviceUnavailable(
      'Gagal mengirim email reset password. Periksa konfigurasi SMTP server.',
      'MAIL_SEND_FAILED'
    );
    err.meta = {
      provider: 'smtp',
      code: error.code || error.name,
      hostname: error.hostname,
      syscall: error.syscall,
      response: error.response ? String(error.response).slice(0, 200) : undefined,
      detail: String(error.message || '').slice(0, 200)
    };
    throw err;
  }
}

async function sendWithResend({ to, subject, text, html }) {
  const apiKey = normalizeFrom(env.RESEND_API_KEY);
  if (!apiKey) {
    throw AppError.serviceUnavailable(
      'Layanan email (Resend) belum dikonfigurasi. Hubungi superadmin untuk reset password.',
      'MAIL_NOT_CONFIGURED'
    );
  }

  let response;
  try {
    response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: normalizeFrom(env.MAIL_FROM),
        to: Array.isArray(to) ? to : [to],
        subject,
        text,
        html
      })
    });
  } catch (error) {
    console.error('[mailer] Resend network gagal:', error.message);
    const err = AppError.serviceUnavailable(
      'Gagal mengirim email reset password. Coba lagi beberapa saat.',
      'MAIL_SEND_FAILED'
    );
    err.meta = { provider: 'resend', code: error.code || error.name };
    throw err;
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    console.error('[mailer] Resend gagal:', response.status, detail.slice(0, 300));
    const unverifiedDomain = response.status === 403 && /domain is not verified/i.test(detail);
    const err = AppError.serviceUnavailable(
      unverifiedDomain
        ? 'Domain pengirim email belum terverifikasi. Hubungi superadmin untuk reset password.'
        : 'Gagal mengirim email reset password. Coba lagi beberapa saat.',
      unverifiedDomain ? 'MAIL_NOT_CONFIGURED' : 'MAIL_SEND_FAILED'
    );
    err.meta = { provider: 'resend', status: response.status, detail: detail.slice(0, 200) };
    throw err;
  }
}

async function sendMail({ to, subject, text, html }) {
  const provider = normalizeFrom(env.MAIL_PROVIDER || 'smtp').toLowerCase();

  if (provider === 'none') {
    throw AppError.serviceUnavailable(
      'Layanan email belum diaktifkan. Gunakan reset password oleh superadmin.',
      'MAIL_NOT_CONFIGURED'
    );
  }

  if (provider === 'resend') {
    return sendWithResend({ to, subject, text, html });
  }

  return sendWithSmtp({ to, subject, text, html });
}

module.exports = {
  sendMail,
  normalizeFrom
};
