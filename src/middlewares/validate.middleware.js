const AppError = require('../utils/AppError');

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source] || {}, {
      abortEarly: false,
      stripUnknown: true,
      convert: true
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.') || source,
        message: detail.message.replace(/^"[^"]+"\s/, '')
      }));

      return next(
        AppError.badRequest('Data yang dikirim tidak valid.', errors, 'VALIDATION_ERROR')
      );
    }

    req[source] = value;
    return next();
  };
}

module.exports = validate;
