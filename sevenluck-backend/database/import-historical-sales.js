const fs = require('node:fs');
const path = require('node:path');

const { parse } = require('csv-parse/sync');

const db = require('../src/config/database');

const CSV_PATH = process.argv[2];

function toNumber(value) {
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

function toInteger(value) {
  const number = toNumber(value);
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

function normalizeDate(value) {
  if (value === undefined || value === null) return null;

  const text = String(value).trim();
  if (!text) return null;

  // Format ISO (boleh menyertakan komponen waktu) tanpa pergeseran zona waktu.
  const isoMatch = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s].*)?$/);
  if (isoMatch) return buildDate(isoMatch[1], isoMatch[2], isoMatch[3]);

  // Format Indonesia: dd/mm/yyyy atau dd-mm-yyyy.
  const localMatch = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (localMatch) return buildDate(localMatch[3], localMatch[2], localMatch[1]);

  const date = new Date(text);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

function firstValue(...values) {
  for (const value of values) {
    if (value === undefined || value === null) continue;
    const text = String(value).trim();
    if (text !== '') return text;
  }
  return null;
}

function toText(value, maxLength) {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  if (text === '') return null;
  return maxLength ? text.slice(0, maxLength) : text;
}

/**
 * Memetakan satu baris CSV (format lama maupun orders_clean.csv) menjadi
 * record historical_sales. Semua header dataset Data Science dipetakan ke
 * kolom database yang sesuai.
 */
function mapHistoricalRow(row = {}, index = 0) {
  const sourceReference =
    toText(firstValue(row.order_id, row.source_reference), 100) || `CSV-${index + 1}`;

  const transactionDate = normalizeDate(firstValue(row.tanggal, row.transaction_date, row.date));
  const amount = toNumber(firstValue(row.nominal, row.total_amount, row.amount));
  const quantity = toInteger(firstValue(row.jumlah, row.quantity));
  const rawFlagData = toText(firstValue(row.flag_data, row.raw_flag_data));
  const suppliedFlag = String(firstValue(row.validation_flag) || '').toLowerCase();
  const suppliedNote = toText(firstValue(row.anomaly_note));

  const isInvalid =
    Boolean(rawFlagData) ||
    suppliedFlag === 'unverified_anomaly' ||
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
    source_month: toText(firstValue(row.sumber_bulan, row.source_month), 20),
    transaction_date: transactionDate,
    deadline_date: normalizeDate(firstValue(row.deadline, row.deadline_date)),
    lead_time_days: toInteger(firstValue(row.lead_time_hari, row.lead_time_days)),
    customer_name: toText(firstValue(row.pelanggan, row.customer_name), 150),
    product_category: toText(firstValue(row.jenis_layanan, row.product_category), 80),
    quantity,
    total_amount: amount,
    unit_price_avg: toNumber(firstValue(row.harga_per_pcs, row.unit_price_avg)),
    order_status: toText(firstValue(row.status_order, row.order_status), 30),
    payment_method: toText(firstValue(row.metode_bayar, row.payment_method), 50),
    payment_status: toText(firstValue(row.status_bayar, row.payment_status), 50),
    dp_amount: toNumber(firstValue(row.nominal_dp, row.dp_amount)),
    remaining_amount: toNumber(firstValue(row.sisa_bayar, row.remaining_amount)),
    notes: toText(firstValue(row.keterangan, row.notes)),
    payment_raw: toText(firstValue(row.pembayaran_raw, row.payment_raw)),
    recipient: toText(firstValue(row.penerima, row.recipient), 100),
    validation_flag: validationFlag,
    anomaly_note: noteParts.length ? noteParts.join(' - ') : null,
    raw_flag_data: rawFlagData
  };
}

const INSERT_SQL = `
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

function toParams(record) {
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

async function main() {
  if (!CSV_PATH) {
    throw new Error('Usage: node database/import-historical-sales.js <path/to/dataset.csv>');
  }

  const content = fs.readFileSync(path.resolve(CSV_PATH), 'utf8');
  const rows = parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true
  });

  if (rows.length === 0) throw new Error('CSV tidak memiliki baris data.');

  let imported = 0;
  let skipped = 0;

  await db.transaction(async (client) => {
    for (const [index, row] of rows.entries()) {
      const record = mapHistoricalRow(row, index);
      await client.query(INSERT_SQL, toParams(record));

      if (record.validation_flag === 'verified') imported += 1;
      else skipped += 1;
    }
  });

  console.log(`[import] Selesai. ${imported} baris valid, ${skipped} baris ditandai unverified.`);
}

if (require.main === module) {
  main()
    .catch((error) => {
      console.error('[import] Gagal mengimpor dataset:', error.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await db.close();
    });
}

module.exports = {
  toNumber,
  toInteger,
  normalizeDate,
  firstValue,
  toText,
  mapHistoricalRow
};
