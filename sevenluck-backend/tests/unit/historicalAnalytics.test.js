const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { parse } = require('csv-parse/sync');

const {
  mapHistoricalKpi,
  buildAnomalyBreakdown,
  mapMonthlyTrendRow,
  mapServiceDistributionRow,
  mapPaymentStatusDistributionRow
} = require('../../src/services/analytics.service');
const { mapHistoricalRow } = require('../../database/import-historical-sales');

const DATASET_PATH = path.join(__dirname, '..', '..', 'database', 'data', 'orders_clean.csv');

function readDatasetRows() {
  const content = fs.readFileSync(DATASET_PATH, 'utf8');
  return parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true
  });
}

test('mapHistoricalKpi memisahkan recorded_revenue dan validated_revenue', () => {
  const kpi = mapHistoricalKpi({
    total_orders: '107',
    total_quantity: '1027',
    recorded_revenue: '87824230',
    verified_revenue: '66119000',
    verified_records_count: '82',
    unverified_records_count: '25',
    unique_customers: '66'
  });

  assert.equal(kpi.total_orders, 107);
  assert.equal(kpi.total_quantity, 1027);
  assert.equal(kpi.recorded_revenue, 87824230);
  assert.equal(kpi.validated_revenue, 66119000);
  assert.equal(kpi.verified_records_count, 82);
  assert.equal(kpi.unverified_records_count, 25);
  assert.equal(kpi.unique_customers, 66);
  assert.notEqual(kpi.recorded_revenue, kpi.validated_revenue);
});

test('mapHistoricalKpi aman terhadap nilai null dan kosong', () => {
  assert.deepEqual(mapHistoricalKpi(null), {
    total_orders: 0,
    total_quantity: 0,
    recorded_revenue: 0,
    validated_revenue: 0,
    verified_records_count: 0,
    unverified_records_count: 0,
    unique_customers: 0
  });

  const empty = mapHistoricalKpi({
    recorded_revenue: '',
    verified_revenue: null,
    total_orders: undefined
  });
  assert.equal(empty.total_orders, 0);
  assert.equal(empty.recorded_revenue, 0);
  assert.equal(empty.validated_revenue, 0);
});

test('buildAnomalyBreakdown memecah flag tunggal dan multi-flag lalu mengurutkan', () => {
  const rows = [
    { raw_flag_data: 'nominal_kosong' },
    { raw_flag_data: 'nominal_kosong; bayar_tidak_tercatat' },
    { raw_flag_data: 'nominal_kosong|tanggal_invalid' },
    { raw_flag_data: 'bayar_tidak_tercatat, tanggal_invalid' },
    { raw_flag_data: '   ' },
    { raw_flag_data: null }
  ];

  assert.deepEqual(buildAnomalyBreakdown(rows), [
    { flag: 'nominal_kosong', count: 3 },
    { flag: 'bayar_tidak_tercatat', count: 2 },
    { flag: 'tanggal_invalid', count: 2 }
  ]);
});

test('mapper defensif insight historis menghasilkan tipe angka yang stabil', () => {
  assert.deepEqual(mapMonthlyTrendRow({ period: '2026-07', order_count: '3' }), {
    period: '2026-07',
    order_count: 3,
    total_quantity: 0,
    recorded_revenue: 0,
    verified_order_count: 0,
    verified_revenue: 0
  });

  assert.deepEqual(mapServiceDistributionRow({ service_type: '', order_count: '2' }), {
    service_type: 'Lainnya',
    order_count: 2,
    total_quantity: 0,
    recorded_revenue: 0,
    verified_revenue: 0
  });

  assert.deepEqual(mapPaymentStatusDistributionRow({ count: '4', total_amount: null }), {
    status: 'Tidak Tercatat',
    count: 4,
    total_amount: 0
  });
});

test('orders_clean.csv menghasilkan agregat historis yang disepakati Data Science', () => {
  const records = readDatasetRows().map(mapHistoricalRow);
  const verified = records.filter((record) => record.validation_flag === 'verified');
  const unverified = records.filter((record) => record.validation_flag === 'unverified_anomaly');
  const totalAmount = (rows) => rows.reduce((sum, row) => sum + (Number(row.total_amount) || 0), 0);
  const uniqueCustomers = new Set(
    records
      .map((record) => String(record.customer_name || '').trim().toLowerCase())
      .filter(Boolean)
  );

  assert.equal(records.length, 107, 'total baris');
  assert.equal(verified.length, 82, 'baris verified');
  assert.equal(unverified.length, 25, 'baris unverified_anomaly');
  assert.equal(
    records.reduce((sum, row) => sum + (Number(row.quantity) || 0), 0),
    1027,
    'total kuantitas'
  );
  assert.equal(totalAmount(records), 87824230, 'total nominal tercatat');
  assert.equal(totalAmount(verified), 66119000, 'total nominal tervalidasi');

  // Jika ada selisih kecil pada count pelanggan unik, periksa normalisasi
  // lower-case/trim dan nilai kosong. Di dataset ini kedua cara hitung sama.
  assert.equal(uniqueCustomers.size, 66, 'pelanggan unik (trim + lower-case)');
});
