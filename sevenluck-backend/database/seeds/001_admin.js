const bcrypt = require('bcrypt');

const env = require('../../src/config/environment');
const db = require('../../src/config/database');

async function upsertUser({ name, email, password, role }) {
  const passwordHash = await bcrypt.hash(password, 12);

  await db.query(
    `INSERT INTO users (name, email, password_hash, role, is_active)
     VALUES ($1, $2, $3, $4, TRUE)
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name,
           password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role,
           is_active = TRUE,
           updated_at = NOW()`,
    [name, email, passwordHash, role]
  );
}

async function main() {
  await upsertUser({
    name: env.SEED_ADMIN_NAME,
    email: env.SEED_ADMIN_EMAIL,
    password: env.SEED_ADMIN_PASSWORD,
    role: 'admin'
  });
  console.log(`[seed] Admin ${env.SEED_ADMIN_EMAIL} siap digunakan.`);

  await upsertUser({
    name: env.SEED_SUPERADMIN_NAME,
    email: env.SEED_SUPERADMIN_EMAIL,
    password: env.SEED_SUPERADMIN_PASSWORD,
    role: 'superadmin'
  });
  console.log(`[seed] Superadmin ${env.SEED_SUPERADMIN_EMAIL} siap digunakan.`);
}

main()
  .catch((error) => {
    console.error('[seed] Gagal membuat akun admin:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
