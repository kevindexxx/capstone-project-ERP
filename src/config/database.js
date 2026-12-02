const { Pool } = require('pg');
const env = require('./environment');

let pool;

if (!global._pgPool) {
  global._pgPool = new Pool({
    connectionString: env.DATABASE_URL,
    ssl: env.DB_SSL ? { rejectUnauthorized: false } : false, // undefined diubah ke false agar lebih eksplisit
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000
  });

  global._pgPool.on('error', (error) => {
    console.error('[database] Koneksi idle pool mengalami error:', error.message);
  });
}

pool = global._pgPool;

async function query(text, params) {
  return pool.query(text, params);
}

async function getClient() {
  return pool.connect();
}

async function transaction(callback) {
  const client = await getClient();

  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function healthCheck() {
  const result = await query('SELECT 1 AS ok');
  return result.rows[0].ok === 1;
}

async function close() {
  await pool.end();
}

module.exports = {
  pool,
  query,
  getClient,
  transaction,
  healthCheck,
  close
};