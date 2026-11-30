function success(res, { message = 'Berhasil.', data = null, meta = null, statusCode = 200 } = {}) {
  return res.status(statusCode).json({
    status: 'success',
    message,
    data,
    meta
  });
}

function noContent(res) {
  return res.status(204).send();
}

function error(res, { statusCode = 500, code = 'INTERNAL_SERVER_ERROR', message = 'Terjadi kesalahan pada server.', errors = null, meta = null } = {}) {
  const body = {
    status: 'error',
    code,
    message
  };

  if (errors !== null) body.errors = errors;
  if (meta !== null) body.meta = meta;

  return res.status(statusCode).json(body);
}

module.exports = {
  success,
  noContent,
  error
};
