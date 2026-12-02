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

function normalizeDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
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
      const transactionDate = normalizeDate(row.transaction_date || row.date);
      const amount = toNumber(row.total_amount ?? row.amount);
      const quantity = toNumber(row.quantity);
      const suppliedFlag = String(row.validation_flag || '').toLowerCase();

      const isInvalid =
        !transactionDate ||
        amount === null ||
        amount < 0 ||
        (quantity !== null && quantity < 0);

      const validationFlag = suppliedFlag === 'unverified_anomaly' || isInvalid
        ? 'unverified_anomaly'
        : 'verified';

      const anomalyNote = isInvalid
        ? [row.anomaly_note, 'Data tidak lengkap/tidak wajar saat import otomatis']
            .filter(Boolean)
            .join(' - ')
        : row.anomaly_note || null;

      await client.query(
        `INSERT INTO historical_sales (
          source_reference,
          transaction_date,
          product_category,
          quantity,
          total_amount,
          validation_flag,
          anomaly_note
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          row.source_reference || `CSV-${index + 1}`,
          transactionDate,
          row.product_category || null,
          quantity,
          amount,
          validationFlag,
          anomalyNote
        ]
      );

      if (validationFlag === 'verified') imported += 1;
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
  normalizeDate
};
