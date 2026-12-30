const test = require('node:test');
const assert = require('node:assert/strict');

const {
  createExpenseSchema,
  updateExpenseSchema,
  summaryQuerySchema,
  cashflowTrendQuerySchema,
  openingBalanceSchema
} = require('../../src/validators/finance.validator');

test('createExpenseSchema menerima payload pengeluaran valid', () => {
  const { error, value } = createExpenseSchema.validate(
    {
      expense_date: '2026-12-30',
      category: 'Bahan Baku',
      description: 'Pembelian kain cotton combed 30s hitam',
      amount: 1250000,
      payment_method: 'Transfer',
      notes: 'Supplier kain Surabaya'
    },
    { abortEarly: false }
  );

  assert.equal(error, undefined);
  assert.equal(value.category, 'Bahan Baku');
  assert.equal(value.amount, 1250000);
});

test('createExpenseSchema menolak nominal 0 atau negatif', () => {
  const zero = createExpenseSchema.validate({
    expense_date: '2026-12-30',
    category: 'Operasional',
    description: 'Biaya listrik',
    amount: 0,
    payment_method: 'Cash'
  });
  assert.ok(zero.error);

  const negative = createExpenseSchema.validate({
    expense_date: '2026-12-30',
    category: 'Operasional',
    description: 'Biaya listrik',
    amount: -50000,
    payment_method: 'Cash'
  });
  assert.ok(negative.error);
  assert.match(
    negative.error.details.map((d) => d.message).join(' '),
    /lebih dari 0/i
  );
});

test('createExpenseSchema menolak kategori/metode tidak valid dan deskripsi terlalu pendek', () => {
  const { error } = createExpenseSchema.validate(
    {
      expense_date: '2026-12-30',
      category: 'Makanan',
      description: 'ab',
      amount: 1000,
      payment_method: 'QRIS'
    },
    { abortEarly: false }
  );

  assert.ok(error);
  const messages = error.details.map((d) => d.message).join(' ');
  assert.match(messages, /Kategori/);
  assert.match(messages, /Deskripsi/);
  assert.match(messages, /Metode pembayaran/);
});

test('updateExpenseSchema menolak body kosong dan menerima update parsial', () => {
  const empty = updateExpenseSchema.validate({});
  assert.ok(empty.error);

  const partial = updateExpenseSchema.validate({ amount: 250000, notes: '' });
  assert.equal(partial.error, undefined);
  assert.equal(partial.value.amount, 250000);
});

test('summaryQuerySchema mewajibkan start_date dan end_date berpasangan', () => {
  const ok = summaryQuerySchema.validate({ start_date: '2026-12-01', end_date: '2026-12-31' });
  assert.equal(ok.error, undefined);

  const bad = summaryQuerySchema.validate({ start_date: '2026-12-01' });
  assert.ok(bad.error);
});

test('cashflowTrendQuerySchema hanya menerima period day/week/month', () => {
  const ok = cashflowTrendQuerySchema.validate({ period: 'week' });
  assert.equal(ok.error, undefined);
  assert.equal(ok.value.period, 'week');

  const bad = cashflowTrendQuerySchema.validate({ period: 'year' });
  assert.ok(bad.error);
});

test('openingBalanceSchema menolak saldo negatif dan menerima payload valid', () => {
  const bad = openingBalanceSchema.validate({
    opening_balance: -1,
    effective_date: '2026-12-30'
  });
  assert.ok(bad.error);

  const ok = openingBalanceSchema.validate({
    opening_balance: 10000000,
    effective_date: '2026-12-30',
    notes: 'Saldo awal kas'
  });
  assert.equal(ok.error, undefined);
  assert.equal(ok.value.opening_balance, 10000000);
});

test('getGrossOrderValue memakai kolom total_amount (skema orders aktual)', async () => {
  const db = require('../../src/config/database');
  const { getGrossOrderValue } = require('../../src/repositories/finance.repository');

  const originalQuery = db.query;
  let executedSql = '';
  db.query = async (sql) => {
    executedSql = sql;
    return { rows: [{ gross_order_value: '550000.00' }] };
  };

  try {
    const value = await getGrossOrderValue({ start_date: '2026-12-01', end_date: '2026-12-30' });
    assert.equal(value, 550000);
    assert.match(executedSql, /SUM\(o\.total_amount\)/);
    assert.doesNotMatch(executedSql, /total_price/);
  } finally {
    db.query = originalQuery;
  }
});
