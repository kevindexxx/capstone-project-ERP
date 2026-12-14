const ExcelJS = require('exceljs');

const analyticsRepository = require('../repositories/analytics.repository');

const { EXPORT_COLUMNS } = analyticsRepository;

const CSV_CONTENT_TYPE = 'text/csv; charset=utf-8';
const XLSX_CONTENT_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const SOURCE_LABELS = {
  historical: 'Historis DS',
  operational: 'Operasional ERP',
  combined: 'Gabungan (ERP + Historis DS)'
};

const RUPIAH_FORMAT = '"Rp" #,##0.00';
const INTEGER_FORMAT = '#,##0';

const EXPORT_WIDTHS = {
  sumber_data: 18,
  order_id: 14,
  sumber_bulan: 13,
  tanggal: 12,
  deadline: 12,
  lead_time_hari: 14,
  pelanggan: 24,
  jenis_layanan: 26,
  jumlah: 10,
  nominal: 16,
  harga_per_pcs: 15,
  status_order: 13,
  metode_bayar: 16,
  status_bayar: 14,
  nominal_dp: 15,
  sisa_bayar: 15,
  keterangan: 30,
  penerima: 18,
  validation_flag: 20,
  flag_data: 32
};

const CURRENCY_COLUMNS = ['nominal', 'harga_per_pcs', 'nominal_dp', 'sisa_bayar'];
const INTEGER_COLUMNS = ['lead_time_hari', 'jumlah'];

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

/**
 * Escape satu nilai CSV sesuai RFC-4180: bungkus dengan tanda kutip jika
 * mengandung koma, tanda kutip, atau baris baru, lalu gandakan tanda kutip.
 */
