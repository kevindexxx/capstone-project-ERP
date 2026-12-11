const Joi = require('joi');

const { isoDate, optionalText } = require('./common');

const CUSTOMER_SEGMENTS = ['Pribadi', 'Perusahaan', 'Sekolah', 'Komunitas', 'EO', 'Lainnya'];
const ORDER_CHANNELS = ['WhatsApp Business', 'Media Sosial', 'Marketplace', 'Offline Store'];
const MATERIAL_SOURCES = ['Bahan Sevenluck', 'Bawa Bahan Sendiri'];
const DELIVERY_METHODS = ['Offline', 'Ekspedisi'];
const WORK_STATUSES = ['Baru', 'Diproses', 'Selesai'];
const PAYMENT_STATUSES = ['Belum Bayar', 'DP', 'Lunas'];

const itemSchema = Joi.object({
  product_type: Joi.string().trim().min(2).max(80).required().messages({
    'any.required': 'Jenis produk wajib diisi.'
  }),
  material_source: Joi.string().valid(...MATERIAL_SOURCES).required(),
  quantity: Joi.number().integer().min(1).required().messages({
    'number.base': 'Quantity harus berupa angka.',
    'number.integer': 'Quantity harus bilangan bulat.',
    'number.min': 'Quantity minimal 1.'
  }),
  unit_price: Joi.number().min(0).precision(2).required().messages({
    'number.min': 'Harga satuan tidak boleh negatif.'
  }),
  color: Joi.string().trim().max(50).allow(null, ''),
  size_breakdown: Joi.object()
    .pattern(Joi.string().trim().min(1), Joi.number().integer().min(0))
    .allow(null),
  item_notes: optionalText
});

const mockupUrlSchema = Joi.string().trim().max(500).custom((value, helpers) => {
  const isHttp = /^https?:\/\/.+/i.test(value);
  const isLocalUpload = value.startsWith('/uploads/mockups/');
  if (!isHttp && !isLocalUpload) {
    return helpers.error('string.mockupUrl');
  }
  return value;
}).messages({
  'string.mockupUrl': 'URL mockup harus berupa URL http/https atau path /uploads/mockups/.'
});

const createOrderSchema = Joi.object({
  customer_name: Joi.string().trim().min(2).max(120).required().messages({
    'any.required': 'Nama pelanggan wajib diisi.',
    'string.min': 'Nama pelanggan minimal 2 karakter.'
  }),
  customer_contact: Joi.string()
    .trim()
    .pattern(/^[0-9+\s()+-]{8,20}$/)
    .required()
    .messages({
      'any.required': 'Nomor kontak wajib diisi.',
      'string.pattern.base': 'Nomor kontak harus 8-20 karakter angka/telepon.'
    }),
  customer_segment: Joi.string().valid(...CUSTOMER_SEGMENTS).allow(null, ''),
  order_channel: Joi.string().valid(...ORDER_CHANNELS).required(),
  order_date: isoDate.default(() => new Date().toISOString().slice(0, 10)),
  deadline_date: isoDate.required().messages({
    'any.required': 'Deadline wajib diisi.'
  }),
  delivery_method: Joi.string().valid(...DELIVERY_METHODS).required(),
  notes: optionalText,
  source_ai_log_id: Joi.number().integer().positive().allow(null),
  mockup_urls: Joi.array().items(mockupUrlSchema).max(5).default([]),
  items: Joi.array().items(itemSchema).min(1).required().messages({
    'array.min': 'Pesanan harus memiliki minimal satu item.'
  })
}).custom((value, helpers) => {
  if (value.deadline_date < value.order_date) {
    return helpers.error('order.deadline');
  }
  return value;
}).messages({
  'order.deadline': 'Deadline tidak boleh lebih awal dari tanggal pesanan.'
});

const updateOrderSchema = Joi.object({
  customer_name: Joi.string().trim().min(2).max(120),
  customer_contact: Joi.string().trim().pattern(/^[0-9+\s()+-]{8,20}$/),
  customer_segment: Joi.string().valid(...CUSTOMER_SEGMENTS).allow(null, ''),
  order_channel: Joi.string().valid(...ORDER_CHANNELS),
  order_date: isoDate,
  deadline_date: isoDate,
  delivery_method: Joi.string().valid(...DELIVERY_METHODS),
  notes: optionalText,
  mockup_urls: Joi.array().items(mockupUrlSchema).max(5),
  items: Joi.array().items(itemSchema).min(1)
}).min(1).custom((value, helpers) => {
  if (value.order_date && value.deadline_date && value.deadline_date < value.order_date) {
    return helpers.error('order.deadline');
  }
  return value;
}).messages({
  'order.deadline': 'Deadline tidak boleh lebih awal dari tanggal pesanan.'
});

const updateStatusSchema = Joi.object({
  work_status: Joi.string().valid(...WORK_STATUSES).required(),
  notes: Joi.string().trim().max(500).allow(null, '')
});

const listOrdersQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  search: Joi.string().trim().max(120).allow(''),
  work_status: Joi.string().valid(...WORK_STATUSES),
  payment_status: Joi.string().valid(...PAYMENT_STATUSES),
  order_channel: Joi.string().valid(...ORDER_CHANNELS),
  start_date: isoDate,
  end_date: isoDate,
  deadline_start: isoDate,
  deadline_end: isoDate,
  sort: Joi.string()
    .valid(
      'order_date_desc',
      'order_date_asc',
      'deadline_asc',
      'deadline_desc',
      'total_amount_desc',
      'total_amount_asc'
    )
    .default('order_date_desc')
});

module.exports = {
  CUSTOMER_SEGMENTS,
  ORDER_CHANNELS,
  MATERIAL_SOURCES,
  DELIVERY_METHODS,
  WORK_STATUSES,
  PAYMENT_STATUSES,
  createOrderSchema,
  updateOrderSchema,
  updateStatusSchema,
  listOrdersQuerySchema
};
