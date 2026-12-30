const db = require('../config/database');

const EXPENSE_COLUMNS = `
  id, user_id, expense_date, category, description, amount,
  payment_method, notes, created_at, updated_at, deleted_at
`;

function normalizeNumber(value) {
  if (value === null || value === undefined) return 0;
  return Number(value);
}

async function getActiveOpeningBalance(client = db) {
  const result = await client.query(
    `SELECT id, opening_balance, effective_date, notes, updated_by, created_at, updated_at
     FROM cash_balance_settings
     ORDER BY id DESC
     LIMIT 1`
  );
  return result.rows[0] || null;
}

async function createOpeningBalance(payload, client = db) {
  const result = await client.query(
    `INSERT INTO cash_balance_settings (opening_balance, effective_date, notes, updated_by)
     VALUES ($1, $2, $3, $4)
     RETURNING id, opening_balance, effective_date, notes, updated_by, created_at, updated_at`,
    [
      payload.opening_balance,
      payload.effective_date,
      payload.notes || null,
      payload.updated_by || null
    ]
  );
  return result.rows[0];
}

async function getPeriodIncome(filters = {}, client = db) {
  const params = [];
  const where = [
    "p.payment_status = 'Confirmed'",
    'o.deleted_at IS NULL'
  ];

  if (filters.start_date) {
    params.push(filters.start_date);
    where.push(`p.payment_date >= $${params.length}`);
  }
  if (filters.end_date) {
    params.push(filters.end_date);
    where.push(`p.payment_date <= $${params.length}`);
  }

  const result = await client.query(
    `SELECT
       COALESCE(SUM(p.amount), 0)::numeric(14,2) AS sales_income,
       COUNT(p.id)::int AS payment_count
     FROM payments p
     JOIN orders o ON o.id = p.order_id
     WHERE ${where.join(' AND ')}`,
    params
  );

  const row = result.rows[0] || {};
  return {
    sales_income: normalizeNumber(row.sales_income),
    payment_count: Number(row.payment_count || 0)
  };
}

async function getGrossOrderValue(filters = {}, client = db) {
  const params = [];
  const where = ['o.deleted_at IS NULL'];

  // Gunakan tanggal order (created_at::date) sebagai pembanding bruto periode.
  if (filters.start_date) {
    params.push(filters.start_date);
    where.push(`o.created_at::date >= $${params.length}`);
  }
  if (filters.end_date) {
    params.push(filters.end_date);
    where.push(`o.created_at::date <= $${params.length}`);
  }

  const result = await client.query(
    `SELECT COALESCE(SUM(o.total_amount), 0)::numeric(14,2) AS gross_order_value
     FROM orders o
     WHERE ${where.join(' AND ')}`,
    params
  );

  return normalizeNumber(result.rows[0]?.gross_order_value);
}

async function getPeriodExpenses(filters = {}, client = db) {
  const params = [];
  const where = ['e.deleted_at IS NULL'];

  if (filters.start_date) {
    params.push(filters.start_date);
    where.push(`e.expense_date >= $${params.length}`);
  }
  if (filters.end_date) {
    params.push(filters.end_date);
    where.push(`e.expense_date <= $${params.length}`);
  }

  const result = await client.query(
    `SELECT
       COALESCE(SUM(e.amount), 0)::numeric(14,2) AS total_expenses,
       COUNT(e.id)::int AS expense_count
     FROM expenses e
     WHERE ${where.join(' AND ')}`,
    params
  );

  const row = result.rows[0] || {};
  return {
    total_expenses: normalizeNumber(row.total_expenses),
    expense_count: Number(row.expense_count || 0)
  };
}

async function getCumulativeIncomeSince(date, client = db) {
  const result = await client.query(
    `SELECT COALESCE(SUM(p.amount), 0)::numeric(14,2) AS total
     FROM payments p
     JOIN orders o ON o.id = p.order_id
     WHERE p.payment_status = 'Confirmed'
       AND o.deleted_at IS NULL
       AND p.payment_date >= $1`,
    [date]
  );
  return normalizeNumber(result.rows[0]?.total);
}

async function getCumulativeExpensesSince(date, client = db) {
  const result = await client.query(
    `SELECT COALESCE(SUM(e.amount), 0)::numeric(14,2) AS total
     FROM expenses e
     WHERE e.deleted_at IS NULL
       AND e.expense_date >= $1`,
    [date]
  );
  return normalizeNumber(result.rows[0]?.total);
}

