const db = require('../config/database');

async function createLog(client, {
  extractedJson = null,
  modelUsed = null,
  status = 'failed',
  errorMessage = null,
  latencyMs = null
} = {}) {
  const result = await client.query(
    `INSERT INTO ai_extraction_logs (
      extracted_json, model_used, status, error_message, latency_ms, is_applied_to_order
    ) VALUES ($1::jsonb, $2, $3, $4, $5, FALSE)
    RETURNING *`,
    [
      extractedJson ? JSON.stringify(extractedJson) : null,
      modelUsed,
      status,
      errorMessage,
      latencyMs
    ]
  );
  return result.rows[0];
}

async function markApplied(client, logId) {
  const result = await client.query(
    `UPDATE ai_extraction_logs
     SET is_applied_to_order = TRUE
     WHERE id = $1
     RETURNING *`,
    [logId]
  );
  return result.rows[0] || null;
}

async function findLogs(filters = {}) {
  const params = [];
  const where = [];

  if (filters.status) {
    params.push(filters.status);
    where.push(`status = $${params.length}`);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const countResult = await db.query(
    `SELECT COUNT(*)::int AS total FROM ai_extraction_logs ${whereSql}`,
    params
  );

  params.push(filters.limit);
  const limitIndex = params.length;
  params.push((filters.page - 1) * filters.limit);
  const offsetIndex = params.length;

  const dataResult = await db.query(
    `SELECT * FROM ai_extraction_logs ${whereSql}
     ORDER BY created_at DESC, id DESC
     LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
    params
  );

  return { rows: dataResult.rows, total: countResult.rows[0].total };
}

async function findLogById(id) {
  const result = await db.query(
    'SELECT * FROM ai_extraction_logs WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
}

module.exports = {
  createLog,
  markApplied,
  findLogs,
  findLogById
};
