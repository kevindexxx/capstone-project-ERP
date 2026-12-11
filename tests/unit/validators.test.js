const test = require('node:test');
const assert = require('node:assert/strict');

const { createOrderSchema } = require('../../src/validators/orders.validator');
const { extractOrderSchema } = require('../../src/validators/ai.validator');

const validOrder = {
  customer_name: 'Budi',
  customer_contact: '081234567890',
  order_channel: 'WhatsApp Business',
  order_date: '2026-11-20',
  deadline_date: '2026-11-30',
  delivery_method: 'Ekspedisi',
  items: [
    {
      product_type: 'Kaos Sablon',
      material_source: 'Bahan Sevenluck',
      quantity: 24,
      unit_price: 100000
    }
  ]
};

test('createOrderSchema menerima pesanan valid', () => {
  const { error, value } = createOrderSchema.validate(validOrder, { abortEarly: false });
  assert.equal(error, undefined);
  assert.equal(value.items.length, 1);
});

test('createOrderSchema menolak deadline sebelum tanggal pesanan', () => {
  const { error } = createOrderSchema.validate(
    { ...validOrder, deadline_date: '2026-11-19' },
    { abortEarly: false }
  );
  assert.ok(error);
  assert.match(
    error.details.map((detail) => detail.message).join(' '),
    /Deadline tidak boleh lebih awal/i
  );
});

test('createOrderSchema menolak quantity selain bilangan bulat positif', () => {
  const { error } = createOrderSchema.validate(
    {
      ...validOrder,
      items: [{ ...validOrder.items[0], quantity: 0 }]
    },
    { abortEarly: false }
  );
  assert.ok(error);
});

test('extractOrderSchema membatasi panjang teks mentah', () => {
  assert.equal(extractOrderSchema.validate({ raw_text: 'Halo kak, saya mau pesan kaos.' }).error, undefined);
  assert.ok(extractOrderSchema.validate({ raw_text: 'pendek' }).error);
});
