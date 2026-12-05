const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const app = require('../src/app');

test('Endpoints de microservicio-productos responden correctamente', async () => {
  const server = app.listen(0);
  const port = server.address().port;

  const get = (path) => new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${port}${path}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(data) }));
    }).on('error', reject);
  });

  try {
    const health = await get('/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.body.estado, 'OK');

    const productos = await get('/productos');
    assert.strictEqual(productos.status, 200);
    assert.ok(Array.isArray(productos.body));
    assert.strictEqual(productos.body.length, 3);
  } finally {
    server.close();
  }
});
