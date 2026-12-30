const express = require('express');

const controller = require('../controllers/users.controller');
const validate = require('../middlewares/validate.middleware');
const {
  createUserSchema,
  updateUserSchema,
  listUsersQuerySchema,
  resetUserPasswordSchema
} = require('../validators/users.validator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', validate(listUsersQuerySchema, 'query'), asyncHandler(controller.list));
router.post('/', validate(createUserSchema), asyncHandler(controller.create));
router.patch('/:id', validate(updateUserSchema), asyncHandler(controller.update));
router.patch('/:id/reset-password', validate(resetUserPasswordSchema), asyncHandler(controller.resetPassword));

module.exports = router;
