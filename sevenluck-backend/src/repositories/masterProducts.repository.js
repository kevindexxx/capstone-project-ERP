const db = require('../config/database');

const PRODUCT_COLUMNS = 'id, name, default_price, category, is_active, created_at, updated_at';

async function findProducts(filters = {}) {
  const params = [];
  const where = [];

  if (!filters.include_inactive) {
    where.push('is_active = TRUE');
  }

  if (filters.search) {
    params.push(`%${filters.search}%`);
    const index = params.length;
    where.push(`(name ILIKE $${index} OR category ILIKE $${index})`);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const result = await db.query(
    `SELECT ${PRODUCT_COLUMNS}
     FROM master_products
     ${whereSql}
     ORDER BY LOWER(name) ASC, id ASC`,
    params
  );

  return result.rows;
}

async function findProductById(id) {
  const result = await db.query(
    `SELECT ${PRODUCT_COLUMNS} FROM master_products WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function findProductByName(name) {
  const result = await db.query(
    `SELECT ${PRODUCT_COLUMNS}
     FROM master_products
     WHERE LOWER(TRIM(name)) = LOWER(TRIM($1))`,
    [name]
  );
  return result.rows[0] || null;
}

async function createProduct(payload) {
  const result = await db.query(
    `INSERT INTO master_products (name, default_price, category)
     VALUES ($1, $2, $3)
     RETURNING ${PRODUCT_COLUMNS}`,
    [payload.name, payload.default_price, payload.category || null]
  );
  return result.rows[0];
}

async function updateProduct(id, payload) {
  const categoryProvided = Object.prototype.hasOwnProperty.call(payload, 'category');

  const result = await db.query(
    `UPDATE master_products
     SET name = COALESCE($2, name),
         default_price = COALESCE($3, default_price),
         category = CASE WHEN $4::boolean THEN $5 ELSE category END,
         is_active = COALESCE($6, is_active),
         updated_at = NOW()
     WHERE id = $1
     RETURNING ${PRODUCT_COLUMNS}`,
    [
      id,
      payload.name === undefined ? null : payload.name,
      payload.default_price === undefined ? null : payload.default_price,
      categoryProvided,
      categoryProvided ? (payload.category || null) : null,
      payload.is_active === undefined ? null : payload.is_active
    ]
  );
  return result.rows[0] || null;
}

async function deactivateProduct(id) {
  const result = await db.query(
    `UPDATE master_products
     SET is_active = FALSE,
         updated_at = NOW()
     WHERE id = $1
     RETURNING ${PRODUCT_COLUMNS}`,
    [id]
  );
  return result.rows[0] || null;
}

module.exports = {
  findProducts,
  findProductById,
  findProductByName,
  createProduct,
  updateProduct,
  deactivateProduct
};
