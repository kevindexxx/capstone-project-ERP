const db = require('../config/database');

const SORT_MAP = {
  order_date_desc: 'o.order_date DESC, o.id DESC',
  order_date_asc: 'o.order_date ASC, o.id ASC',
  deadline_asc: 'o.deadline_date ASC, o.id ASC',
  deadline_desc: 'o.deadline_date DESC, o.id DESC',
  total_amount_desc: 'o.total_amount DESC, o.id DESC',
  total_amount_asc: 'o.total_amount ASC, o.id ASC'
};

const PAID_EXPRESSION = `COALESCE((
  SELECT SUM(p.amount)
  FROM payments p
  WHERE p.order_id = o.id AND p.payment_status = 'Confirmed'
), 0)`;

const PAYMENT_STATUS_EXPRESSION = `CASE
  WHEN ${PAID_EXPRESSION} = 0 THEN 'Belum Bayar'
  WHEN ${PAID_EXPRESSION} < o.total_amount THEN 'DP'
  ELSE 'Lunas'
END`;

const DETAIL_COLUMNS = `
  o.*,
  ${PAID_EXPRESSION} AS paid_amount,
  ${PAYMENT_STATUS_EXPRESSION} AS payment_status,
  (SELECT COALESCE(SUM(i.quantity), 0) FROM order_items i WHERE i.order_id = o.id) AS total_quantity,
  (SELECT STRING_AGG(DISTINCT i.product_type, ', ') FROM order_items i WHERE i.order_id = o.id) AS product_summary
`;

async function createOrder(client, payload, userId, totalAmount, orderCode) {
  const result = await client.query(
    `INSERT INTO orders (
      order_code,
      user_id,
      customer_name,
      customer_contact,
      customer_segment,
      order_channel,
      order_date,
      deadline_date,
      delivery_method,
      work_status,
      total_amount,
      notes,
      source_ai_log_id,
      mockup_urls
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'Baru', $10, $11, $12, $13::jsonb)
    RETURNING *`,
    [
      orderCode,
      userId,
      payload.customer_name,
      payload.customer_contact,
      payload.customer_segment || null,
      payload.order_channel,
      payload.order_date,
      payload.deadline_date,
      payload.delivery_method,
      totalAmount,
      payload.notes || null,
      payload.source_ai_log_id || null,
      JSON.stringify(Array.isArray(payload.mockup_urls) ? payload.mockup_urls : [])
    ]
  );

  return result.rows[0];
}

async function createOrderItems(client, orderId, items) {
  const created = [];

  for (const item of items) {
    const subtotal = Math.round((Number(item.quantity) * Number(item.unit_price) + Number.EPSILON) * 100) / 100;
    const result = await client.query(
      `INSERT INTO order_items (
        order_id, product_type, material_source, quantity, unit_price,
        subtotal, color, size_breakdown, item_notes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)
      RETURNING *`,
      [
        orderId,
        item.product_type,
        item.material_source,
        item.quantity,
        item.unit_price,
        subtotal,
        item.color || null,
        item.size_breakdown ? JSON.stringify(item.size_breakdown) : null,
        item.item_notes || null
      ]
    );
    created.push(result.rows[0]);
  }

  return created;
}

async function createStatusHistory(client, orderId, userId, oldStatus, newStatus, notes) {
  const result = await client.query(
    `INSERT INTO order_status_history (order_id, user_id, old_status, new_status, notes)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [orderId, userId, oldStatus, newStatus, notes || null]
  );
  return result.rows[0];
}

async function findOrders(filters = {}) {
  const params = [];
  const where = ['o.deleted_at IS NULL'];

  if (filters.search) {
    params.push(`%${filters.search}%`);
    const index = params.length;
    where.push(`(
      o.order_code ILIKE $${index}
      OR o.customer_name ILIKE $${index}
      OR o.customer_contact ILIKE $${index}
    )`);
  }

  if (filters.work_status) {
    params.push(filters.work_status);
    where.push(`o.work_status = $${params.length}`);
  }

  if (filters.payment_status) {
    params.push(filters.payment_status);
    where.push(`${PAYMENT_STATUS_EXPRESSION} = $${params.length}`);
  }

  if (filters.order_channel) {
    params.push(filters.order_channel);
    where.push(`o.order_channel = $${params.length}`);
  }

  if (filters.start_date) {
    params.push(filters.start_date);
    where.push(`o.order_date >= $${params.length}`);
  }

  if (filters.end_date) {
    params.push(filters.end_date);
    where.push(`o.order_date <= $${params.length}`);
  }

  if (filters.deadline_start) {
    params.push(filters.deadline_start);
    where.push(`o.deadline_date >= $${params.length}`);
  }

  if (filters.deadline_end) {
    params.push(filters.deadline_end);
    where.push(`o.deadline_date <= $${params.length}`);
  }

  const whereSql = where.join(' AND ');
  const countResult = await db.query(
    `SELECT COUNT(*)::int AS total FROM orders o WHERE ${whereSql}`,
    params
  );

  const sortSql = SORT_MAP[filters.sort] || SORT_MAP.order_date_desc;
  params.push(filters.limit);
  const limitIndex = params.length;
  params.push((filters.page - 1) * filters.limit);
  const offsetIndex = params.length;

  const dataResult = await db.query(
    `SELECT ${DETAIL_COLUMNS}
     FROM orders o
     WHERE ${whereSql}
     ORDER BY ${sortSql}
     LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
    params
  );

  return {
    rows: dataResult.rows,
    total: countResult.rows[0].total
  };
}

