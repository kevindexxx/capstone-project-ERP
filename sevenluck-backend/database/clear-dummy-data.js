const bcrypt = require('bcrypt');

const db = require('../src/config/database');
const env = require('../src/config/environment');

// Urutan mengikuti dependensi foreign key. historical_sales (dataset DS tervalidasi)
// dan master_products (master data) sengaja dipertahankan.
const DUMMY_TABLES = [
  'uploaded_mockups',
  'payment_status_history',
  'order_status_history',
  'payments',
  'order_items',
  'orders',
  'ai_extraction_logs'
];

// Akun uji tambahan yang ikut dihapus selain akun seed admin & superadmin.
const EXTRA_USER_EMAILS = ['kevinfirmansyah653@gmail.com'];

const args = process.argv.slice(2);
const isConfirmed = args.includes('--yes');
const passwordArg = args.find((arg) => arg.startsWith('--admin-password='));

if (!isConfirmed) {
  console.log(
    '[clear:dummy] Pembersihan data dummy bersifat destruktif.\n' +
    'Jalankan dengan konfirmasi:\n' +
    '  npm run clear:dummy -- --yes\n' +
    'Opsional, untuk mengubah password akun admin seed sekaligus:\n' +
    '  npm run clear:dummy -- --yes --admin-password=password_baru\n\n' +
    'Tabel yang dikosongkan: ' + DUMMY_TABLES.join(', ') + '\n' +
    'Tabel yang dipertahankan: users (kecuali akun uji), historical_sales, master_products'
  );
  process.exitCode = 1;
  return;
}

async function main() {
  const newAdminPassword = passwordArg ? passwordArg.slice('--admin-password='.length) : null;
  if (newAdminPassword !== null && newAdminPassword.length < 6) {
    throw new Error('Password admin minimal 6 karakter.');
  }

  const adminPasswordHash = newAdminPassword ? await bcrypt.hash(newAdminPassword, 12) : null;

  await db.transaction(async (client) => {
    for (const table of DUMMY_TABLES) {
      const result = await client.query(`DELETE FROM ${table}`);
      console.log(`[clear:dummy] ${table}: ${result.rowCount} baris dihapus`);
    }

    for (const email of EXTRA_USER_EMAILS) {
      const result = await client.query('DELETE FROM users WHERE LOWER(email) = LOWER($1)', [email]);
      console.log(`[clear:dummy] users (${email}): ${result.rowCount} baris dihapus`);
    }

    if (adminPasswordHash) {
      const result = await client.query(
        'UPDATE users SET password_hash = $1 WHERE LOWER(email) = LOWER($2)',
        [adminPasswordHash, env.SEED_ADMIN_EMAIL]
      );
      console.log(`[clear:dummy] password ${env.SEED_ADMIN_EMAIL} diperbarui: ${result.rowCount} baris`);
    }

    await client.query("SELECT setval('order_code_seq', 1, false)");
    console.log('[clear:dummy] order_code_seq di-reset ke 1');
  });

  console.log('[clear:dummy] Selesai.');
}

main()
  .catch((error) => {
    console.error('[clear:dummy] Gagal membersihkan data dummy:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
