const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

// Simulasikan konfigurasi Vercel yang memiliki trailing slash.
process.env.FRONTEND_URL = 'https://erp-sevenluck-apparel.vercel.app/';

const app = require('../../src/app');

function request(server, headers) {
  return new Promise((resolve, reject) => {
    http
      .get(
        { host: '127.0.0.1', port: server.address().port, path: '/', headers },
        (res) => {
          res.resume();
          res.on('end', () =>
            resolve({ status: res.statusCode, headers: res.headers })
          );
        }
      )
      .on('error', reject);
  });
}

test('CORS menerima origin dengan trailing slash pada FRONTEND_URL', async () => {
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });

  try {
    const response = await request(server, {
      Origin: 'https://erp-sevenluck-apparel.vercel.app'
    });
    assert.equal(response.status, 200);
    assert.equal(
      response.headers['access-control-allow-origin'],
      'https://erp-sevenluck-apparel.vercel.app'
    );
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('API tidak menghasilkan ETag/304 yang menghilangkan header CORS di Vercel', async () => {
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });

  try {
    const response = await request(server, {
      Origin: 'https://erp-sevenluck-apparel.vercel.app',
      'If-None-Match': 'W/"stale-etag"'
    });
    assert.equal(response.status, 200);
    assert.equal(response.headers.etag, undefined);
    assert.equal(
      response.headers['access-control-allow-origin'],
      'https://erp-sevenluck-apparel.vercel.app'
    );
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
