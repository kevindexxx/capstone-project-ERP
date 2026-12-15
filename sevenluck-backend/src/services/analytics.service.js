const ExcelJS = require('exceljs');
const { parse } = require('csv-parse/sync');

const analyticsRepository = require('../repositories/analytics.repository');
const AppError = require('../utils/AppError');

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

/** Map agregasi historis lengkap ke kontrak KPI baru (semua Number). */
function mapHistoricalKpi(row) {
  if (!row) {
    return {
      total_orders: 0,
      total_quantity: 0,
      recorded_revenue: 0,
      validated_revenue: 0,
      verified_records_count: 0,
      unverified_records_count: 0,
      unique_customers: 0
    };
  }

  return {
    total_orders: Number(row.total_orders || 0),
    total_quantity: Number(row.total_quantity || 0),
    recorded_revenue: toNumber(row.recorded_revenue),
    validated_revenue: toNumber(
      row.validated_revenue ?? row.verified_revenue
    ),
    verified_records_count: Number(row.verified_records_count || 0),
    unverified_records_count: Number(row.unverified_records_count || 0),
    unique_customers: Number(row.unique_customers || 0)
  };
}

function mapMonthlyTrendRow(row = {}) {
  return {
    period: row.period == null ? null : String(row.period),
    order_count: Number(row.order_count || 0),
    total_quantity: Number(row.total_quantity || 0),
    recorded_revenue: toNumber(row.recorded_revenue),
    verified_order_count: Number(row.verified_order_count || 0),
    verified_revenue: toNumber(row.verified_revenue)
  };
}

function mapServiceDistributionRow(row = {}) {
  const serviceType = String(row.service_type ?? '').trim();
  return {
    service_type: serviceType || 'Lainnya',
    order_count: Number(row.order_count || 0),
    total_quantity: Number(row.total_quantity || 0),
    recorded_revenue: toNumber(row.recorded_revenue),
    verified_revenue: toNumber(row.verified_revenue)
  };
}

function mapPaymentStatusDistributionRow(row = {}) {
  const status = String(row.status ?? '').trim();
  return {
    status: status || 'Tidak Tercatat',
    count: Number(row.count || 0),
    total_amount: toNumber(row.total_amount)
  };
}

/**
 * Pecah raw_flag_data menjadi rincian flag.
 * Satu baris boleh berisi banyak flag yang dipisah koma, titik koma, atau pipe.
 */
