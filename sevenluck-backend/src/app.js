const express = require('express');
const cors = require('cors');

const env = require('./config/environment');
const routes = require('./routes');
const uploadsController = require('./controllers/uploads.controller');
const asyncHandler = require('./utils/asyncHandler');
const { notFoundHandler } = require('./middlewares/notFound.middleware');
const { errorHandler } = require('./middlewares/error.middleware');

const app = express();

// Origin default supaya frontend production & preview tetap bisa akses API
// walaupun FRONTEND_URL di platform hosting belum diisi/diperbarui.
const defaultAllowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'https://sevenluck-apparel-erp.vercel.app'
];

// Preview deployment Vercel punya domain acak, mis. sevenluck-apparel-erp-git-branch.vercel.app.
const allowedOriginPatterns = [
  /^https:\/\/sevenluck-apparel-erp(?:-[a-z0-9-]+)?\.vercel\.app$/i
];

const allowedOrigins = [
  ...new Set([
    ...defaultAllowedOrigins,
    ...env.FRONTEND_URL.split(',').map((origin) => origin.trim()).filter(Boolean)
  ])
];

const isAllowedOrigin = (origin) => allowedOrigins.includes(origin)
  || allowedOriginPatterns.some((pattern) => pattern.test(origin));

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
