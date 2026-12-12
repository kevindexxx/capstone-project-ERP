const express = require('express');

const controller = require('../controllers/masterProducts.controller');
const { authorizeRoles } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const {
  createMasterProductSchema,
  updateMasterProductSchema,
  listMasterProductsQuerySchema
} = require('../validators/masterProducts.validator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get(
  '/',
  validate(listMasterProductsQuerySchema, 'query'),
  asyncHandler(controller.list)
);
router.post('/', validate(createMasterProductSchema), asyncHandler(controller.create));
router.put(
  '/:id',
  authorizeRoles('superadmin'),
  validate(updateMasterProductSchema),
  asyncHandler(controller.update)
);
router.delete('/:id', authorizeRoles('superadmin'), asyncHandler(controller.remove));

module.exports = router;
