const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const backendRoot = path.resolve(__dirname, '..', '..');

function loadEnvironment(overrides = {}) {
  const childEnv = {
    ...process.env,
    NODE_ENV: 'production',
    JWT_SECRET: 'x'.repeat(40),
    DATABASE_URL: 'postgresql://user:pass@127.0.0.1:5432/sevenluck_test',
    FRONTEND_URL: 'http://localhost:5173',
    ...overrides
  };

  return spawnSync(
    process.execPath,
    ['-e', "const env = require('./src/config/environment'); process.stdout.write(env.FRONTEND_URL);"],
    { cwd: backendRoot, env: childEnv, encoding: 'utf8' }
  );
}

test('FRONTEND_URL menerima beberapa origin yang dipisah koma', () => {
  const expected = 'http://localhost:5173,https://sevenluck-fe.pages.dev';
  const result = loadEnvironment({ FRONTEND_URL: expected });

  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, expected);
});

test('FRONTEND_URL menolak scheme selain http/https', () => {
  const result = loadEnvironment({ FRONTEND_URL: 'ftp://example.com' });

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /FRONTEND_URL/);
});
