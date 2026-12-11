const db = require('../config/database');

const TRUNC_MAP = {
  day: 'day',
  week: 'week',
  month: 'month'
};

const FORMAT_MAP = {
  day: 'YYYY-MM-DD',
  week: 'IYYY-"W"IW',
  month: 'YYYY-MM'
};

function dateFilters(filters, column, startIndex = 1) {
  const params = [];
  const where = [];

  if (filters.start_date) {
    params.push(filters.start_date);
    where.push(`${column} >= $${startIndex + params.length - 1}`);
  }

  if (filters.end_date) {
    params.push(filters.end_date);
    where.push(`${column} <= $${startIndex + params.length - 1}`);
  }

  return { params, sql: where.length ? `AND ${where.join(' AND ')}` : '' };
}

async function getOperationalSummary(filters = {}) {
  const { params, sql } = dateFilters(filters, 'o.order_date');

  const result = await db.query(
    `SELECT
      COUNT(*)::int AS total_orders,
      COALESCE(SUM(o.total_amount), 0) AS total_order_value,
      COALESCE(SUM(p.paid_amount), 0) AS payment_received,
      COUNT(*) FILTER (WHERE o.work_status IN ('Baru', 'Diproses'))::int AS active_orders,
      COUNT(*) FILTER (WHERE o.work_status = 'Selesai')::int AS completed_orders
     FROM orders o
     LEFT JOIN LATERAL (
       SELECT COALESCE(SUM(amount), 0) AS paid_amount
       FROM payments
       WHERE order_id = o.id AND payment_status = 'Confirmed'
     ) p ON true
     WHERE o.deleted_at IS NULL ${sql}`,
    params
  );

  return result.rows[0];
}

async function getHistoricalSummary(filters = {}) {
  const { params, sql } = dateFilters(filters, 'h.transaction_date');

  const result = await db.query(
    `SELECT
      COUNT(*) FILTER (WHERE h.validation_flag = 'verified')::int AS verified_records_count,
      COUNT(*) FILTER (WHERE h.validation_flag = 'unverified_anomaly')::int AS unverified_records_count,
      COALESCE(
        SUM(h.total_amount) FILTER (WHERE h.validation_flag = 'verified'),
        0
      ) AS verified_revenue
     FROM historical_sales h
     WHERE 1 = 1 ${sql}`,
    params
  );

  return result.rows[0];
}

async function getSalesTrend(filters = {}) {
  const period = TRUNC_MAP[filters.period] || 'month';
  const format = FORMAT_MAP[filters.period] || 'YYYY-MM';

  const operationalFilters = dateFilters(filters, 'o.order_date', 3);
  const operational = await db.query(
    `SELECT
      TO_CHAR(DATE_TRUNC($1, o.order_date), $2) AS period,
      COUNT(*)::int AS order_count,
      COALESCE(SUM(o.total_amount), 0) AS verified_revenue
     FROM orders o
     WHERE o.deleted_at IS NULL ${operationalFilters.sql}
     GROUP BY 1
     ORDER BY 1 ASC`,
    [period, format, ...operationalFilters.params]
  );

  const historicalFilters = dateFilters(filters, 'h.transaction_date', 3);
  const historical = await db.query(
    `SELECT
      TO_CHAR(DATE_TRUNC($1, h.transaction_date), $2) AS period,
      COUNT(*)::int AS order_count,
      COALESCE(SUM(h.total_amount), 0) AS verified_revenue
     FROM historical_sales h
     WHERE h.validation_flag = 'verified'
       AND h.transaction_date IS NOT NULL
       ${historicalFilters.sql}
     GROUP BY 1
     ORDER BY 1 ASC`,
    [period, format, ...historicalFilters.params]
  );

  return {
    operational_sales_trend: operational.rows,
    historical_sales_trend: historical.rows
  };
}

async function getOrderStatusBreakdown(filters = {}) {
  const { params, sql } = dateFilters(filters, 'o.order_date');

  const result = await db.query(
    `SELECT o.work_status AS status, COUNT(*)::int AS count
     FROM orders o
     WHERE o.deleted_at IS NULL ${sql}
     GROUP BY o.work_status
     ORDER BY o.work_status ASC`,
    params
  );

  const counts = { Baru: 0, Diproses: 0, Selesai: 0 };
  result.rows.forEach((row) => {
    counts[row.status] = Number(row.count);
  });

  return Object.entries(counts).map(([status, count]) => ({ status, count }));
}

async function getDataQuality(filters = {}) {
  const { params, sql } = dateFilters(filters, 'h.transaction_date');

  const summary = await db.query(
    `SELECT
      COUNT(*)::int AS total_records,
      COUNT(*) FILTER (WHERE h.validation_flag = 'verified')::int AS verified_records_count,
      COUNT(*) FILTER (WHERE h.validation_flag = 'unverified_anomaly')::int AS unverified_records_count
     FROM historical_sales h
     WHERE 1 = 1 ${sql}`,
    params
  );

  const examples = await db.query(
    `SELECT h.id, h.source_reference, h.transaction_date, h.anomaly_note
     FROM historical_sales h
     WHERE h.validation_flag = 'unverified_anomaly' ${sql}
     ORDER BY h.id ASC
     LIMIT 5`,
    params
  );

  return {
    ...summary.rows[0],
    excluded_records: examples.rows
  };
}

module.exports = {
  getOperationalSummary,
  getHistoricalSummary,
  getSalesTrend,
  getOrderStatusBreakdown,
  getDataQuality
};
