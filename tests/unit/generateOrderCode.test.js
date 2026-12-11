const test = require('node:test');
const assert = require('node:assert/strict');

const {
  generateOrderCode,
  generateInvoiceNumber
} = require('../../src/utils/generateOrderCode');

test('generateOrderCode mengikuti format ORD-YYYYMM-XXXX', () => {
  const date = new Date('2026-11-30T00:00:00.000Z');
  assert.equal(generateOrderCode(1, date), 'ORD-202611-0001');
  assert.equal(generateOrderCode(42, date), 'ORD-202611-0042');
});

test('generateOrderCode menerima tanggal berupa string ISO', () => {
  assert.equal(generateOrderCode(7, '2026-12-01'), 'ORD-202612-0007');
  assert.throws(() => generateOrderCode(1, 'bukan-tanggal'), TypeError);
});

test('nomor invoice diturunkan dari order code secara konsisten', () => {
  assert.equal(
    generateInvoiceNumber('ORD-202611-0001'),
    'INV-202611-0001'
  );
});