function buildAnomalyBreakdown(rows = []) {
  const counts = new Map();

  for (const row of rows) {
    const rawValue =
      typeof row === 'string' ? row : row && row.raw_flag_data;
    if (rawValue === undefined || rawValue === null) continue;
    if (typeof row === 'object' && row.total_rows !== undefined) continue;

    const parts = String(rawValue)
      .split(/[,;|]/)
      .map((part) => part.trim())
      .filter(Boolean);

    for (const flag of parts) {
      counts.set(flag, (counts.get(flag) || 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([flag, count]) => ({ flag, count }))
    .sort((a, b) => b.count - a.count || a.flag.localeCompare(b.flag));
}

function sourceFlags(source) {
  return {
    historical: source === 'historical' || source === 'combined',
    operational: source === 'operational' || source === 'combined'
  };
}

async function getSummary(filters = {}) {
  const flags = sourceFlags(filters.source);
  // Insight historis selalu disertakan agar mode Operasional ERP tetap bisa
  // menampilkan konteks data DS (admin butuh visibilitas), tanpa mengubah
  // makna source filter untuk KPI/tren operasional.
  const includeHistoricalInsights = true;
  const includeOperationalInsights = flags.operational;

  const [
    operational,
    historical,
    trend,
    status,
    historicalMonthlyTrend,
    historicalServiceDistribution,
    historicalPaymentStatusDistribution,
    dataQuality,
    operationalPaymentStatusDistribution,
    operationalDataQuality
  ] = await Promise.all([
    flags.operational ? analyticsRepository.getOperationalSummary(filters) : Promise.resolve(null),
    includeHistoricalInsights ? analyticsRepository.getHistoricalSummary(filters) : Promise.resolve(null),
    analyticsRepository.getSalesTrend(filters),
    flags.operational
      ? analyticsRepository.getOrderStatusBreakdown(filters)
      : Promise.resolve([
          { status: 'Baru', count: 0 },
          { status: 'Diproses', count: 0 },
          { status: 'Selesai', count: 0 }
        ]),
    includeHistoricalInsights ? analyticsRepository.getHistoricalMonthlyTrend(filters) : Promise.resolve([]),
    includeHistoricalInsights ? analyticsRepository.getHistoricalServiceDistribution(filters) : Promise.resolve([]),
    includeHistoricalInsights ? analyticsRepository.getHistoricalPaymentStatusDistribution(filters) : Promise.resolve([]),
    includeHistoricalInsights
      ? analyticsRepository.getDataQuality(filters)
      : Promise.resolve({
          total_records: 0,
          verified_records_count: 0,
          unverified_records_count: 0,
          excluded_records: []
        }),
    includeOperationalInsights
      ? analyticsRepository.getOperationalPaymentStatusDistribution(filters)
      : Promise.resolve([]),
    includeOperationalInsights
      ? analyticsRepository.getOperationalDataQuality(filters)
      : Promise.resolve({
          total_records: 0,
          verified_records_count: 0,
          unverified_records_count: 0,
          excluded_records: [],
          raw_flag_rows: []
        })
  ]);

  const op = mapOperational(operational);
  const hist = mapHistorical(historical);
  const historicalKpi = mapHistoricalKpi(historical);

  const unverified = Number(dataQuality.unverified_records_count || 0);
  const isCombined = flags.operational && flags.historical;

  // Gabungan = total ERP + total DS (sesuai permintaan bisnis).
  const totalOrders = isCombined
    ? op.total_orders + historicalKpi.total_orders
    : op.total_orders;
  const totalOrderValue = isCombined
    ? op.total_order_value + historicalKpi.recorded_revenue
    : op.total_order_value;

  return {
    source: flags,
    kpi: {
      total_orders: totalOrders,
      total_order_value: totalOrderValue,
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
    },
    historical_kpi: historicalKpi,
    historical_insights: {
      monthly_trend: includeHistoricalInsights
        ? historicalMonthlyTrend.map(mapMonthlyTrendRow)
        : [],
      service_distribution: includeHistoricalInsights
        ? historicalServiceDistribution.map(mapServiceDistributionRow)
        : [],
      payment_status_distribution: includeHistoricalInsights
        ? historicalPaymentStatusDistribution.map(mapPaymentStatusDistributionRow)
        : []
    },
    operational_insights: {
      payment_status_distribution: includeOperationalInsights
        ? operationalPaymentStatusDistribution.map(mapPaymentStatusDistributionRow)
        : []
    },
    operational_data_quality: {
      total_records: Number(operationalDataQuality.total_records || 0),
      verified_records_count: Number(operationalDataQuality.verified_records_count || 0),
      unverified_records_count: Number(operationalDataQuality.unverified_records_count || 0),
      excluded_records: [],
      anomaly_breakdown: [],
      note: 'Data operasional ERP berasal dari sistem dan dihitung sebagai data tervalidasi.'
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
  // Selalu kembalikan kualitas data historis agar mode Operasional ERP juga
  // bisa menampilkan konteks DS (additive; tidak mengubah KPI operasional).
  const data = await analyticsRepository.getDataQuality(filters);

  const unverified = Number(data.unverified_records_count || 0);
  const { raw_flag_rows, ...publicData } = data;

  return {
    ...publicData,
    unverified_records_count: unverified,
    anomaly_breakdown: buildAnomalyBreakdown(raw_flag_rows || []),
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

const IMPORT_REQUIRED_COLUMNS = [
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
  'pembayaran_raw',
  'penerima',
  'flag_data'
];

// Alias agar file dengan header variasi (format lama / export DS) tetap terbaca.
const IMPORT_HEADER_ALIASES = {
  order_id: ['order_id', 'source_reference'],
  sumber_bulan: ['sumber_bulan', 'source_month'],
  tanggal: ['tanggal', 'transaction_date', 'date'],
  deadline: ['deadline', 'deadline_date'],
  lead_time_hari: ['lead_time_hari', 'lead_time_days'],
  pelanggan: ['pelanggan', 'customer_name'],
  jenis_layanan: ['jenis_layanan', 'product_category'],
  jumlah: ['jumlah', 'quantity'],
  nominal: ['nominal', 'total_amount', 'amount'],
  harga_per_pcs: ['harga_per_pcs', 'unit_price_avg'],
  status_order: ['status_order', 'order_status'],
  metode_bayar: ['metode_bayar', 'payment_method'],
  status_bayar: ['status_bayar', 'payment_status'],
  nominal_dp: ['nominal_dp', 'dp_amount'],
  sisa_bayar: ['sisa_bayar', 'remaining_amount'],
  keterangan: ['keterangan', 'notes'],
  pembayaran_raw: ['pembayaran_raw', 'payment_raw'],
  penerima: ['penerima', 'recipient'],
  flag_data: ['flag_data', 'raw_flag_data']
};

function normalizeHeaderName(value) {
  return String(value || '')
    .replace(/^\uFEFF/, '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

function toNumberValue(value) {
  if (value === undefined || value === null || String(value).trim() === '') return null;

  let text = String(value).replace(/[^\d.,-]/g, '');
  const lastComma = text.lastIndexOf(',');
  const lastDot = text.lastIndexOf('.');

  if (lastComma >= 0 && lastDot >= 0) {
    if (lastComma > lastDot) {
      text = text.replace(/\./g, '').replace(/,/g, '.');
    } else {
      text = text.replace(/,/g, '');
    }
  } else if (lastComma >= 0) {
    const parts = text.split(',');
    text = parts.length === 2 && parts[1].length <= 2
      ? `${parts[0]}.${parts[1]}`
      : parts.join('');
  } else if (lastDot >= 0) {
    const parts = text.split('.');
    text = parts.length === 2 && parts[1].length !== 3
      ? text
      : parts.join('');
  }

  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}

function toIntegerValue(value) {
  const number = toNumberValue(value);
  return number === null ? null : Math.trunc(number);
}

function buildDate(year, month, day) {
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (
    date.getUTCFullYear() !== Number(year) ||
    date.getUTCMonth() !== Number(month) - 1 ||
    date.getUTCDate() !== Number(day)
  ) {
    return null;
  }
  return date.toISOString().slice(0, 10);
}

function normalizeDateValue(value) {
  if (value === undefined || value === null) return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }

  const text = String(value).trim();
  if (!text) return null;

  const isoMatch = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s].*)?$/);
  if (isoMatch) return buildDate(isoMatch[1], isoMatch[2], isoMatch[3]);

  const localMatch = text.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
  if (localMatch) return buildDate(localMatch[3], localMatch[2], localMatch[1]);

  const date = new Date(text);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

function firstValue(row, keys = []) {
  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(row, key)) continue;
    const value = row[key];
    if (value === undefined || value === null) continue;
    const text = String(value).trim();
    if (text !== '') return value;
  }
  return null;
}

function toTextValue(value, maxLength) {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  if (text === '') return null;
  return maxLength ? text.slice(0, maxLength) : text;
}

function normalizeRowObject(row = {}) {
  const normalized = {};
  for (const [key, value] of Object.entries(row)) {
    normalized[normalizeHeaderName(key)] = value;
  }
  return normalized;
}

function mapHistoricalImportRow(row = {}, index = 0) {
  const normalized = normalizeRowObject(row);
  const pick = (canonical) => firstValue(normalized, IMPORT_HEADER_ALIASES[canonical] || [canonical]);

  const sourceReference =
    toTextValue(pick('order_id'), 100) || `CSV-${index + 1}`;

  const transactionDate = normalizeDateValue(pick('tanggal'));
  const amount = toNumberValue(pick('nominal'));
  const quantity = toIntegerValue(pick('jumlah'));
  const rawFlagData = toTextValue(pick('flag_data'));
  const suppliedNote = toTextValue(firstValue(normalized, ['anomaly_note']));

  const isInvalid =
    Boolean(rawFlagData) ||
    !transactionDate ||
    amount === null ||
    amount < 0;

  const validationFlag = isInvalid ? 'unverified_anomaly' : 'verified';

  const noteParts = [];
  if (rawFlagData) noteParts.push(rawFlagData);
  if (suppliedNote) noteParts.push(suppliedNote);
  if (isInvalid && noteParts.length === 0) {
    noteParts.push('Data tidak lengkap/tidak wajar saat import otomatis');
  }

  return {
    source_reference: sourceReference,
    source_month: toTextValue(pick('sumber_bulan'), 20),
    transaction_date: transactionDate,
    deadline_date: normalizeDateValue(pick('deadline')),
    lead_time_days: toIntegerValue(pick('lead_time_hari')),
    customer_name: toTextValue(pick('pelanggan'), 150),
    product_category: toTextValue(pick('jenis_layanan'), 80),
    quantity,
    total_amount: amount,
    unit_price_avg: toNumberValue(pick('harga_per_pcs')),
    order_status: toTextValue(pick('status_order'), 30),
    payment_method: toTextValue(pick('metode_bayar'), 50),
    payment_status: toTextValue(pick('status_bayar'), 50),
    dp_amount: toNumberValue(pick('nominal_dp')),
    remaining_amount: toNumberValue(pick('sisa_bayar')),
    notes: toTextValue(pick('keterangan')),
    payment_raw: toTextValue(pick('pembayaran_raw')),
    recipient: toTextValue(pick('penerima'), 100),
    validation_flag: validationFlag,
    anomaly_note: noteParts.length ? noteParts.join(' - ') : null,
    raw_flag_data: rawFlagData
  };
}

function assertImportHeaders(rows) {
  const sample = rows[0] || {};
  const keys = new Set(Object.keys(normalizeRowObject(sample)));
  const missing = IMPORT_REQUIRED_COLUMNS.filter((column) => {
    const aliases = IMPORT_HEADER_ALIASES[column] || [column];
    return !aliases.some((alias) => keys.has(normalizeHeaderName(alias)));
  });

  if (missing.length > 0) {
    throw AppError.badRequest(
      `Format file tidak sesuai. Kolom wajib tidak ditemukan: ${missing.join(', ')}`,
      missing.map((field) => ({ field, message: 'Kolom wajib tidak ditemukan.' }))
    );
  }
}

function parseCsvBuffer(buffer) {
  const content = buffer.toString('utf8');
  const rows = parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true
  });
  return rows;
}

async function parseXlsxBuffer(buffer) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  const worksheet = workbook.worksheets[0];
  if (!worksheet) return [];

  const headerRow = worksheet.getRow(1);
  const headers = [];
  headerRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
    const raw = cell.value && typeof cell.value === 'object' && cell.value.text ? cell.value.text : cell.value;
    headers[colNumber] = normalizeHeaderName(raw);
  });

  const rows = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const obj = {};
    let hasValue = false;
    row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      const header = headers[colNumber];
      if (!header) return;
      let value = cell.value;
      if (value && typeof value === 'object') {
        if (value.text !== undefined) value = value.text;
        else if (value.result !== undefined) value = value.result;
        else if (value instanceof Date) value = value.toISOString().slice(0, 10);
        else if (value.hyperlink && value.text) value = value.text;
      }
      if (value !== null && value !== undefined && String(value).trim() !== '') hasValue = true;
      obj[header] = value;
    });
    if (hasValue) rows.push(obj);
  });

  return rows;
}

