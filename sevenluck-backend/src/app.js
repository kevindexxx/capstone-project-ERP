const express = require('express');
const cors = require('cors');
const path = require('node:path');
const fs = require('node:fs');

const env = require('./config/environment');
const routes = require('./routes');
const { notFoundHandler } = require('./middlewares/notFound.middleware');
const { errorHandler } = require('./middlewares/error.middleware');

const app = express();
const uploadsDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const allowedOrigins = env.FRONTEND_URL.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// File statis untuk mockup desain (diakses publik oleh frontend).
app.use('/uploads', express.static(uploadsDir));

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
