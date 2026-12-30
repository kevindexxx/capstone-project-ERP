const nodemailer = require('nodemailer');

const env = require('../config/environment');
const AppError = require('./AppError');

let transporter = null;

function normalizeFrom(value) {
  // Nilai env yang disalin dengan tanda kutip (mis. dari .env ke Vercel) harus dibersihkan.
  return String(value || '').trim().replace(/^["']+|["']+$/g, '').trim();
}

function getTransporter() {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT || 587),
    secure: Number(env.SMTP_PORT) === 465,
    auth: env.SMTP_USER
      ? {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS
        }
      : undefined
  });
  return transporter;
}

async function sendWithSmtp({ to, subject, text, html }) {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    throw AppError.serviceUnavailable(
      'Layanan email (SMTP) belum dikonfigurasi. Hubungi superadmin untuk reset password.',
      'MAIL_NOT_CONFIGURED'
    );
  }

  const tx = getTransporter();
  await tx.sendMail({
    from: normalizeFrom(env.MAIL_FROM),
    to,
    subject,
    text,
    html
  });
}

async function sendWithResend({ to, subject, text, html }) {
  if (!env.RESEND_API_KEY) {
    throw AppError.serviceUnavailable(
      'Layanan email (Resend) belum dikonfigurasi. Hubungi superadmin untuk reset password.',
      'MAIL_NOT_CONFIGURED'
    );
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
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
  const provider = (env.MAIL_PROVIDER || 'smtp').toLowerCase();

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
