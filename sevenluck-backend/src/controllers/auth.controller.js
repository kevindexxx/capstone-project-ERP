const authService = require('../services/auth.service');
const { success, noContent } = require('../utils/response');

async function login(req, res) {
  const result = await authService.login(req.body.email, req.body.password);
  return success(res, {
    message: 'Login berhasil.',
    data: result
  });
}

async function logout(req, res) {
  // JWT bersifat stateless; frontend wajib menghapus token dari penyimpanan lokal.
  return noContent(res);
}

async function me(req, res) {
  const user = await authService.getMe(req.user.id);
  return success(res, {
    message: 'Data pengguna aktif berhasil diambil.',
    data: user
  });
}

async function forgotPassword(req, res) {
  const result = await authService.forgotPassword(req.body.email);
  return success(res, {
    message: result.message,
    data: null
  });
}

async function resetPassword(req, res) {
  await authService.resetPassword(req.body.token, req.body.new_password);
  return success(res, {
    message: 'Password berhasil direset. Silakan login dengan password baru.',
    data: null
  });
}

module.exports = {
  login,
  logout,
  me,
  forgotPassword,
  resetPassword
};
