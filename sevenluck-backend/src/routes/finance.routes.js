const express = require('express');

const controller = require('../controllers/finance.controller');
const validate = require('../middlewares/validate.middleware');
const {
  summaryQuerySchema,
  cashflowTrendQuerySchema,
  openingBalanceSchema,
  listExpensesQuerySchema,
  createExpenseSchema,
  updateExpenseSchema
} = require('../validators/finance.validator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/summary', validate(summaryQuerySchema, 'query'), asyncHandler(controller.getSummary));
router.get('/cashflow-trend', validate(cashflowTrendQuerySchema, 'query'), asyncHandler(controller.getCashflowTrend));
router.get('/opening-balance', asyncHandler(controller.getOpeningBalance));
router.put('/opening-balance', validate(openingBalanceSchema), asyncHandler(controller.setOpeningBalance));

router.get('/expenses', validate(listExpensesQuerySchema, 'query'), asyncHandler(controller.listExpenses));
router.post('/expenses', validate(createExpenseSchema), asyncHandler(controller.createExpense));
router.put('/expenses/:id', validate(updateExpenseSchema), asyncHandler(controller.updateExpense));
router.delete('/expenses/:id', asyncHandler(controller.deleteExpense));

module.exports = router;
