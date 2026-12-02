const app = require('./app');
const env = require('./config/environment');
const db = require('./config/database');

module.exports = app;

if (env.NODE_ENV !== 'production') {
  const server = app.listen(env.PORT, () => {
    console.log(`[server] Sevenluck ERP API berjalan di http://localhost:${env.PORT}`);
    console.log(`[server] Base URL: /api/v1 | Environment: ${env.NODE_ENV}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EACCES' || error.code === 'EADDRINUSE') {
      console.error(
        `[server] Port ${env.PORT} tidak dapat digunakan (${error.code}). ` +
          'Ubah PORT di file .env, misalnya 5055.'
      );
      process.exit(1);
    }
    throw error;
  });

  async function shutdown(signal) {
    console.log(`[server] Menerima ${signal}, menutup koneksi...`);
    server.close(async () => {
      await db.close();
      process.exit(0);
    });
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}