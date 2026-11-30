const express = require('express');

const controller = require('../controllers/payments.controller');
const validate = require('../middlewares/validate.middleware');
const {
  updatePaymentStatusSchema,
  listPaymentsQuerySchema
} = require('../validators/payments.validator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', validate(listPaymentsQuerySchema, 'query'), asyncHandler(controller.list));
router.get('/:id/history', asyncHandler(controller.history));
router.get('/:id', asyncHandler(controller.get));
router.patch('/:id/status', validate(updatePaymentStatusSchema), asyncHandler(controller.updateStatus));

module.exports = router;
