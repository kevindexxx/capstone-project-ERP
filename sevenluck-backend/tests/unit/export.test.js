const test = require('node:test');
const assert = require('node:assert/strict');

const ExcelJS = require('exceljs');

const {
  escapeCsvValue,
  toCsv,
  buildExportSummary,
  buildXlsxBuffer
} = require('../../src/services/analytics.service');
const { exportAnalyticsQuerySchema } = require('../../src/validators/analytics.validator');
const { mapHistoricalRow, normalizeDate } = require('../../database/import-historical-sales');

const ORDERS_CLEAN_HEADERS = [
  'order_id', 'sumber_bulan', 'tanggal', 'deadline', 'lead_time_hari', 'pelanggan',
  'jenis_layanan', 'jumlah', 'nominal', 'harga_per_pcs', 'status_order', 'metode_bayar',
  'status_bayar', 'nominal_dp', 'sisa_bayar', 'keterangan', 'pembayaran_raw', 'penerima',
  'flag_data'
];

function ordersCleanRow(overrides = {}) {
  const row = {};
  ORDERS_CLEAN_HEADERS.forEach((header) => {
    row[header] = '';
  });

  return {
    ...row,
    order_id: 'SL-001',
    sumber_bulan: '2026-07',
    tanggal: '2026-07-01',
    deadline: '2026-07-03',
    lead_time_hari: '2',
    pelanggan: 'Niko Glory',
    jenis_layanan: 'Sablon Saja',
    jumlah: '19',
    nominal: '380000.0',
    harga_per_pcs: '20000.0',
    status_order: 'Selesai',
    metode_bayar: 'Transfer',
    status_bayar: 'Lunas',
    keterangan: 'Fieldstars FC',
    pembayaran_raw: 'TF Lunas 4.7',
    ...overrides
  };
}

test('escapeCsvValue mengikuti aturan RFC-4180', () => {
  assert.equal(escapeCsvValue(null), '');
  assert.equal(escapeCsvValue(380000), '380000');
  assert.equal(escapeCsvValue('Kaos, Sablon'), '"Kaos, Sablon"');
  assert.equal(escapeCsvValue('Jersey "Kids"'), '"Jersey ""Kids"""');
  assert.equal(escapeCsvValue('baris satu\nbaris dua'), '"baris satu\nbaris dua"');
});

test('toCsv memakai BOM UTF-8, header 20 kolom, dan CRLF', () => {
  const csv = toCsv([
    {
      sumber_data: 'Historis DS',
      order_id: 'SL-001',
      keterangan: 'Jersey "Kids", Laga\nLete'
    }
  ]);

  assert.ok(csv.startsWith('\uFEFFsumber_data,order_id,sumber_bulan'));
  assert.ok(csv.includes('Historis DS,SL-001'));
  assert.ok(csv.includes('"Jersey ""Kids"", Laga\nLete"'));
  assert.ok(csv.endsWith('\r\n'));
});

test('mapHistoricalRow memetakan seluruh header orders_clean.csv', () => {
  const record = mapHistoricalRow(ordersCleanRow(), 0);

  assert.equal(record.source_reference, 'SL-001');
  assert.equal(record.source_month, '2026-07');
  assert.equal(record.transaction_date, '2026-07-01');
  assert.equal(record.deadline_date, '2026-07-03');
  assert.equal(record.lead_time_days, 2);
  assert.equal(record.customer_name, 'Niko Glory');
  assert.equal(record.product_category, 'Sablon Saja');
  assert.equal(record.quantity, 19);
  assert.equal(record.total_amount, 380000);
  assert.equal(record.unit_price_avg, 20000);
  assert.equal(record.order_status, 'Selesai');
  assert.equal(record.payment_method, 'Transfer');
  assert.equal(record.payment_status, 'Lunas');
  assert.equal(record.notes, 'Fieldstars FC');
  assert.equal(record.payment_raw, 'TF Lunas 4.7');
  assert.equal(record.validation_flag, 'verified');
  assert.equal(record.raw_flag_data, null);
});

test('mapHistoricalRow menandai baris flag_data sebagai unverified_anomaly', () => {
  const record = mapHistoricalRow(
    ordersCleanRow({
      order_id: 'SL-004',
      nominal: '',
      harga_per_pcs: '',
      flag_data: 'nominal_kosong, bayar_tidak_tercatat'
    }),
    3
  );

  assert.equal(record.validation_flag, 'unverified_anomaly');
  assert.equal(record.total_amount, null);
  assert.equal(record.raw_flag_data, 'nominal_kosong, bayar_tidak_tercatat');
  assert.match(record.anomaly_note, /nominal_kosong/);
});

