const masterProductsService = require('../services/masterProducts.service');
const parseId = require('../utils/parseId');
const { success } = require('../utils/response');

async function list(req, res) {
  const products = await masterProductsService.listProducts(req.query);
  return success(res, {
    message: 'Daftar master produk berhasil diambil.',
    data: products
  });
}

async function create(req, res) {
  const product = await masterProductsService.createProduct(req.body);
  return success(res, {
    message: 'Master produk berhasil disimpan.',
    data: product,
    statusCode: 201
  });
}

async function update(req, res) {
  const product = await masterProductsService.updateProduct(parseId(req.params.id), req.body);
  return success(res, {
    message: 'Master produk berhasil diperbarui.',
    data: product
  });
}

async function remove(req, res) {
  const product = await masterProductsService.deactivateProduct(parseId(req.params.id));
  return success(res, {
    message: 'Master produk berhasil dinonaktifkan.',
    data: product
  });
}

module.exports = {
  list,
  create,
  update,
  remove
};
