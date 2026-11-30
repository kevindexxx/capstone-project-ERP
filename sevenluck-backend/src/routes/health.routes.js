const express = require('express');

const controller = require('../controllers/health.controller');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(controller.health));
router.get('/database', asyncHandler(controller.databaseHealth));

module.exports = router;
