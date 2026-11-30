const bcrypt = require('bcrypt');

const env = require('../../src/config/environment');
const db = require('../../src/config/database');

async function main() {
  const passwordHash = await bcrypt.hash(env.SEED_ADMIN_PASSWORD, 12);

  await db.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name,
           password_hash = EXCLUDED.password_hash,
           updated_at = NOW()`,
    [env.SEED_ADMIN_NAME, env.SEED_ADMIN_EMAIL, passwordHash]
  );

  console.log(`[seed] Admin ${env.SEED_ADMIN_EMAIL} siap digunakan.`);
}

main()
  .catch((error) => {
    console.error('[seed] Gagal membuat admin:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
