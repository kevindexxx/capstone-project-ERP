const usersService = require('../services/users.service');
const parseId = require('../utils/parseId');
const { success } = require('../utils/response');

async function list(req, res) {
  const users = await usersService.listUsers(req.query);
  return success(res, {
    message: 'Daftar pengguna berhasil diambil.',
    data: users
  });
}

async function create(req, res) {
  const user = await usersService.createUser(req.body);
  return success(res, {
    message: 'Pengguna berhasil dibuat.',
    data: user,
    statusCode: 201
  });
}

async function update(req, res) {
  const user = await usersService.updateUser(parseId(req.params.id), req.body, req.user);
  return success(res, {
    message: 'Pengguna berhasil diperbarui.',
    data: user
  });
}

async function resetPassword(req, res) {
  const user = await usersService.resetUserPassword(parseId(req.params.id), req.body.new_password);
  return success(res, {
    message: 'Password pengguna berhasil direset.',
    data: user
  });
}

module.exports = {
  list,
  create,
  update,
  resetPassword
};
