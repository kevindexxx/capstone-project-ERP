const express = require('express');

const controller = require('../controllers/orders.controller');
const paymentsController = require('../controllers/payments.controller');
const invoicesController = require('../controllers/invoices.controller');
const validate = require('../middlewares/validate.middleware');
const {
  createOrderSchema,
  updateOrderSchema,
  updateStatusSchema,
  listOrdersQuerySchema
} = require('../validators/orders.validator');
const { createPaymentSchema } = require('../validators/payments.validator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', validate(listOrdersQuerySchema, 'query'), asyncHandler(controller.list));
router.post('/', validate(createOrderSchema), asyncHandler(controller.create));

router.get('/:id/history', asyncHandler(controller.history));
router.get('/:id/payments', asyncHandler(paymentsController.listByOrder));
router.get('/:id/payment-summary', asyncHandler(paymentsController.summaryByOrder));
router.post('/:id/payments', validate(createPaymentSchema), asyncHandler(paymentsController.create));
router.get('/:id/invoice', asyncHandler(invoicesController.getInvoice));
router.get('/:id', asyncHandler(controller.get));
router.put('/:id', validate(updateOrderSchema), asyncHandler(controller.update));
router.patch('/:id/status', validate(updateStatusSchema), asyncHandler(controller.updateStatus));
router.delete('/:id', asyncHandler(controller.remove));

module.exports = router;
