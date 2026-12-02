const Joi = require('joi');

const { isoDate } = require('./common');

const extractOrderSchema = Joi.object({
  raw_text: Joi.string().trim().min(10).max(10000).required().messages({
    'any.required': 'Teks pesanan wajib diisi.',
    'string.min': 'Teks pesanan minimal 10 karakter.'
  })
});

const nullableString = Joi.string().allow(null, '');
const nullableNumber = Joi.number().allow(null);

const aiItemSchema = Joi.object({
  product_type: nullableString,
  material_source: nullableString,
  quantity: Joi.number().integer().min(0).allow(null),
  unit_price: nullableNumber,
  size_breakdown: Joi.object()
    .pattern(Joi.string(), Joi.number().integer().min(0))
    .allow(null),
  item_notes: nullableString
});

/**
 * Schema ini dipakai untuk memvalidasi output layanan AI sebelum diteruskan
 * ke frontend. Field yang tidak ditemukan harus bernilai null (bukan dibuat-buat).
 */
const aiExtractionOutputSchema = Joi.object({
  customer_name: nullableString,
  customer_contact: nullableString,
  customer_segment: nullableString,
  items: Joi.array().items(aiItemSchema).allow(null),
  deadline_date: isoDate.allow(null),
  missing_fields: Joi.array().items(Joi.string()).default([]),
  needs_review: Joi.boolean().default(true)
}).unknown(false);

const listAiLogsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string().valid('success', 'partial', 'failed')
});

module.exports = {
  extractOrderSchema,
  aiExtractionOutputSchema,
  listAiLogsQuerySchema
};
