const Joi = require('joi');

const EXPENSE_CATEGORIES = [
  'Bahan Baku',
  'Sablon & Tinta',
  'Operasional',
  'Gaji & Upah',
  'Pengiriman',
  'Peralatan',
  'Lainnya'
];

const PAYMENT_METHODS = ['Transfer', 'Cash', 'Lainnya'];
const TREND_PERIODS = ['day', 'week', 'month'];

const dateString = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).messages({
  'string.pattern.base': 'Format tanggal harus YYYY-MM-DD.'
});

const summaryQuerySchema = Joi.object({
  start_date: dateString,
  end_date: dateString
}).and('start_date', 'end_date').messages({
  'object.and': 'start_date dan end_date harus diisi bersamaan.'
});

const cashflowTrendQuerySchema = Joi.object({
  period: Joi.string().valid(...TREND_PERIODS).default('day').messages({
    'any.only': 'Period harus salah satu dari: day, week, month.'
  }),
  start_date: dateString,
  end_date: dateString
}).and('start_date', 'end_date').messages({
  'object.and': 'start_date dan end_date harus diisi bersamaan.'
});

const openingBalanceSchema = Joi.object({
  opening_balance: Joi.number().min(0).precision(2).required().messages({
    'any.required': 'Saldo awal wajib diisi.',
    'number.base': 'Saldo awal harus berupa angka.',
    'number.min': 'Saldo awal tidak boleh negatif.'
  }),
  effective_date: dateString.required().messages({
    'any.required': 'Tanggal efektif wajib diisi.'
  }),
  notes: Joi.string().trim().max(1000).allow('', null).messages({
    'string.max': 'Catatan maksimal 1000 karakter.'
  })
});

const listExpensesQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  search: Joi.string().trim().max(150).allow(''),
  category: Joi.string().valid(...EXPENSE_CATEGORIES),
  payment_method: Joi.string().valid(...PAYMENT_METHODS),
  start_date: dateString,
  end_date: dateString
}).and('start_date', 'end_date').messages({
  'object.and': 'start_date dan end_date harus diisi bersamaan.'
});

const createExpenseSchema = Joi.object({
  expense_date: dateString.required().messages({
    'any.required': 'Tanggal pengeluaran wajib diisi.'
  }),
  category: Joi.string().valid(...EXPENSE_CATEGORIES).required().messages({
    'any.required': 'Kategori wajib diisi.',
    'any.only': `Kategori harus salah satu dari: ${EXPENSE_CATEGORIES.join(', ')}.`
  }),
  description: Joi.string().trim().min(3).max(150).required().messages({
    'any.required': 'Deskripsi wajib diisi.',
    'string.min': 'Deskripsi minimal 3 karakter.',
    'string.max': 'Deskripsi maksimal 150 karakter.'
  }),
  amount: Joi.number().greater(0).precision(2).required().messages({
    'any.required': 'Nominal wajib diisi.',
    'number.base': 'Nominal harus berupa angka.',
    'number.greater': 'Nominal harus lebih dari 0.'
  }),
  payment_method: Joi.string().valid(...PAYMENT_METHODS).required().messages({
    'any.required': 'Metode pembayaran wajib diisi.',
    'any.only': `Metode pembayaran harus salah satu dari: ${PAYMENT_METHODS.join(', ')}.`
  }),
  notes: Joi.string().trim().max(1000).allow('', null).messages({
    'string.max': 'Catatan maksimal 1000 karakter.'
  })
});

const updateExpenseSchema = Joi.object({
  expense_date: dateString,
  category: Joi.string().valid(...EXPENSE_CATEGORIES).messages({
    'any.only': `Kategori harus salah satu dari: ${EXPENSE_CATEGORIES.join(', ')}.`
  }),
  description: Joi.string().trim().min(3).max(150).messages({
    'string.min': 'Deskripsi minimal 3 karakter.',
    'string.max': 'Deskripsi maksimal 150 karakter.'
  }),
  amount: Joi.number().greater(0).precision(2).messages({
    'number.base': 'Nominal harus berupa angka.',
    'number.greater': 'Nominal harus lebih dari 0.'
  }),
  payment_method: Joi.string().valid(...PAYMENT_METHODS).messages({
    'any.only': `Metode pembayaran harus salah satu dari: ${PAYMENT_METHODS.join(', ')}.`
  }),
  notes: Joi.string().trim().max(1000).allow('', null).messages({
    'string.max': 'Catatan maksimal 1000 karakter.'
  })
}).min(1).messages({
  'object.min': 'Minimal satu field harus diubah.'
});

module.exports = {
  EXPENSE_CATEGORIES,
  PAYMENT_METHODS,
  TREND_PERIODS,
  summaryQuerySchema,
  cashflowTrendQuerySchema,
  openingBalanceSchema,
  listExpensesQuerySchema,
  createExpenseSchema,
  updateExpenseSchema
};