async function parseImportFile(file) {
  const name = String(file && file.originalname ? file.originalname : '').toLowerCase();
  const mime = String(file && file.mimetype ? file.mimetype : '').toLowerCase();
  const isCsv = name.endsWith('.csv') || mime.includes('csv');
  const isXlsx = name.endsWith('.xlsx') || mime.includes('spreadsheetml') || mime.includes('excel');

  if (!isCsv && !isXlsx) {
    throw AppError.badRequest('Format file tidak didukung. Gunakan CSV atau XLSX.', [
      { field: 'file', message: 'Format file harus .csv atau .xlsx.' }
    ]);
  }

  if (!file || !file.buffer || !file.buffer.length) {
    throw AppError.badRequest('File import kosong.', [
      { field: 'file', message: 'File tidak berisi data.' }
    ]);
  }

  const rows = isCsv ? parseCsvBuffer(file.buffer) : await parseXlsxBuffer(file.buffer);
  if (!rows.length) {
    throw AppError.badRequest('File import tidak memiliki baris data.', [
      { field: 'file', message: 'Minimal 1 baris data diperlukan.' }
    ]);
  }

  assertImportHeaders(rows);
  return rows;
}

async function importHistoricalSales(file) {
  const rows = await parseImportFile(file);
  const records = rows.map((row, index) => mapHistoricalImportRow(row, index));
  const summary = await analyticsRepository.upsertHistoricalSales(records);

  return {
    ...summary,
    source: 'historical',
    columns: IMPORT_REQUIRED_COLUMNS
  };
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
  mapHistoricalKpi,
  buildAnomalyBreakdown,
  mapMonthlyTrendRow,
  mapServiceDistributionRow,
  mapPaymentStatusDistributionRow,
  escapeCsvValue,
  toCsv,
  buildExportSummary,
  buildXlsxBuffer,
  exportAnalytics,
  importHistoricalSales,
  mapHistoricalImportRow,
  parseImportFile,
  IMPORT_REQUIRED_COLUMNS
};
