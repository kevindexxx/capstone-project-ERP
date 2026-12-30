require('dotenv').config();

const Joi = require('joi');

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';
const isTest = nodeEnv === 'test';

const source = { ...process.env, NODE_ENV: nodeEnv };

if (isTest && !source.DATABASE_URL) {
  source.DATABASE_URL = 'postgresql://test:test@127.0.0.1:5432/sevenluck_test';
}

if (!isProduction && !source.JWT_SECRET) {
  source.JWT_SECRET = 'dev_only_secret_change_me_please';
}

const schema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().port().default(5000),
  DATABASE_URL: Joi.string()
    .uri({ scheme: ['postgres', 'postgresql'] })
    .required()
    .messages({
      'any.required': 'DATABASE_URL wajib diisi.',
      'string.uri': 'DATABASE_URL harus berupa URL PostgreSQL yang valid.'
    }),
  DB_SSL: Joi.boolean().default(false),
  JWT_SECRET: Joi.string()
    .min(isProduction ? 32 : 8)
    .required()
    .messages({
      'any.required': 'JWT_SECRET wajib diisi.',
      'string.min': 'JWT_SECRET minimal 8 karakter (32 karakter untuk production).'
    }),
  JWT_EXPIRES_IN: Joi.string().default('7d'),
  FRONTEND_URL: Joi.string()
    .custom((value, helpers) => {
      const origins = value.split(',').map((item) => item.trim()).filter(Boolean);
      if (origins.length === 0) return helpers.error('any.invalid');

      for (const origin of origins) {
        const { error } = Joi.string().uri({ scheme: ['http', 'https'] }).validate(origin);
        if (error) {
          return helpers.message('FRONTEND_URL harus berupa daftar URL http/https yang dipisah koma.');
        }
      }
      return value;
    })
    .default('http://localhost:5173')
    .messages({
      'any.invalid': 'FRONTEND_URL minimal satu URL http/https.'
    }),
  AI_SERVICE_URL: Joi.string().uri({ scheme: ['http', 'https'] }).allow('').default(''),
  AI_API_KEY: Joi.string().allow('').default(''),
  AI_TIMEOUT_MS: Joi.number().integer().min(1000).max(60000).default(8000),
  STRICT_DP_50_PERCENT: Joi.boolean().default(false),
  BUSINESS_NAME: Joi.string().default('Sevenluck Apparel'),
  BUSINESS_CONTACT: Joi.string().allow('').default(''),
  BUSINESS_ADDRESS: Joi.string().allow('').default(''),
  SEED_ADMIN_NAME: Joi.string().default('Administrator'),
  SEED_ADMIN_EMAIL: Joi.string().email().default('admin@sevenluck.com'),
  SEED_ADMIN_PASSWORD: Joi.string().min(6).default('admin123'),
  SEED_SUPERADMIN_NAME: Joi.string().default('Super Administrator'),
  SEED_SUPERADMIN_EMAIL: Joi.string().email().default('superadmin@sevenluck.com'),
  SEED_SUPERADMIN_PASSWORD: Joi.string().min(6).default('superadmin123'),
  MAIL_PROVIDER: Joi.string().valid('smtp', 'resend', 'none').default('smtp'),
  SMTP_HOST: Joi.string().allow('').default(''),
  SMTP_PORT: Joi.number().port().default(587),
  SMTP_USER: Joi.string().allow('').default(''),
  SMTP_PASS: Joi.string().allow('').default(''),
  MAIL_FROM: Joi.string().default('Sevenluck ERP <no-reply@sevenluck.com>'),
  RESEND_API_KEY: Joi.string().allow('').default(''),
  PASSWORD_RESET_EXPIRES_MINUTES: Joi.number().integer().min(1).max(1440).default(30),
  APP_FRONTEND_BASE_URL: Joi.string().uri({ scheme: ['http', 'https'] }).default('http://localhost:5173')
}).unknown(true);

const { error, value } = schema.validate(source, { abortEarly: false });

if (error) {
  const details = error.details.map((item) => `- ${item.message}`).join('\n');
  throw new Error(`Konfigurasi environment tidak valid:\n${details}`);
}

module.exports = Object.freeze(value);
