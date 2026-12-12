const Joi = require('joi');

const createMasterProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).required().messages({
    'any.required': 'Nama produk wajib diisi.',
    'string.min': 'Nama produk minimal 2 karakter.',
    'string.max': 'Nama produk maksimal 80 karakter.'
  }),
  default_price: Joi.number().min(0).precision(2).default(0).messages({
    'number.base': 'Harga default harus berupa angka.',
    'number.min': 'Harga default tidak boleh negatif.'
  }),
  category: Joi.string().trim().max(50).allow(null, '').messages({
    'string.max': 'Kategori maksimal 50 karakter.'
  })
});

const updateMasterProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).messages({
    'string.min': 'Nama produk minimal 2 karakter.',
    'string.max': 'Nama produk maksimal 80 karakter.'
  }),
  default_price: Joi.number().min(0).precision(2).messages({
    'number.base': 'Harga default harus berupa angka.',
    'number.min': 'Harga default tidak boleh negatif.'
  }),
  category: Joi.string().trim().max(50).allow(null, '').messages({
    'string.max': 'Kategori maksimal 50 karakter.'
  }),
  is_active: Joi.boolean().messages({
    'boolean.base': 'Status aktif harus berupa boolean.'
  })
}).min(1).messages({
  'object.min': 'Minimal satu field harus diubah.'
});

const listMasterProductsQuerySchema = Joi.object({
  search: Joi.string().trim().max(120).allow(''),
  include_inactive: Joi.boolean().default(false)
});

module.exports = {
  createMasterProductSchema,
  updateMasterProductSchema,
  listMasterProductsQuerySchema
};
