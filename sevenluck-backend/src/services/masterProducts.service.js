const masterProductsRepository = require('../repositories/masterProducts.repository');
const AppError = require('../utils/AppError');

function mapProduct(row) {
  if (!row) return null;
  return {
    ...row,
    id: Number(row.id),
    default_price: Number(row.default_price),
    is_active: row.is_active !== false
  };
}

async function listProducts(filters) {
  const products = await masterProductsRepository.findProducts(filters);
  return products.map(mapProduct);
}

async function createProduct(payload) {
  const existing = await masterProductsRepository.findProductByName(payload.name);

  if (existing) {
    if (existing.is_active) {
      throw AppError.conflict('Produk dengan nama tersebut sudah ada.');
    }

    const reactivated = await masterProductsRepository.updateProduct(existing.id, {
      ...payload,
      is_active: true
    });
    return mapProduct(reactivated);
  }

  const created = await masterProductsRepository.createProduct(payload);
  return mapProduct(created);
}

async function updateProduct(id, payload) {
  const existing = await masterProductsRepository.findProductById(id);
  if (!existing) throw AppError.notFound('Produk tidak ditemukan.');

  if (payload.name) {
    const duplicate = await masterProductsRepository.findProductByName(payload.name);
    if (duplicate && Number(duplicate.id) !== Number(id)) {
      throw AppError.conflict('Produk dengan nama tersebut sudah ada.');
    }
  }

  const updated = await masterProductsRepository.updateProduct(id, payload);
  return mapProduct(updated);
}

async function deactivateProduct(id) {
  const existing = await masterProductsRepository.findProductById(id);
  if (!existing) throw AppError.notFound('Produk tidak ditemukan.');

  const deactivated = await masterProductsRepository.deactivateProduct(id);
  return mapProduct(deactivated);
}

module.exports = {
  mapProduct,
  listProducts,
  createProduct,
  updateProduct,
  deactivateProduct
};
