const db = require('../config/database');

async function createPayment(client, orderId, payload) {
  const result = await client.query(
    `INSERT INTO payments (
      order_id, payment_type, amount, payment_date, payment_method, payment_status, notes
    ) VALUES ($1, $2, $3, $4, $5, 'Pending', $6)
    RETURNING *`,
    [
      orderId,
      payload.payment_type,
      payload.amount,
      payload.payment_date,
      payload.payment_method,
      payload.notes || null
    ]
  );
  return result.rows[0];
}

async function createStatusHistory(client, paymentId, userId, oldStatus, newStatus, notes) {
  const result = await client.query(
    `INSERT INTO payment_status_history (payment_id, changed_by, old_status, new_status, notes)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [paymentId, userId, oldStatus, newStatus, notes || null]
  );
  return result.rows[0];
}

async function findPaymentById(id, client = db, forUpdate = false) {
  const result = await client.query(
    `SELECT p.*, o.total_amount AS order_total_amount, o.order_code, o.customer_name
     FROM payments p
     JOIN orders o ON o.id = p.order_id
     WHERE p.id = $1 ${forUpdate ? 'FOR UPDATE OF p' : ''}`,
    [id]
  );
  return result.rows[0] || null;
}

async function findPaymentsByOrder(orderId, client = db) {
  const result = await client.query(
    `SELECT * FROM payments WHERE order_id = $1 ORDER BY payment_date ASC, id ASC`,
    [orderId]
  );
  return result.rows;
}

async function updatePaymentStatus(client, id, status) {
  const result = await client.query(
    `UPDATE payments SET payment_status = $2 WHERE id = $1 RETURNING *`,
    [id, status]
  );
  return result.rows[0];
}

async function findPayments(filters = {}) {
  const params = [];
  const where = ['o.deleted_at IS NULL'];

  if (filters.order_id) {
    params.push(filters.order_id);
    where.push(`p.order_id = $${params.length}`);
  }

  if (filters.payment_status) {
    params.push(filters.payment_status);
    where.push(`p.payment_status = $${params.length}`);
  }

  if (filters.payment_type) {
    params.push(filters.payment_type);
    where.push(`p.payment_type = $${params.length}`);
  }

  if (filters.start_date) {
    params.push(filters.start_date);
    where.push(`p.payment_date >= $${params.length}`);
  }

  if (filters.end_date) {
    params.push(filters.end_date);
    where.push(`p.payment_date <= $${params.length}`);
  }

  const whereSql = where.join(' AND ');
  const countResult = await db.query(
    `SELECT COUNT(*)::int AS total
     FROM payments p JOIN orders o ON o.id = p.order_id
     WHERE ${whereSql}`,
    params
  );

  params.push(filters.limit);
  const limitIndex = params.length;
  params.push((filters.page - 1) * filters.limit);
  const offsetIndex = params.length;

  const dataResult = await db.query(
    `SELECT p.*, o.order_code, o.customer_name
     FROM payments p JOIN orders o ON o.id = p.order_id
     WHERE ${whereSql}
     ORDER BY p.payment_date DESC, p.id DESC
     LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
    params
  );

  return {
    rows: dataResult.rows,
    total: countResult.rows[0].total
  };
}

async function findPaymentHistory(paymentId, client = db) {
  const result = await client.query(
    `SELECT h.*, u.name AS user_name
     FROM payment_status_history h
     JOIN users u ON u.id = h.changed_by
     WHERE h.payment_id = $1
     ORDER BY h.created_at ASC, h.id ASC`,
    [paymentId]
  );
  return result.rows;
}

module.exports = {
  createPayment,
  createStatusHistory,
  findPaymentById,
  findPaymentsByOrder,
  updatePaymentStatus,
  findPayments,
  findPaymentHistory
};