test('mapHistoricalRow menandai tanggal kosong atau nominal negatif', () => {
  const noDate = mapHistoricalRow(ordersCleanRow({ tanggal: '' }), 0);
  const negative = mapHistoricalRow(ordersCleanRow({ nominal: '-1000' }), 0);

  assert.equal(noDate.validation_flag, 'unverified_anomaly');
  assert.ok(noDate.anomaly_note);
  assert.equal(negative.validation_flag, 'unverified_anomaly');
});

test('mapHistoricalRow tetap mendukung header CSV lama', () => {
  const record = mapHistoricalRow(
    {
      source_reference: 'LEGACY-01',
      transaction_date: '2026-01-05',
      product_category: 'Kaos Sablon',
      quantity: '10',
      total_amount: 'Rp 1.000.000',
      validation_flag: 'verified',
      anomaly_note: ''
    },
    0
  );

  assert.equal(record.source_reference, 'LEGACY-01');
  assert.equal(record.transaction_date, '2026-01-05');
  assert.equal(record.total_amount, 1000000);
  assert.equal(record.validation_flag, 'verified');
});

test('normalizeDate tidak bergeser karena zona waktu', () => {
  assert.equal(normalizeDate('2026-07-01'), '2026-07-01');
  assert.equal(normalizeDate('2026-07-01 00:00:00'), '2026-07-01');
  assert.equal(normalizeDate('01/07/2026'), '2026-07-01');
  assert.equal(normalizeDate('bukan tanggal'), null);
});

test('buildExportSummary menghitung KPI dari baris export', () => {
  const summary = buildExportSummary(
    [
      { sumber_data: 'Operasional ERP', nominal: 1000000, sisa_bayar: 400000, validation_flag: 'verified' },
      { sumber_data: 'Operasional ERP', nominal: 500000, sisa_bayar: 0, validation_flag: 'verified' },
      { sumber_data: 'Historis DS', nominal: 300000, sisa_bayar: 0, validation_flag: 'verified' },
      { sumber_data: 'Historis DS', nominal: 200000, sisa_bayar: 0, validation_flag: 'unverified_anomaly' }
    ],
    { source: 'combined', start_date: '2026-07-01', end_date: '2026-07-31' }
  );

  assert.equal(summary.periode, '2026-07-01 s/d 2026-07-31');
  assert.equal(summary.sumber_data, 'Gabungan (ERP + Historis DS)');
  assert.equal(summary.total_orders, 4);
  assert.equal(summary.total_order_value, 2000000);
  assert.equal(summary.payment_received, 1100000);
  assert.equal(summary.outstanding, 400000);
  assert.equal(summary.validated_historical_revenue, 300000);
  assert.equal(summary.unverified_records_count, 1);
});

test('exportAnalyticsQuerySchema memvalidasi source dan format', () => {
  const defaults = exportAnalyticsQuerySchema.validate({});
  assert.equal(defaults.error, undefined);
  assert.equal(defaults.value.source, 'combined');
  assert.equal(defaults.value.format, 'csv');

  assert.ok(exportAnalyticsQuerySchema.validate({ source: 'semua' }).error);
  assert.ok(exportAnalyticsQuerySchema.validate({ format: 'pdf' }).error);
  assert.equal(exportAnalyticsQuerySchema.validate({ format: 'XLSX' }).value.format, 'xlsx');
});

test('buildXlsxBuffer membuat sheet Ringkasan dan Data Penjualan', async () => {
  const buffer = await buildXlsxBuffer(
    [
      {
        sumber_data: 'Operasional ERP',
        order_id: 'ORD-001',
        sumber_bulan: '2026-07',
        tanggal: '2026-07-01',
        pelanggan: 'Niko Glory',
        jumlah: 19,
        nominal: 380000,
        harga_per_pcs: 20000,
        nominal_dp: 100000,
        sisa_bayar: 280000,
        validation_flag: 'verified'
      }
    ],
    { source: 'combined' }
  );

  assert.ok(Buffer.isBuffer(buffer));

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);

  assert.deepEqual(workbook.worksheets.map((sheet) => sheet.name), ['Ringkasan', 'Data Penjualan']);

  const dataSheet = workbook.getWorksheet('Data Penjualan');
  assert.equal(dataSheet.getCell('A1').value, 'sumber_data');
  assert.equal(dataSheet.getCell('T1').value, 'flag_data');
  assert.equal(dataSheet.getCell('A1').fill.fgColor.argb, 'FF171717');
  assert.equal(dataSheet.getCell('J2').numFmt, '"Rp" #,##0.00');
  assert.ok(dataSheet.autoFilter);
});
