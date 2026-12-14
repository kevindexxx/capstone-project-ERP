const Joi = require('joi');

const { isoDate } = require('./common');

const analyticsQuerySchema = Joi.object({
  start_date: isoDate,
  end_date: isoDate,
  source: Joi.string().valid('historical', 'operational', 'combined').default('combined'),
  period: Joi.string().valid('day', 'week', 'month').default('month')
});

const exportAnalyticsQuerySchema = Joi.object({
  start_date: isoDate,
  end_date: isoDate,
  source: Joi.string().valid('historical', 'operational', 'combined').default('combined'),
  format: Joi.string().lowercase().valid('csv', 'xlsx').default('csv')
});

module.exports = {
  analyticsQuerySchema,
  exportAnalyticsQuerySchema
};
