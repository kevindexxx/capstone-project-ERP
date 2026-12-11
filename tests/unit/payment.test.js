const test = require('node:test');
const assert = require('node:assert/strict');

const {
  computeOrderTotal,
  computePaymentSummary,
  derivePaymentStatus
} = require('../../src/utils/payment');

test('computeOrderTotal menjumlahkan subtotal setiap item', () => {
  const total = computeOrderTotal([
    { quantity: 20, unit_price: 100000 },
    { quantity: 5, unit_price: 200000 }
  ]);
  assert.equal(total, 3000000);
});

test('derivePaymentStatus mengikuti aturan PRD', () => {
  assert.equal(derivePaymentStatus(0, 2000000), 'Belum Bayar');
  assert.equal(derivePaymentStatus(1000000, 2000000), 'DP');
  assert.equal(derivePaymentStatus(2000000, 2000000), 'Lunas');
});

test('computePaymentSummary hanya menghitung pembayaran Confirmed', () => {
  const summary = computePaymentSummary(
    { total_amount: 2000000 },
    [
      { amount: 1000000, payment_status: 'Confirmed' },
      { amount: 500000, payment_status: 'Pending' },
      { amount: 200000, payment_status: 'Rejected' }
    ]
  );

  assert.equal(summary.total_paid, 1000000);
  assert.equal(summary.outstanding, 1000000);
  assert.equal(summary.payment_status, 'DP');
});

test('computePaymentSummary tidak menghasilkan outstanding negatif', () => {
  const summary = computePaymentSummary(
    { total_amount: 1000000 },
    [{ amount: 1000000, payment_status: 'Confirmed' }]
  );
  assert.equal(summary.outstanding, 0);
  assert.equal(summary.payment_status, 'Lunas');
});
