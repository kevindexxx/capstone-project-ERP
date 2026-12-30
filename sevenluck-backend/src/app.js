const express = require('express');
const cors = require('cors');

const env = require('./config/environment');
const routes = require('./routes');
const uploadsController = require('./controllers/uploads.controller');
const asyncHandler = require('./utils/asyncHandler');
const { notFoundHandler } = require('./middlewares/notFound.middleware');
const { errorHandler } = require('./middlewares/error.middleware');

const app = express();

// Vercel menghilangkan header CORS pada respons 304 (If-None-Match), sehingga
// request analytics/dashboard dari browser gagal. Matikan ETag agar API selalu
// mengembalikan 200 lengkap dengan header CORS.
app.set('etag', false);

const allowedOrigins = env.FRONTEND_URL.split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Content-Disposition']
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
