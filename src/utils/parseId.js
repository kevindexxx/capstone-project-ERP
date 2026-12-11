const AppError = require('./AppError');

function parseId(value, fieldName = 'id') {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.badRequest(`${fieldName} harus berupa bilangan bulat positif.`, [
      { field: fieldName, message: `${fieldName} tidak valid.` }
    ]);
  }
  return id;
}

module.exports = parseId;
