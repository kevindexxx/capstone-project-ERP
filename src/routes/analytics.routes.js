const express = require('express');

const controller = require('../controllers/analytics.controller');
const validate = require('../middlewares/validate.middleware');
const { analyticsQuerySchema } = require('../validators/analytics.validator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/summary', validate(analyticsQuerySchema, 'query'), asyncHandler(controller.summary));
router.get('/sales-trend', validate(analyticsQuerySchema, 'query'), asyncHandler(controller.salesTrend));
router.get('/order-status', validate(analyticsQuerySchema, 'query'), asyncHandler(controller.orderStatus));
router.get('/data-quality', validate(analyticsQuerySchema, 'query'), asyncHandler(controller.dataQuality));

module.exports = router;
