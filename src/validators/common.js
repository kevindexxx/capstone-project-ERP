const Joi = require('joi');

function parseIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10) === value ? value : null;
}

const isoDate = Joi.string()
  .custom((value, helpers) => {
    if (!parseIsoDate(value)) {
      return helpers.error('any.invalid');
    }
    return value;
  })
  .messages({
    'string.base': '{{#label}} harus berupa tanggal.',
    'any.invalid': '{{#label}} harus berformat YYYY-MM-DD yang valid.'
  });

const optionalText = Joi.string().trim().max(2000).allow(null, '');

module.exports = {
  parseIsoDate,
  isoDate,
  optionalText
};
