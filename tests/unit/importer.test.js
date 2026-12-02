const test = require('node:test');
const assert = require('node:assert/strict');

const { toNumber, normalizeDate } = require('../../database/import-historical-sales');

test('toNumber membaca format rupiah Indonesia', () => {
  assert.equal(toNumber('Rp 1.000.000'), 1000000);
  assert.equal(toNumber('2.500,50'), 2500.5);
  assert.equal(toNumber('1,000,000'), 1000000);
  assert.equal(toNumber('750000'), 750000);
});

test('toNumber mengembalikan null untuk nilai kosong', () => {
  assert.equal(toNumber(''), null);
  assert.equal(toNumber(null), null);
});

test('normalizeDate hanya menerima tanggal yang dapat diparse', () => {
  assert.equal(normalizeDate('2026-11-30'), '2026-11-30');
  assert.equal(normalizeDate('tanggal tidak valid'), null);
});
