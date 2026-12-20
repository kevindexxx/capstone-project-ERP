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
      COUNT(*)::int AS total_orders,
      COALESCE(SUM(h.quantity), 0)::int AS total_quantity,
      COALESCE(SUM(h.total_amount), 0) AS recorded_revenue,
      COALESCE(
        SUM(h.total_amount) FILTER (WHERE h.validation_flag = 'verified'),
        0
      ) AS verified_revenue,
      COUNT(*) FILTER (WHERE h.validation_flag = 'verified')::int AS verified_records_count,
      COUNT(*) FILTER (WHERE h.validation_flag = 'unverified_anomaly')::int AS unverified_records_count,
      COUNT(DISTINCT LOWER(TRIM(h.customer_name))) FILTER (
        WHERE h.customer_name IS NOT NULL AND TRIM(h.customer_name) <> ''
      )::int AS unique_customers
     FROM historical_sales h
     WHERE 1 = 1 ${sql}`,
    params
  );

  return result.rows[0];
}

async function getHistoricalMonthlyTrend(filters = {}) {
  const { params, sql } = dateFilters(filters, 'h.transaction_date');

  const result = await db.query(
    `SELECT
      COALESCE(
        TO_CHAR(DATE_TRUNC('month', h.transaction_date), 'YYYY-MM'),
        NULLIF(TRIM(h.source_month), '')
      ) AS period,
      COUNT(*)::int AS order_count,
      COALESCE(SUM(h.quantity), 0)::int AS total_quantity,
      COALESCE(SUM(h.total_amount), 0) AS recorded_revenue,
      COUNT(*) FILTER (WHERE h.validation_flag = 'verified')::int AS verified_order_count,
      COALESCE(
        SUM(h.total_amount) FILTER (WHERE h.validation_flag = 'verified'),
        0
      ) AS verified_revenue
     FROM historical_sales h
     WHERE 1 = 1 ${sql}
       AND COALESCE(
         TO_CHAR(DATE_TRUNC('month', h.transaction_date), 'YYYY-MM'),
         NULLIF(TRIM(h.source_month), '')
       ) IS NOT NULL
     GROUP BY 1
     ORDER BY 1 ASC`,
    params
  );

  return result.rows;
}

async function getHistoricalServiceDistribution(filters = {}) {
  const { params, sql } = dateFilters(filters, 'h.transaction_date');

  const result = await db.query(
    `SELECT
      COALESCE(NULLIF(TRIM(h.product_category), ''), 'Lainnya') AS service_type,
      COUNT(*)::int AS order_count,
      COALESCE(SUM(h.quantity), 0)::int AS total_quantity,
      COALESCE(SUM(h.total_amount), 0) AS recorded_revenue,
      COALESCE(
        SUM(h.total_amount) FILTER (WHERE h.validation_flag = 'verified'),
        0
      ) AS verified_revenue
     FROM historical_sales h
     WHERE 1 = 1 ${sql}
     GROUP BY 1
     ORDER BY order_count DESC, total_quantity DESC, service_type ASC`,
    params
  );

  return result.rows;
}

async function getHistoricalPaymentStatusDistribution(filters = {}) {
  const { params, sql } = dateFilters(filters, 'h.transaction_date');

  const result = await db.query(
    `SELECT
      COALESCE(NULLIF(TRIM(h.payment_status), ''), 'Tidak Tercatat') AS status,
      COUNT(*)::int AS count,
      COALESCE(SUM(h.total_amount), 0) AS total_amount
     FROM historical_sales h
     WHERE 1 = 1 ${sql}
     GROUP BY 1
     ORDER BY count DESC, status ASC`,
    params
  );

  return result.rows;
}

async function getOperationalPaymentStatusDistribution(filters = {}) {
  const { params, sql } = dateFilters(filters, 'o.order_date');

  const result = await db.query(
    `SELECT
      CASE
        WHEN COALESCE(pay.paid_amount, 0) = 0 THEN 'Belum Bayar'
        WHEN pay.paid_amount < o.total_amount THEN 'DP'
        ELSE 'Lunas'
      END AS status,
      COUNT(*)::int AS count,
      COALESCE(SUM(o.total_amount), 0) AS total_amount
     FROM orders o
     LEFT JOIN LATERAL (
       SELECT COALESCE(SUM(amount), 0) AS paid_amount
       FROM payments
       WHERE order_id = o.id AND payment_status = 'Confirmed'
     ) pay ON true
     WHERE o.deleted_at IS NULL ${sql}
     GROUP BY 1
     ORDER BY count DESC, status ASC`,
    params
  );

  return result.rows;
}

async function getOperationalDataQuality(filters = {}) {
  const { params, sql } = dateFilters(filters, 'o.order_date');

  const result = await db.query(
    `SELECT
      COUNT(*)::int AS total_records,
      COUNT(*)::int AS verified_records_count,
      0::int AS unverified_records_count
     FROM orders o
     WHERE o.deleted_at IS NULL ${sql}`,
    params
  );

  return {
    ...(result.rows[0] || {
      total_records: 0,
      verified_records_count: 0,
      unverified_records_count: 0
    }),
    excluded_records: [],
    raw_flag_rows: []
  };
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
    `SELECT
       h.id,
       h.source_reference,
       h.transaction_date,
       h.customer_name,
       h.total_amount,
       h.raw_flag_data,
       h.anomaly_note
     FROM historical_sales h
     WHERE h.validation_flag = 'unverified_anomaly' ${sql}
     ORDER BY h.id ASC
     LIMIT 10`,
    params
  );

  const flags = await db.query(
    `SELECT h.raw_flag_data
     FROM historical_sales h
     WHERE h.validation_flag = 'unverified_anomaly'
       AND h.raw_flag_data IS NOT NULL
       AND TRIM(h.raw_flag_data) <> '' ${sql}`,
    params
  );

  return {
    ...summary.rows[0],
    excluded_records: examples.rows,
    raw_flag_rows: flags.rows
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

const IMPORT_UPSERT_SQL = `
  INSERT INTO historical_sales (
    source_reference,
    source_month,
    transaction_date,
    deadline_date,
    lead_time_days,
    customer_name,
    product_category,
    quantity,
    total_amount,
    unit_price_avg,
    order_status,
    payment_method,
    payment_status,
    dp_amount,
    remaining_amount,
    notes,
    payment_raw,
    recipient,
    validation_flag,
    anomaly_note,
    raw_flag_data
  ) VALUES (
    $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11,
    $12, $13, $14, $15, $16, $17, $18, $19, $20, $21
  )
  ON CONFLICT (source_reference) DO UPDATE SET
    source_month = EXCLUDED.source_month,
    transaction_date = EXCLUDED.transaction_date,
    deadline_date = EXCLUDED.deadline_date,
    lead_time_days = EXCLUDED.lead_time_days,
    customer_name = EXCLUDED.customer_name,
    product_category = EXCLUDED.product_category,
    quantity = EXCLUDED.quantity,
    total_amount = EXCLUDED.total_amount,
    unit_price_avg = EXCLUDED.unit_price_avg,
    order_status = EXCLUDED.order_status,
    payment_method = EXCLUDED.payment_method,
    payment_status = EXCLUDED.payment_status,
    dp_amount = EXCLUDED.dp_amount,
    remaining_amount = EXCLUDED.remaining_amount,
    notes = EXCLUDED.notes,
    payment_raw = EXCLUDED.payment_raw,
    recipient = EXCLUDED.recipient,
    validation_flag = EXCLUDED.validation_flag,
    anomaly_note = EXCLUDED.anomaly_note,
    raw_flag_data = EXCLUDED.raw_flag_data,
    imported_at = NOW()