function escapeCsvValue(value) {
  if (value === null || value === undefined) return '';

  const text = String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

function toCsv(rows, columns = EXPORT_COLUMNS) {
  const header = columns.map(escapeCsvValue).join(',');
  const body = rows.map((row) => columns.map((column) => escapeCsvValue(row[column])).join(','));

  // BOM UTF-8 agar Microsoft Excel langsung menampilkan karakter non-ASCII
  // dengan benar. Baris memakai CRLF sesuai RFC-4180.
  return `\uFEFF${[header, ...body].join('\r\n')}\r\n`;
}

function periodLabel(filters = {}) {
  if (filters.start_date && filters.end_date) {
    return `${filters.start_date} s/d ${filters.end_date}`;
  }
  if (filters.start_date) return `Sejak ${filters.start_date}`;
  if (filters.end_date) return `Sampai ${filters.end_date}`;
  return 'Semua periode';
}

function sumColumn(rows, column) {
  return rows.reduce((total, row) => total + (Number(row[column]) || 0), 0);
}

function buildExportSummary(rows, filters = {}) {
  const source = filters.source || 'combined';
  const operationalRows = rows.filter((row) => row.sumber_data === 'Operasional ERP');
  const historicalRows = rows.filter((row) => row.sumber_data === 'Historis DS');

  const paymentReceived = operationalRows.reduce((total, row) => {
    const nominal = Number(row.nominal) || 0;
    const outstanding = Number(row.sisa_bayar) || 0;
    return total + Math.max(nominal - outstanding, 0);
  }, 0);

  return {
    periode: periodLabel(filters),
    sumber_data: SOURCE_LABELS[source] || SOURCE_LABELS.combined,
    total_orders: rows.length,
    total_order_value: sumColumn(rows, 'nominal'),
    payment_received: paymentReceived,
    outstanding: sumColumn(operationalRows, 'sisa_bayar'),
    validated_historical_revenue: sumColumn(
      historicalRows.filter((row) => row.validation_flag === 'verified'),
      'nominal'
    ),
    unverified_records_count: historicalRows.filter(
      (row) => row.validation_flag === 'unverified_anomaly'
    ).length
  };
}

function styleSheetTitle(cell) {
  cell.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF171717' } };
  cell.alignment = { vertical: 'middle', horizontal: 'left' };
}

function buildSummarySheet(workbook, rows, filters) {
  const summary = buildExportSummary(rows, filters);
  const sheet = workbook.addWorksheet('Ringkasan', {
    views: [{ showGridLines: false }]
  });

  sheet.columns = [{ width: 34 }, { width: 46 }];

  sheet.mergeCells('A1:B1');
  const title = sheet.getCell('A1');
  title.value = 'Sevenluck Sales Export';
  styleSheetTitle(title);
  sheet.getRow(1).height = 26;

  sheet.getCell('A2').value = 'Dibuat';
  sheet.getCell('A2').font = { bold: true };
  sheet.getCell('B2').value = `${new Date().toISOString().replace('T', ' ').slice(0, 19)} UTC`;

  const metrics = [
    ['Periode', summary.periode, null],
    ['Sumber Data', summary.sumber_data, null],
    ['Total Orders', summary.total_orders, INTEGER_FORMAT],
    ['Total Order Value', summary.total_order_value, RUPIAH_FORMAT],
    ['Payment Received', summary.payment_received, RUPIAH_FORMAT],
    ['Outstanding', summary.outstanding, RUPIAH_FORMAT],
    ['Validated Historical Revenue', summary.validated_historical_revenue, RUPIAH_FORMAT],
    ['Unverified Records Count', summary.unverified_records_count, INTEGER_FORMAT]
  ];

  metrics.forEach(([label, value, format], index) => {
    const rowNumber = index + 4;
    const labelCell = sheet.getCell(`A${rowNumber}`);
    const valueCell = sheet.getCell(`B${rowNumber}`);

    labelCell.value = label;
    labelCell.font = { bold: true };
    labelCell.alignment = { vertical: 'middle' };

    valueCell.value = value;
    valueCell.alignment = { horizontal: 'right', vertical: 'middle' };
    if (format) valueCell.numFmt = format;
  });

  return sheet;
}

function buildDataSheet(workbook, rows) {
  const sheet = workbook.addWorksheet('Data Penjualan', {
    views: [{ state: 'frozen', ySplit: 1 }]
  });

  sheet.columns = EXPORT_COLUMNS.map((column) => ({
    key: column,
    width: EXPORT_WIDTHS[column] || 16
  }));

  const headerRow = sheet.addRow(EXPORT_COLUMNS);
  headerRow.height = 24;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF171717' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
  });

  rows.forEach((row) => {
    sheet.addRow(EXPORT_COLUMNS.map((column) => (
      row[column] === undefined ? null : row[column]
    )));
  });

  const border = {
    top: { style: 'thin', color: { argb: 'FFE5E7EB' } },
    left: { style: 'thin', color: { argb: 'FFE5E7EB' } },
    bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
    right: { style: 'thin', color: { argb: 'FFE5E7EB' } }
  };

  const currencyIndexes = CURRENCY_COLUMNS.map((column) => EXPORT_COLUMNS.indexOf(column) + 1);
  const integerIndexes = INTEGER_COLUMNS.map((column) => EXPORT_COLUMNS.indexOf(column) + 1);

  for (let rowNumber = 2; rowNumber <= sheet.rowCount; rowNumber += 1) {
    const row = sheet.getRow(rowNumber);

    row.eachCell({ includeEmpty: true }, (cell) => {
      cell.border = border;
      cell.alignment = { vertical: 'middle' };
    });

    currencyIndexes.forEach((columnNumber) => {
      const cell = row.getCell(columnNumber);
      cell.numFmt = RUPIAH_FORMAT;
      cell.alignment = { horizontal: 'right', vertical: 'middle' };
    });

    integerIndexes.forEach((columnNumber) => {
      const cell = row.getCell(columnNumber);
      cell.numFmt = INTEGER_FORMAT;
      cell.alignment = { horizontal: 'right', vertical: 'middle' };
    });
  }

  // Autofilter aktif pada seluruh kolom Data Penjualan (header + data).
  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: Math.max(sheet.rowCount, 1), column: EXPORT_COLUMNS.length }
  };

  return sheet;
}

async function buildXlsxBuffer(rows, filters = {}) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Sevenluck ERP';
  workbook.created = new Date();

  buildSummarySheet(workbook, rows, filters);
  buildDataSheet(workbook, rows);

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
}

function exportFilename(source, format) {
  const date = new Date().toISOString().slice(0, 10);
  return `sevenluck-sales-${source}-${date}.${format}`;
}

/**
 * Menghasilkan file export sepenuhnya di memory (tanpa file sementara)
 * agar kompatibel dengan lingkungan Vercel Serverless.
 */
async function exportAnalytics(filters = {}) {
  const source = filters.source || 'combined';
  const format = filters.format === 'xlsx' ? 'xlsx' : 'csv';
  const rows = await analyticsRepository.getExportRows({ ...filters, source });

  if (format === 'xlsx') {
    return {
      buffer: await buildXlsxBuffer(rows, { ...filters, source }),
      contentType: XLSX_CONTENT_TYPE,
      filename: exportFilename(source, 'xlsx'),
      rowCount: rows.length
    };
  }

  return {
    buffer: Buffer.from(toCsv(rows), 'utf8'),
    contentType: CSV_CONTENT_TYPE,
    filename: exportFilename(source, 'csv'),
    rowCount: rows.length
  };
}

module.exports = {
  getSummary,
  getSalesTrend,
  getOrderStatus,
  getDataQuality,
  escapeCsvValue,
  toCsv,
  buildExportSummary,
  buildXlsxBuffer,
  exportAnalytics
};
