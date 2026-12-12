const express = require('express');
const cors = require('cors');

const env = require('./config/environment');
const routes = require('./routes');
const uploadsController = require('./controllers/uploads.controller');
const asyncHandler = require('./utils/asyncHandler');
const { notFoundHandler } = require('./middlewares/notFound.middleware');
const { errorHandler } = require('./middlewares/error.middleware');

const app = express();

const allowedOrigins = env.FRONTEND_URL.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Fallback tanpa hardcode domain: izinkan localhost (dev) dan deployment Vercel
// (production maupun preview, pola *.vercel.app) agar frontend tetap bisa akses API.
const isLocalOrVercelOrigin = (origin) => {
  try {
    const { hostname, protocol } = new URL(origin);
    if (protocol !== 'http:' && protocol !== 'https:') return false;
    if (hostname === 'localhost' || hostname === '127.0.0.1') return true;
    return hostname.endsWith('.vercel.app');
  } catch {
    return false;
  }
};

const isAllowedOrigin = (origin) => allowedOrigins.includes(origin) || isLocalOrVercelOrigin(origin);

app.use(cors({
  origin(origin, callback) {
    // Request tanpa Origin (curl, server-to-server, same-origin) tetap dilayani.
    if (!origin) return callback(null, true);
    return callback(null, isAllowedOrigin(origin));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// File mockup disajikan publik (disimpan di DB agar aman untuk Vercel/serverless).
app.get('/uploads/mockups/:id', asyncHandler(uploadsController.getMockupFile));

app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Sevenluck ERP API siap digunakan.',
    data: { base_url: '/api/v1' }
  });
});

app.use('/api/v1', routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