`;

function toImportParams(record) {
  return [
    record.source_reference,
    record.source_month,
    record.transaction_date,
    record.deadline_date,
    record.lead_time_days,
    record.customer_name,
    record.product_category,
    record.quantity,
    record.total_amount,
    record.unit_price_avg,
    record.order_status,
    record.payment_method,
    record.payment_status,
    record.dp_amount,
    record.remaining_amount,
    record.notes,
    record.payment_raw,
    record.recipient,
    record.validation_flag,
    record.anomaly_note,
    record.raw_flag_data
  ];
}

async function upsertHistoricalSales(records = []) {
  return db.transaction(async (client) => {
    // Import dataset historis adalah snapshot penuh dari DS, jadi replace total
    // agar baris lama yang tidak ada di file baru tidak tertinggal di dashboard.
    await client.query('DELETE FROM historical_sales');

    let verified = 0;
    let unverified = 0;

    for (const record of records) {
      await client.query(IMPORT_UPSERT_SQL, toImportParams(record));
      if (record.validation_flag === 'verified') verified += 1;
      else unverified += 1;
    }

    return {
      total_rows: records.length,
      verified_rows: verified,
      unverified_rows: unverified,
      replaced: true
    };
  });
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
  getHistoricalMonthlyTrend,
  getHistoricalServiceDistribution,
  getHistoricalPaymentStatusDistribution,
  getOperationalPaymentStatusDistribution,
  getOperationalDataQuality,
  getSalesTrend,
  getOrderStatusBreakdown,
  getDataQuality,
  getExportRows,
  upsertHistoricalSales
};
