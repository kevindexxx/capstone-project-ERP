const Joi = require('joi');

const { isoDate, optionalText } = require('./common');

const PAYMENT_TYPES = ['DP', 'Pelunasan', 'Lainnya'];
const PAYMENT_METHODS = ['Transfer', 'Cash', 'Lainnya'];
const PAYMENT_STATUSES = ['Pending', 'Confirmed', 'Rejected'];

const createPaymentSchema = Joi.object({
  payment_type: Joi.string().valid(...PAYMENT_TYPES).required(),
  amount: Joi.number().positive().precision(2).required().messages({
    'number.positive': 'Nominal pembayaran harus lebih besar dari nol.'
  }),
  payment_date: isoDate.default(() => new Date().toISOString().slice(0, 10)),
  payment_method: Joi.string().valid(...PAYMENT_METHODS).required(),
  notes: optionalText
});

const updatePaymentStatusSchema = Joi.object({
  payment_status: Joi.string().valid(...PAYMENT_STATUSES).required(),
  notes: Joi.string().trim().max(500).allow(null, '')
});

const listPaymentsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  order_id: Joi.number().integer().positive(),
  payment_status: Joi.string().valid(...PAYMENT_STATUSES),
  payment_type: Joi.string().valid(...PAYMENT_TYPES),
  start_date: isoDate,
  end_date: isoDate
});

module.exports = {
  PAYMENT_TYPES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  createPaymentSchema,
  updatePaymentStatusSchema,
  listPaymentsQuerySchema
};
