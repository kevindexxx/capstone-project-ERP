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

// Skema seragam 20 kolom untuk export CSV/XLSX, kompatibel dengan
// header orders_clean.csv milik tim Data Science.
const EXPORT_COLUMNS = [
  'sumber_data',
  'order_id',
  'sumber_bulan',
  'tanggal',
  'deadline',
  'lead_time_hari',
  'pelanggan',
  'jenis_layanan',
  'jumlah',
  'nominal',
  'harga_per_pcs',
  'status_order',
  'metode_bayar',
  'status_bayar',
  'nominal_dp',
  'sisa_bayar',
  'keterangan',
  'penerima',
  'validation_flag',
  'flag_data'
];

const NUMERIC_EXPORT_COLUMNS = [
  'lead_time_hari',
  'jumlah',
  'nominal',
  'harga_per_pcs',
  'nominal_dp',
  'sisa_bayar'
];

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

function normalizeExportRow(row) {
  const normalized = { ...row };

  for (const column of NUMERIC_EXPORT_COLUMNS) {
    const value = row[column];
    normalized[column] = value === null || value === undefined ? null : Number(value);
  }

  return normalized;
}

async function getOperationalExportRows(filters = {}) {
  const { params, sql } = dateFilters(filters, 'o.order_date');

  const result = await db.query(
    `SELECT
      'Operasional ERP' AS sumber_data,
      o.order_code AS order_id,
      TO_CHAR(o.order_date, 'YYYY-MM') AS sumber_bulan,
      TO_CHAR(o.order_date, 'YYYY-MM-DD') AS tanggal,
      TO_CHAR(o.deadline_date, 'YYYY-MM-DD') AS deadline,
      (o.deadline_date - o.order_date)::int AS lead_time_hari,
      o.customer_name AS pelanggan,
      items.product_summary AS jenis_layanan,
      COALESCE(items.total_quantity, 0)::int AS jumlah,
      o.total_amount AS nominal,
      CASE
        WHEN COALESCE(items.total_quantity, 0) > 0
          THEN ROUND(o.total_amount / items.total_quantity, 2)
        ELSE NULL
      END AS harga_per_pcs,
      o.work_status AS status_order,
      pay.payment_method AS metode_bayar,
      CASE
        WHEN COALESCE(pay.paid_amount, 0) = 0 THEN 'Belum Bayar'
        WHEN pay.paid_amount < o.total_amount THEN 'DP'
        ELSE 'Lunas'
      END AS status_bayar,
      COALESCE(pay.dp_amount, 0) AS nominal_dp,
      GREATEST(o.total_amount - COALESCE(pay.paid_amount, 0), 0) AS sisa_bayar,
      o.notes AS keterangan,
      NULL::text AS penerima,
      'verified' AS validation_flag,
      NULL::text AS flag_data
     FROM orders o
     LEFT JOIN LATERAL (
       SELECT
         COALESCE(SUM(i.quantity), 0)::int AS total_quantity,
         STRING_AGG(DISTINCT i.product_type, ', ' ORDER BY i.product_type) AS product_summary
       FROM order_items i
       WHERE i.order_id = o.id
     ) items ON TRUE
     LEFT JOIN LATERAL (
       SELECT
         COALESCE(SUM(p.amount), 0) AS paid_amount,
         COALESCE(SUM(p.amount) FILTER (WHERE p.payment_type = 'DP'), 0) AS dp_amount,
         STRING_AGG(DISTINCT p.payment_method, ', ' ORDER BY p.payment_method) AS payment_method
       FROM payments p
       WHERE p.order_id = o.id AND p.payment_status = 'Confirmed'
     ) pay ON TRUE
     WHERE o.deleted_at IS NULL ${sql}
     ORDER BY o.order_date ASC, o.id ASC`,
    params
  );

  return result.rows.map(normalizeExportRow);
}

async function getHistoricalExportRows(filters = {}) {
  const { params, sql } = dateFilters(filters, 'h.transaction_date');

  const result = await db.query(
    `SELECT
      'Historis DS' AS sumber_data,
      h.source_reference AS order_id,
      COALESCE(h.source_month, TO_CHAR(h.transaction_date, 'YYYY-MM')) AS sumber_bulan,
      TO_CHAR(h.transaction_date, 'YYYY-MM-DD') AS tanggal,
      TO_CHAR(h.deadline_date, 'YYYY-MM-DD') AS deadline,
      h.lead_time_days AS lead_time_hari,
      h.customer_name AS pelanggan,
      h.product_category AS jenis_layanan,
      h.quantity AS jumlah,
      h.total_amount AS nominal,
      h.unit_price_avg AS harga_per_pcs,
      h.order_status AS status_order,
      h.payment_method AS metode_bayar,
      h.payment_status AS status_bayar,
      h.dp_amount AS nominal_dp,
      h.remaining_amount AS sisa_bayar,
      h.notes AS keterangan,
      h.recipient AS penerima,
      h.validation_flag AS validation_flag,
      COALESCE(h.raw_flag_data, h.anomaly_note) AS flag_data
     FROM historical_sales h
     WHERE 1 = 1 ${sql}
     ORDER BY h.transaction_date ASC NULLS LAST, h.id ASC`,
    params
  );

  return result.rows.map(normalizeExportRow);
}

async function getExportRows(filters = {}) {
  const source = filters.source || 'combined';
  const includeOperational = source === 'operational' || source === 'combined';
  const includeHistorical = source === 'historical' || source === 'combined';

  const [operational, historical] = await Promise.all([
    includeOperational ? getOperationalExportRows(filters) : Promise.resolve([]),
    includeHistorical ? getHistoricalExportRows(filters) : Promise.resolve([])
  ]);

  const rows = [...operational, ...historical];

  // Urutkan gabungan berdasarkan tanggal agar laporan mudah dibaca.
  rows.sort((a, b) => {
    const left = a.tanggal || '9999-12-31';
    const right = b.tanggal || '9999-12-31';
    if (left !== right) return left < right ? -1 : 1;
    return String(a.order_id || '').localeCompare(String(b.order_id || ''));
  });

  return rows;
}

module.exports = {
  EXPORT_COLUMNS,
  getOperationalSummary,
  getHistoricalSummary,
  getSalesTrend,
  getOrderStatusBreakdown,
  getDataQuality,
  getExportRows
};