async function findOrderById(id, options = {}) {
  const result = await db.query(
    `SELECT ${DETAIL_COLUMNS} FROM orders o
     WHERE o.id = $1 ${options.includeDeleted ? '' : 'AND o.deleted_at IS NULL'}`,
    [id]
  );
  return result.rows[0] || null;
}

async function findOrderItems(orderId, client = db) {
  const result = await client.query(
    `SELECT * FROM order_items WHERE order_id = $1 ORDER BY id ASC`,
    [orderId]
  );
  return result.rows;
}

async function findStatusHistory(orderId, client = db) {
  const result = await client.query(
    `SELECT h.*, u.name AS user_name
     FROM order_status_history h
     JOIN users u ON u.id = h.user_id
     WHERE h.order_id = $1
     ORDER BY h.created_at ASC, h.id ASC`,
    [orderId]
  );
  return result.rows;
}

async function updateOrder(client, id, payload, totalAmount) {
  const mockupProvided = Object.prototype.hasOwnProperty.call(payload, 'mockup_urls');
  const mockupValue = mockupProvided
    ? JSON.stringify(Array.isArray(payload.mockup_urls) ? payload.mockup_urls : [])
    : null;

  const fields = [
    'customer_name = COALESCE($2, customer_name)',
    'customer_contact = COALESCE($3, customer_contact)',
    'customer_segment = COALESCE($4, customer_segment)',
    'order_channel = COALESCE($5, order_channel)',
    'order_date = COALESCE($6, order_date)',
    'deadline_date = COALESCE($7, deadline_date)',
    'delivery_method = COALESCE($8, delivery_method)',
    'notes = COALESCE($9, notes)',
    'total_amount = $10',
    'mockup_urls = CASE WHEN $11::boolean THEN $12::jsonb ELSE mockup_urls END'
  ];

  const result = await client.query(
    `UPDATE orders SET ${fields.join(', ')} WHERE id = $1 RETURNING *`,
    [
      id,
      payload.customer_name || null,
      payload.customer_contact || null,
      payload.customer_segment || null,
      payload.order_channel || null,
      payload.order_date || null,
      payload.deadline_date || null,
      payload.delivery_method || null,
      payload.notes || null,
      totalAmount,
      mockupProvided,
      mockupValue
    ]
  );
  return result.rows[0];
}

async function deleteOrderItems(client, orderId) {
  await client.query('DELETE FROM order_items WHERE order_id = $1', [orderId]);
}

async function updateWorkStatus(client, id, workStatus) {
  const result = await client.query(
    `UPDATE orders SET work_status = $2 WHERE id = $1 RETURNING *`,
    [id, workStatus]
  );
  return result.rows[0];
}

async function softDelete(client, id) {
  const result = await client.query(
    `UPDATE orders SET deleted_at = NOW() WHERE id = $1 AND deleted_at IS NULL RETURNING id`,
    [id]
  );
  return result.rowCount > 0;
}

module.exports = {
  SORT_MAP,
  createOrder,
  createOrderItems,
  createStatusHistory,
  findOrders,
  findOrderById,
  findOrderItems,
  findStatusHistory,
  updateOrder,
  deleteOrderItems,
  updateWorkStatus,
  softDelete
};
