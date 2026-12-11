const fs = require('node:fs');
const path = require('node:path');

const db = require('../src/config/database');

async function main() {
  const migrationsDir = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(migrationsDir)
    .filter((name) => name.toLowerCase().endsWith('.sql'))
    .sort();

  if (files.length === 0) {
    console.log('[migrate] Tidak ada file migrasi.');
    return;
  }

  for (const name of files) {
    const file = path.join(migrationsDir, name);
    const sql = fs.readFileSync(file, 'utf8');
    await db.query(sql);
    console.log(`[migrate] OK: ${name}`);
  }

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
