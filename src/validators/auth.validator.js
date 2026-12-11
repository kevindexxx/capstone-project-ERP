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

module.exports = {
  loginSchema
};
