const express = require('express');

const controller = require('../controllers/ai.controller');
const validate = require('../middlewares/validate.middleware');
const { extractOrderSchema, listAiLogsQuerySchema } = require('../validators/ai.validator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.post('/extract-order', validate(extractOrderSchema), asyncHandler(controller.extractOrder));
router.get('/logs', validate(listAiLogsQuerySchema, 'query'), asyncHandler(controller.listLogs));
router.get('/logs/:id', asyncHandler(controller.getLog));

module.exports = router;
