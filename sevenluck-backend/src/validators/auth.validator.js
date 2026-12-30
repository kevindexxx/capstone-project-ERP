const Joi = require('joi');

const loginSchema = Joi.object({
  email: Joi.string().email().trim().lowercase().required().messages({
    'any.required': 'Email wajib diisi.',
    'string.email': 'Format email tidak valid.'
  }),
  password: Joi.string().min(6).required().messages({
    'any.required': 'Password wajib diisi.',
    'string.min': 'Password minimal 6 karakter.'
  })
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().trim().lowercase().required().messages({
    'any.required': 'Email wajib diisi.',
    'string.email': 'Format email tidak valid.'
  })
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().trim().min(16).max(256).required().messages({
    'any.required': 'Token reset password wajib diisi.',
    'string.min': 'Token reset password tidak valid.',
    'string.max': 'Token reset password tidak valid.'
  }),
  new_password: Joi.string().min(6).required().messages({
    'any.required': 'Password baru wajib diisi.',
    'string.min': 'Password baru minimal 6 karakter.'
  })
});

module.exports = {
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema
};
