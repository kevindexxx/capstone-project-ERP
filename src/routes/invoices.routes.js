const express = require('express');

const controller = require('../controllers/invoices.controller');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

/**
 * Endpoint utama sesuai PRD: GET /api/v1/orders/:id/invoice.
 * Router ini menyediakan alias GET /api/v1/invoices/:id untuk kemudahan frontend.
 */
router.get('/:id', asyncHandler(controller.getInvoice));

module.exports = router;
