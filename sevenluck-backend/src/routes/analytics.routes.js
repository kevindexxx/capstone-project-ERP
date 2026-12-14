const express = require('express');
const multer = require('multer');

const controller = require('../controllers/analytics.controller');
const validate = require('../middlewares/validate.middleware');
const { authorizeRoles } = require('../middlewares/auth.middleware');
const {
  analyticsQuerySchema,
  exportAnalyticsQuerySchema
} = require('../validators/analytics.validator');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const router = express.Router();

const uploadImport = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const name = String(file.originalname || '').toLowerCase();
    const mime = String(file.mimetype || '').toLowerCase();
    const ok =
      name.endsWith('.csv') ||
      name.endsWith('.xlsx') ||
      mime.includes('csv') ||
      mime.includes('spreadsheetml') ||
      mime.includes('excel') ||
      mime === 'application/vnd.ms-excel';
    if (!ok) {
      return cb(
        AppError.badRequest('Format file tidak didukung. Gunakan CSV atau XLSX.', [
          { field: 'file', message: `File "${file.originalname}" harus berformat .csv atau .xlsx.` }
        ])
      );
    }
    return cb(null, true);
  }
});

function handleImportUpload(req, res, next) {
  uploadImport.single('file')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
      return next(AppError.badRequest('Ukuran file terlalu besar. Maksimal 10MB.', [
        { field: 'file', message: 'Ukuran file maksimal 10MB.' }
      ]));
    }
    return next(err);
  });
}

router.get('/summary', validate(analyticsQuerySchema, 'query'), asyncHandler(controller.summary));
router.get('/sales-trend', validate(analyticsQuerySchema, 'query'), asyncHandler(controller.salesTrend));
router.get('/order-status', validate(analyticsQuerySchema, 'query'), asyncHandler(controller.orderStatus));
router.get('/data-quality', validate(analyticsQuerySchema, 'query'), asyncHandler(controller.dataQuality));

// Export data penjualan hanya untuk superadmin. Route analytics lain tetap
// dapat diakses admin agar dashboard tidak terpengaruh.
router.get(
  '/export',
  authorizeRoles('superadmin'),
  validate(exportAnalyticsQuerySchema, 'query'),
  asyncHandler(controller.exportData)
);

// Import data historis (CSV/XLSX) hanya untuk superadmin.
router.post(
  '/import',
  authorizeRoles('superadmin'),
  handleImportUpload,
  asyncHandler(controller.importData)
);

module.exports = router;
