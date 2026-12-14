const express = require('express');

const controller = require('../controllers/analytics.controller');
const validate = require('../middlewares/validate.middleware');
const { authorizeRoles } = require('../middlewares/auth.middleware');
const {
  analyticsQuerySchema,
  exportAnalyticsQuerySchema
} = require('../validators/analytics.validator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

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

module.exports = router;
