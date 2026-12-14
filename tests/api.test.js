'use strict';

// No extra test dependency: execute the real server using Node's built-in runner.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');

const root = path.resolve(__dirname, '..');
const seedMenus = [
  { id: 1, name: 'Espresso Single', category: 'Coffee', price: 15000, stock: 50 },
  { id: 2, name: 'Americano Classic', category: 'Coffee', price: 18000, stock: 45 },
  { id: 3, name: 'Caffe Latte Creamy', category: 'Coffee', price: 22000, stock: 30 },
  { id: 4, name: 'Matcha Green Tea', category: 'Non-Coffee', price: 24000, stock: 25 },
  { id: 5, name: 'Croissant Butter', category: 'Pastry', price: 20000, stock: 15 }
];

async function freePort() {
  const socket = net.createServer();
  socket.listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const port = socket.address().port;
  await new Promise((resolve, reject) => socket.close(err => err ? reject(err) : resolve()));
  return port;
}

test('Coffee Shop REST API: real HTTP regression suite', { timeout: 45000 }, async t => {
  const testDatabaseDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'coffee-shop-api-'));
  const testDatabasePath = path.join(testDatabaseDirectory, 'menus.sqlite');
  const source = fs.readFileSync(path.join(root, 'middleware.js'), 'utf8');
  const match = source.match(/token\s*!==\s*['"]([^'"]+)['"]/);
  assert.ok(match, 'Demo authentication configuration must be discoverable');
  const token = match[1]; // Runtime memory only; never print or save the value.
  let server, origin;
  async function stop() {
    if (server && server.exitCode === null && server.signalCode === null) {
      const stopped = once(server, 'close');
      server.kill();
      await stopped;
    }
  }
  t.after(async () => {
    await stop();
    fs.rmSync(testDatabaseDirectory, { recursive: true, force: true });
  });
  async function restart() {
    await stop();
    const port = await freePort();
    server = spawn(process.execPath, ['index.js'], {
      cwd: root, env: { ...process.env, PORT: String(port), DATABASE_PATH: testDatabasePath }, stdio: ['ignore', 'pipe', 'pipe']
    });
    let serverError;
    let diagnostics = '';
    server.on('error', err => { serverError = err; });
    for (const stream of [server.stdout, server.stderr]) {
      stream.on('data', buf => { diagnostics = (diagnostics + buf.toString()).slice(-3000); });
    }
    origin = `http://127.0.0.1:${port}`;
    let ready = false;
    for (let i = 0; i < 80; i++) {
      if (serverError || server.exitCode !== null) break;
      try {
        const res = await fetch(origin + '/', { signal: AbortSignal.timeout(500) });
        if (res.status === 200 && (await res.json()).student?.nim === '20230040075') {
          ready = true;
          break;
        }
      } catch { /* Retry until the bounded readiness deadline. */ }
      await delay(100);
    }
    assert.ok(ready, 'Server failed readiness: ' + (serverError?.message || diagnostics).split(token).join('[REDACTED]'));
  }
  await restart();

  async function request(method, endpoint, body, headers = {}) {
    const res = await fetch(origin + endpoint, {
      method,
      headers: body === undefined ? headers : { 'Content-Type': 'application/json', ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(5000)
    });
    assert.match(res.headers.get('content-type') || '', /application\/json/);
    return { status: res.status, body: await res.json() };
  }

  await t.test('GET / returns student identity', async () => {
    const r = await request('GET', '/');
    assert.equal(r.status, 200);
    assert.equal(r.body.student.nim, '20230040075');
  });
  await t.test('GET /menus returns the exact five seed records', async () => {
    const r = await request('GET', '/menus');
    assert.equal(r.status, 200);
    assert.equal(r.body.total, 5);
    assert.deepEqual(r.body.data, seedMenus);
  });
  await t.test('GET /menus/3 returns the requested menu', async () => {
    const r = await request('GET', '/menus/3');
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.data, seedMenus[2]);
  });
  await t.test('Optional category without parameter returns all menus', async () => {
    const r = await request('GET', '/menus/category');
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.data, seedMenus);
  });
  await t.test('Category filter is case-insensitive', async () => {
    const r = await request('GET', '/menus/category/coffee');
    assert.equal(r.status, 200);
    assert.equal(r.body.total, 3);
    assert.ok(r.body.data.every(m => m.category === 'Coffee'));
  });
  await t.test('Search route is matched before the ID route', async () => {
    const r = await request('GET', '/menus/search?name=LATTE');
    assert.equal(r.status, 200);
    assert.equal(r.body.total, 1);
    assert.equal(r.body.data[0].id, 3);
  });
  await t.test('Missing search term returns 400', async () => {
    assert.equal((await request('GET', '/menus/search')).status, 400);
  });
  await t.test('Repeated search query values return 400', async () => {
    assert.equal((await request('GET', '/menus/search?name=a&name=b')).status, 400);
  });
  await t.test('Invalid ID returns 400, not a partial parse', async () => {
    assert.equal((await request('GET', '/menus/3abc')).status, 400);
  });
  await t.test('Missing menu returns 404 through async error handling', async () => {
    const r = await request('GET', '/menus/99999');
    assert.equal(r.status, 404);
    assert.equal(r.body.success, false);
  });
  await t.test('Named wildcard returns actual segments, not file bytes', async () => {
    const r = await request('GET', '/files/images/coffee/latte.jpg');
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.rawSegments, ['images', 'coffee', 'latte.jpg']);
    assert.equal(r.body.joinedPath, 'images/coffee/latte.jpg');
  });
  await t.test('Unknown endpoint returns JSON 404', async () => {
    const r = await request('GET', '/unknown-endpoint');
    assert.equal(r.status, 404);
    assert.equal(r.body.success, false);
  });
  const valid = { name: ' Test Latte ', category: ' Coffee ', price: 26000, stock: 4 };
  for (const [label, payload] of [
    ['Missing fields', {}], ['Array body', []], ['Blank name', { ...valid, name: '  ' }],
    ['String price', { ...valid, price: '26000' }], ['Negative price', { ...valid, price: -1 }],
    ['Fractional stock', { ...valid, stock: 0.5 }]
  ]) {
    await t.test(label + ' is rejected with 400', async () => {
      const r = await request('POST', '/menus', payload);
      assert.equal(r.status, 400);
      assert.equal(r.body.success, false);
    });
  }
  await t.test('Malformed JSON returns 400 without stopping the server', async () => {
    const res = await fetch(origin + '/menus', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"name":',
      signal: AbortSignal.timeout(5000)
    });
    assert.equal(res.status, 400);
    assert.equal((await res.json()).success, false);
  });
  let createdId;
  await t.test('POST creates a menu with an automatic ID and trimmed strings', async () => {
    const r = await request('POST', '/menus', valid);
    assert.equal(r.status, 201);
    createdId = r.body.data.id;
    assert.ok(Number.isSafeInteger(createdId) && createdId > 5);
    assert.equal(r.body.data.name, 'Test Latte');
    assert.equal(r.body.data.category, 'Coffee');
  });
  await t.test('PUT replaces all mutable fields and preserves the ID', async () => {
    const r = await request('PUT', `/menus/${createdId}`, { name: 'Updated Latte', category: 'Coffee', price: 28000, stock: 0 });
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.data, { id: createdId, name: 'Updated Latte', category: 'Coffee', price: 28000, stock: 0 });
  });
  await t.test('Created and updated menu survives restart', async () => {
    await restart();
    const r = await request('GET', `/menus/${createdId}`);
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.data, { id: createdId, name: 'Updated Latte', category: 'Coffee', price: 28000, stock: 0 });
  });
  await t.test('Partial PUT is rejected without changing stored data', async () => {
    assert.equal((await request('PUT', `/menus/${createdId}`, { stock: 10 })).status, 400);
    const r = await request('GET', `/menus/${createdId}`);
    assert.equal(r.body.data.name, 'Updated Latte');
    assert.equal(r.body.data.stock, 0);
  });
  await t.test('DELETE without authentication returns 401', async () => {
    assert.equal((await request('DELETE', `/menus/${createdId}`)).status, 401);
  });
  await t.test('DELETE with invalid authentication returns 401', async () => {
    assert.equal((await request('DELETE', `/menus/${createdId}`, undefined, { 'x-auth-token': 'invalid-test-value' })).status, 401);
  });
  await t.test('Authenticated DELETE removes the created menu', async () => {
    const r = await request('DELETE', `/menus/${createdId}`, undefined, { 'x-auth-token': token });
    assert.equal(r.status, 200);
    assert.equal(r.body.data.id, createdId);
  });
  await t.test('Deleted menu returns 404', async () => {
    assert.equal((await request('GET', `/menus/${createdId}`)).status, 404);
  });
  await t.test('Final state contains exactly the unchanged five seed menus', async () => {
    const r = await request('GET', '/menus');
    assert.equal(r.status, 200);
    assert.equal(r.body.total, 5);
    assert.deepEqual(r.body.data, seedMenus);
  });
  await t.test('Empty menu table survives restart without reseeding', async () => {
    for (const { id } of seedMenus) {
      const r = await request('DELETE', `/menus/${id}`, undefined, { 'x-auth-token': token });
      assert.equal(r.status, 200);
    }
    await restart();
    assert.deepEqual((await request('GET', '/menus')).body.data, []);
  });
});
