const analyticsRepository = require('../repositories/analytics.repository');

const EMPTY_OPERATIONAL = {
  total_orders: 0,
  total_order_value: 0,
  payment_received: 0,
  active_orders: 0,
  completed_orders: 0
};

const EMPTY_HISTORICAL = {
  verified_records_count: 0,
  unverified_records_count: 0,
  verified_revenue: 0
};

function toNumber(value) {
  return Number(value || 0);
}

function mapOperational(row) {
  if (!row) return { ...EMPTY_OPERATIONAL };
  return {
    total_orders: Number(row.total_orders || 0),
    total_order_value: toNumber(row.total_order_value),
    payment_received: toNumber(row.payment_received),
    active_orders: Number(row.active_orders || 0),
    completed_orders: Number(row.completed_orders || 0)
  };
}

function mapHistorical(row) {
  if (!row) return { ...EMPTY_HISTORICAL };
  return {
    verified_records_count: Number(row.verified_records_count || 0),
    unverified_records_count: Number(row.unverified_records_count || 0),
    verified_revenue: toNumber(row.verified_revenue)
  };
}

function sourceFlags(source) {
  return {
    historical: source === 'historical' || source === 'combined',
    operational: source === 'operational' || source === 'combined'
  };
}

async function getSummary(filters = {}) {
  const flags = sourceFlags(filters.source);

  const [operational, historical, trend, status] = await Promise.all([
    flags.operational ? analyticsRepository.getOperationalSummary(filters) : Promise.resolve(null),
    flags.historical ? analyticsRepository.getHistoricalSummary(filters) : Promise.resolve(null),
    analyticsRepository.getSalesTrend(filters),
    flags.operational
      ? analyticsRepository.getOrderStatusBreakdown(filters)
      : Promise.resolve([
          { status: 'Baru', count: 0 },
          { status: 'Diproses', count: 0 },
          { status: 'Selesai', count: 0 }
        ])
  ]);

  const op = mapOperational(operational);
  const hist = mapHistorical(historical);
  const dataQuality = flags.historical
    ? await analyticsRepository.getDataQuality(filters)
    : {
        total_records: 0,
        verified_records_count: 0,
        unverified_records_count: 0,
        excluded_records: []
      };

  const unverified = Number(dataQuality.unverified_records_count || 0);

  return {
    source: flags,
    kpi: {
      total_orders: op.total_orders,
      total_order_value: op.total_order_value,
      payment_received: op.payment_received,
      outstanding_payment: Math.max(op.total_order_value - op.payment_received, 0),
      active_orders: op.active_orders,
      completed_orders: op.completed_orders,
      validated_historical_revenue: hist.verified_revenue,
      unverified_records_count: unverified
    },
    historical_sales_trend: flags.historical ? trend.historical_sales_trend : [],
    operational_sales_trend: flags.operational ? trend.operational_sales_trend : [],
    status_breakdown: status,
    data_quality: {
      unverified_records_count: unverified,
      note: unverified > 0
        ? `Terdapat ${unverified} data historis yang belum tervalidasi dan dikecualikan dari perhitungan omzet.`
        : 'Tidak ada data historis yang dikecualikan pada periode ini.'
    }
  };
}

async function getSalesTrend(filters = {}) {
  const flags = sourceFlags(filters.source);
  const trend = await analyticsRepository.getSalesTrend(filters);

  return {
    source: flags,
    period: filters.period,
    historical_sales_trend: flags.historical ? trend.historical_sales_trend : [],
    operational_sales_trend: flags.operational ? trend.operational_sales_trend : []
  };
}

async function getOrderStatus(filters = {}) {
  const flags = sourceFlags(filters.source);
  return {
    source: flags,
    data: flags.operational
      ? await analyticsRepository.getOrderStatusBreakdown(filters)
      : []
  };
}

async function getDataQuality(filters = {}) {
  const flags = sourceFlags(filters.source);
  const data = flags.historical
    ? await analyticsRepository.getDataQuality(filters)
    : {
        total_records: 0,
        verified_records_count: 0,
        unverified_records_count: 0,
        excluded_records: []
      };

  const unverified = Number(data.unverified_records_count || 0);

  return {
    ...data,
    unverified_records_count: unverified,
    note: unverified > 0
      ? `Terdapat ${unverified} data historis yang belum tervalidasi dan dikecualikan dari perhitungan omzet.`
      : 'Tidak ada data historis yang dikecualikan pada periode ini.'
  };
}

module.exports = {
  getSummary,
  getSalesTrend,
  getOrderStatus,
  getDataQuality
};
