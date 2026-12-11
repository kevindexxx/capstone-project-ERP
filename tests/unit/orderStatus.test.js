const test = require('node:test');
const assert = require('node:assert/strict');

const { canTransition } = require('../../src/utils/orderStatus');

test('transisi status sesuai alur Baru -> Diproses -> Selesai', () => {
  assert.equal(canTransition('Baru', 'Diproses'), true);
  assert.equal(canTransition('Diproses', 'Selesai'), true);
});

test('transisi mundur atau meloncat ditolak', () => {
  assert.equal(canTransition('Baru', 'Selesai'), false);
  assert.equal(canTransition('Diproses', 'Baru'), false);
  assert.equal(canTransition('Selesai', 'Diproses'), false);
  assert.equal(canTransition('Baru', 'Baru'), false);
});
