const financeRepository = require('../repositories/finance.repository');
const AppError = require('../utils/AppError');

function toDateString(value) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const str = String(value);
  return str.length >= 10 ? str.slice(0, 10) : str;
}

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function mapExpense(row) {
  if (!row) return null;
  return {
    ...row,
    id: Number(row.id),
    user_id: Number(row.user_id),
    expense_date: toDateString(row.expense_date),
    amount: Number(row.amount),
    notes: row.notes ?? null,
    created_by_name: row.created_by_name || undefined
  };
}

function mapOpeningBalance(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    opening_balance: Number(row.opening_balance),
    effective_date: toDateString(row.effective_date),
    notes: row.notes ?? null,
    updated_by: row.updated_by ? Number(row.updated_by) : null,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

async function getOpeningBalance() {
  const active = await financeRepository.getActiveOpeningBalance();
  if (!active) {
    return {
      is_configured: false,
      opening_balance: 0,
      effective_date: null,
      notes: null,
      updated_by: null,
      updated_at: null
    };
  }

  const mapped = mapOpeningBalance(active);
  return {
    is_configured: true,
    ...mapped
  };
}

async function setOpeningBalance(payload, actor) {
  const created = await financeRepository.createOpeningBalance({
    opening_balance: payload.opening_balance,
    effective_date: payload.effective_date,
    notes: payload.notes || null,
    updated_by: actor?.id || null
  });

  return {
    is_configured: true,
    ...mapOpeningBalance(created)
  };
}

async function getSummary(filters = {}) {
  const active = await financeRepository.getActiveOpeningBalance();
  const opening = active ? mapOpeningBalance(active) : null;

  const openingBalance = opening ? opening.opening_balance : 0;
  const effectiveDate = opening ? opening.effective_date : null;

  const [periodIncome, grossOrderValue, periodExpenses, cumulativeIncome, cumulativeExpenses] = await Promise.all([
    financeRepository.getPeriodIncome(filters),
    financeRepository.getGrossOrderValue(filters),
    financeRepository.getPeriodExpenses(filters),
    effectiveDate ? financeRepository.getCumulativeIncomeSince(effectiveDate) : Promise.resolve(0),
    effectiveDate ? financeRepository.getCumulativeExpensesSince(effectiveDate) : Promise.resolve(0)
  ]);

  const salesIncome = round2(periodIncome.sales_income);
  const totalExpenses = round2(periodExpenses.total_expenses);
  const netProfit = round2(salesIncome - totalExpenses);
  const netMarginPercent = salesIncome > 0 ? round2((netProfit / salesIncome) * 100) : 0;

  const currentBalance = round2(openingBalance + cumulativeIncome - cumulativeExpenses);

  return {
    balance: {
      is_configured: Boolean(opening),
      opening_balance: openingBalance,
      effective_date: effectiveDate,
      cumulative_income_since_effective: round2(cumulativeIncome),
      cumulative_expense_since_effective: round2(cumulativeExpenses),
      current_balance: currentBalance,
      updated_at: opening ? opening.updated_at : null
    },
    period_summary: {
      start_date: filters.start_date || null,
      end_date: filters.end_date || null,
      sales_income: salesIncome,
      gross_order_value: round2(grossOrderValue),
      total_expenses: totalExpenses,
      expense_count: periodExpenses.expense_count,
      net_profit: netProfit,
      net_margin_percent: netMarginPercent
    }
  };
}

async function getCashflowTrend(filters = {}) {
  const [trend, expenseByCategory] = await Promise.all([
    financeRepository.getCashflowTrend(filters),
    financeRepository.getExpenseByCategory(filters)
  ]);

  return {
    period: filters.period || 'day',
    trend,
    expense_by_category: expenseByCategory
  };
}

async function listExpenses(filters = {}) {
  const { rows, meta } = await financeRepository.listExpenses(filters);
  return {
    items: rows.map(mapExpense),
    meta
  };
}

async function createExpense(payload, actor) {
  const created = await financeRepository.createExpense({
    ...payload,
    user_id: actor.id,
    notes: payload.notes || null
  });
  return mapExpense(created);
}

async function updateExpense(id, payload) {
  const existing = await financeRepository.findExpenseById(id);
  if (!existing) throw AppError.notFound('Transaksi pengeluaran tidak ditemukan.');

  const updated = await financeRepository.updateExpense(id, payload);
  return mapExpense(updated);
}

async function deleteExpense(id) {
  const existing = await financeRepository.findExpenseById(id);
  if (!existing) throw AppError.notFound('Transaksi pengeluaran tidak ditemukan.');

  const deleted = await financeRepository.softDeleteExpense(id);
  return mapExpense(deleted);
}

module.exports = {
  getOpeningBalance,
  setOpeningBalance,
  getSummary,
  getCashflowTrend,
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense
};
