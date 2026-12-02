const fs = require('node:fs');
const path = require('node:path');

const db = require('../src/config/database');

async function main() {
  const file = path.join(__dirname, 'migrations', '001_init.sql');
  const sql = fs.readFileSync(file, 'utf8');

  await db.query(sql);
  console.log('[migrate] Skema database berhasil diterapkan.');
}

main()
  .catch((error) => {
    console.error('[migrate] Gagal menerapkan migrasi:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
