const os = require('node:os');

const db = require('../config/database');
const { success } = require('../utils/response');
const AppError = require('../utils/AppError');

async function health(req, res) {
  return success(res, {
    message: 'Server backend Sevenluck ERP aktif.',
    data: {
      status: 'up',
      uptime_seconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      node_version: process.version,
      platform: os.platform()
    }
  });
}

async function databaseHealth(req, res) {
  try {
    const ok = await db.healthCheck();
    return success(res, {
      message: 'Koneksi database aktif.',
      data: { status: ok ? 'up' : 'down' }
    });
  } catch (error) {
    throw AppError.serviceUnavailable('Koneksi database tidak tersedia.', 'DATABASE_UNAVAILABLE');
  }
}

module.exports = {
  health,
  databaseHealth
};