async function listExpenses(filters = {}, client = db) {
  const params = [];
  const where = ['e.deleted_at IS NULL'];

  if (filters.search) {
    params.push(`%${filters.search}%`);
    const idx = params.length;
    where.push(`(e.description ILIKE $${idx} OR COALESCE(e.notes, '') ILIKE $${idx})`);
  }
  if (filters.category) {
    params.push(filters.category);
    where.push(`e.category = $${params.length}`);
  }
  if (filters.payment_method) {
    params.push(filters.payment_method);
    where.push(`e.payment_method = $${params.length}`);
  }
  if (filters.start_date) {
    params.push(filters.start_date);
    where.push(`e.expense_date >= $${params.length}`);
  }
  if (filters.end_date) {
    params.push(filters.end_date);
    where.push(`e.expense_date <= $${params.length}`);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const limit = Math.min(Math.max(Number(filters.limit) || 20, 1), 100);
  const page = Math.max(Number(filters.page) || 1, 1);
  const offset = (page - 1) * limit;

  const countResult = await client.query(
    `SELECT COUNT(*)::int AS total FROM expenses e ${whereSql}`,
    params
  );
  const total = Number(countResult.rows[0]?.total || 0);

  params.push(limit);
  const limitIdx = params.length;
  params.push(offset);
  const offsetIdx = params.length;

  const result = await client.query(
    `SELECT
       e.id, e.user_id, e.expense_date, e.category, e.description, e.amount,
       e.payment_method, e.notes, e.created_at, e.updated_at,
       u.name AS created_by_name
     FROM expenses e
     JOIN users u ON u.id = e.user_id
     ${whereSql}
     ORDER BY e.expense_date DESC, e.id DESC
     LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
    params
  );

  return {
    rows: result.rows,
    meta: {
      page,
      limit,
      total,
      total_pages: Math.max(1, Math.ceil(total / limit))
    }
  };
}

async function findExpenseById(id, client = db) {
  const result = await client.query(
    `SELECT ${EXPENSE_COLUMNS} FROM expenses WHERE id = $1 AND deleted_at IS NULL`,
    [id]
  );
  return result.rows[0] || null;
}

async function createExpense(payload, client = db) {
  const result = await client.query(
    `INSERT INTO expenses (user_id, expense_date, category, description, amount, payment_method, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING ${EXPENSE_COLUMNS}`,
    [
      payload.user_id,
      payload.expense_date,
      payload.category,
      payload.description,
      payload.amount,
      payload.payment_method,
      payload.notes || null
    ]
  );
  return result.rows[0];
}

async function updateExpense(id, payload, client = db) {
  const result = await client.query(
    `UPDATE expenses
     SET expense_date = COALESCE($2, expense_date),
         category = COALESCE($3, category),
         description = COALESCE($4, description),
         amount = COALESCE($5, amount),
         payment_method = COALESCE($6, payment_method),
         notes = CASE WHEN $7::boolean THEN $8 ELSE notes END,
         updated_at = NOW()
     WHERE id = $1 AND deleted_at IS NULL
     RETURNING ${EXPENSE_COLUMNS}`,
    [
      id,
      payload.expense_date ?? null,
      payload.category ?? null,
      payload.description ?? null,
      payload.amount ?? null,
      payload.payment_method ?? null,
      Object.prototype.hasOwnProperty.call(payload, 'notes'),
      Object.prototype.hasOwnProperty.call(payload, 'notes') ? (payload.notes || null) : null
    ]
  );
  return result.rows[0] || null;
}

async function softDeleteExpense(id, client = db) {
  const result = await client.query(
    `UPDATE expenses
     SET deleted_at = NOW(), updated_at = NOW()
     WHERE id = $1 AND deleted_at IS NULL
     RETURNING ${EXPENSE_COLUMNS}`,
    [id]
  );
  return result.rows[0] || null;
}

async function getCashflowTrend(filters = {}, client = db) {
  const period = filters.period || 'day';
  const periodExpr =
    period === 'month'
      ? "to_char(date_trunc('month', d.day), 'YYYY-MM')"
      : period === 'week'
        ? "to_char(date_trunc('week', d.day), 'IYYY-\"W\"IW')"
        : "to_char(d.day, 'YYYY-MM-DD')";

  // Build series from union of payment dates and expense dates in range
  const params = [];
  const dateFiltersIncome = ["p.payment_status = 'Confirmed'", 'o.deleted_at IS NULL'];
  const dateFiltersExpense = ['e.deleted_at IS NULL'];

  if (filters.start_date) {
    params.push(filters.start_date);
    dateFiltersIncome.push(`p.payment_date >= $${params.length}`);
    dateFiltersExpense.push(`e.expense_date >= $${params.length}`);
  }
  if (filters.end_date) {
    params.push(filters.end_date);
    dateFiltersIncome.push(`p.payment_date <= $${params.length}`);
    dateFiltersExpense.push(`e.expense_date <= $${params.length}`);
  }

  // Use separate param indexes by building query with explicit values.
  // Simpler: use same filters via CTEs with shared params.
  const startIdx = filters.start_date ? 1 : null;
  const endIdx = filters.end_date ? (filters.start_date ? 2 : 1) : null;

  const incomeWhere = ["p.payment_status = 'Confirmed'", 'o.deleted_at IS NULL'];
  const expenseWhere = ['e.deleted_at IS NULL'];
  const qParams = [];
  if (filters.start_date) {
    qParams.push(filters.start_date);
    incomeWhere.push(`p.payment_date >= $${qParams.length}`);
    expenseWhere.push(`e.expense_date >= $${qParams.length}`);
  }
  if (filters.end_date) {
    qParams.push(filters.end_date);
    incomeWhere.push(`p.payment_date <= $${qParams.length}`);
    expenseWhere.push(`e.expense_date <= $${qParams.length}`);
  }

  // group key expression based on source column
  const incomeGroup = period === 'month'
    ? "to_char(date_trunc('month', p.payment_date::timestamp), 'YYYY-MM')"
    : period === 'week'
      ? "to_char(date_trunc('week', p.payment_date::timestamp), 'IYYY-\"W\"IW')"
      : "to_char(p.payment_date, 'YYYY-MM-DD')";

  const expenseGroup = period === 'month'
    ? "to_char(date_trunc('month', e.expense_date::timestamp), 'YYYY-MM')"
    : period === 'week'
      ? "to_char(date_trunc('week', e.expense_date::timestamp), 'IYYY-\"W\"IW')"
      : "to_char(e.expense_date, 'YYYY-MM-DD')";

  const result = await client.query(
    `WITH income AS (
       SELECT ${incomeGroup} AS period_key,
              COALESCE(SUM(p.amount), 0)::numeric(14,2) AS sales_income
       FROM payments p
       JOIN orders o ON o.id = p.order_id
       WHERE ${incomeWhere.join(' AND ')}
       GROUP BY 1
     ),
     expense AS (
       SELECT ${expenseGroup} AS period_key,
              COALESCE(SUM(e.amount), 0)::numeric(14,2) AS total_expenses
       FROM expenses e
       WHERE ${expenseWhere.join(' AND ')}
       GROUP BY 1
     ),
     merged AS (
       SELECT period_key FROM income
       UNION
       SELECT period_key FROM expense
     )
     SELECT
       m.period_key AS period,
       COALESCE(i.sales_income, 0)::numeric(14,2) AS sales_income,
       COALESCE(ex.total_expenses, 0)::numeric(14,2) AS total_expenses,
       (COALESCE(i.sales_income, 0) - COALESCE(ex.total_expenses, 0))::numeric(14,2) AS net_profit
     FROM merged m
     LEFT JOIN income i ON i.period_key = m.period_key
     LEFT JOIN expense ex ON ex.period_key = m.period_key
     ORDER BY m.period_key ASC`,
    qParams
  );

  return result.rows.map((row) => ({
    period: row.period,
    sales_income: normalizeNumber(row.sales_income),
    total_expenses: normalizeNumber(row.total_expenses),
    net_profit: normalizeNumber(row.net_profit)
  }));
}

async function getExpenseByCategory(filters = {}, client = db) {
  const params = [];
  const where = ['e.deleted_at IS NULL'];

  if (filters.start_date) {
    params.push(filters.start_date);
    where.push(`e.expense_date >= $${params.length}`);
  }
  if (filters.end_date) {
    params.push(filters.end_date);
    where.push(`e.expense_date <= $${params.length}`);
  }

  const result = await client.query(
    `SELECT
       e.category,
       COUNT(e.id)::int AS count,
       COALESCE(SUM(e.amount), 0)::numeric(14,2) AS total_amount
     FROM expenses e
     WHERE ${where.join(' AND ')}
     GROUP BY e.category
     ORDER BY total_amount DESC, e.category ASC`,
    params
  );

  return result.rows.map((row) => ({
    category: row.category,
    count: Number(row.count || 0),
    total_amount: normalizeNumber(row.total_amount)
  }));
}

module.exports = {
  getActiveOpeningBalance,
  createOpeningBalance,
  getPeriodIncome,
  getGrossOrderValue,
  getPeriodExpenses,
  getCumulativeIncomeSince,
  getCumulativeExpensesSince,
  listExpenses,
  findExpenseById,
  createExpense,
  updateExpense,
  softDeleteExpense,
  getCashflowTrend,
  getExpenseByCategory
};
