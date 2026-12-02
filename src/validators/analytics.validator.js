const Joi = require('joi');

const { isoDate } = require('./common');

const analyticsQuerySchema = Joi.object({
  start_date: isoDate,
  end_date: isoDate,
  source: Joi.string().valid('historical', 'operational', 'combined').default('combined'),
  period: Joi.string().valid('day', 'week', 'month').default('month')
});

module.exports = {
  analyticsQuerySchema
};
