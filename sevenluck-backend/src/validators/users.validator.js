const Joi = require('joi');

const ROLES = ['admin', 'superadmin'];

const createUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    'any.required': 'Nama wajib diisi.',
    'string.min': 'Nama minimal 2 karakter.',
    'string.max': 'Nama maksimal 100 karakter.'
  }),
  email: Joi.string().trim().lowercase().email().required().messages({
    'any.required': 'Email wajib diisi.',
    'string.email': 'Format email tidak valid.'
  }),
  password: Joi.string().min(6).required().messages({
    'any.required': 'Password wajib diisi.',
    'string.min': 'Password minimal 6 karakter.'
  }),
  role: Joi.string().valid(...ROLES).default('admin').messages({
    'any.only': 'Role harus salah satu dari: admin, superadmin.'
  })
});

const updateUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).messages({
    'string.min': 'Nama minimal 2 karakter.',
    'string.max': 'Nama maksimal 100 karakter.'
  }),
  role: Joi.string().valid(...ROLES).messages({
    'any.only': 'Role harus salah satu dari: admin, superadmin.'
  }),
  is_active: Joi.boolean().messages({
    'boolean.base': 'Status aktif harus berupa boolean.'
  })
}).min(1).messages({
  'object.min': 'Minimal satu field harus diubah.'
});

const listUsersQuerySchema = Joi.object({
  search: Joi.string().trim().max(120).allow(''),
  role: Joi.string().valid(...ROLES).messages({
    'any.only': 'Role harus salah satu dari: admin, superadmin.'
  })
});

const resetUserPasswordSchema = Joi.object({
  new_password: Joi.string().min(6).required().messages({
    'any.required': 'Password baru wajib diisi.',
    'string.min': 'Password baru minimal 6 karakter.'
  })
});

module.exports = {
  ROLES,
  createUserSchema,
  updateUserSchema,
  listUsersQuerySchema,
  resetUserPasswordSchema
};
