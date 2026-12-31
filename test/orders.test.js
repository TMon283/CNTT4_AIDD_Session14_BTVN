import {after, before, test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {fileURLToPath} from 'node:url';

// Runs the real server on a temporary database, never on shop.db.
const PORT = '4399';
const API = `http://localhost:${PORT}/api/orders`;
const tempDir = mkdtempSync(join(tmpdir(), 'laundry-test-'));
let server;

// A database written before the express feature: no express column, one order saved at the old price.
function createLegacyDatabase(path) {
  const db = new DatabaseSync(path);
  db.exec(`CREATE TABLE orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer TEXT, phone TEXT, service TEXT, weight REAL, total INTEGER,
    status TEXT, received_date TEXT, pickup_date TEXT, delivered_date TEXT
  );
  INSERT INTO orders VALUES (1, 'Khách cũ', '0901000444', 'wash_dry', 5, 100000, 'received', '2026-04-01', '2026-04-03', NULL)`);
  db.close();
}

async function startServer() {
  server = spawn(process.execPath, [fileURLToPath(new URL('../server.js', import.meta.url))], {
    env: {...process.env, PORT, DB_PATH: join(tempDir, 'test.db')},
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => { throw new Error('Server did not start'); }),
  ]);
}

async function stopServer() {
  if (server.exitCode !== null) return;
  server.kill();
  await once(server, 'exit');
}

before(async () => {
  createLegacyDatabase(join(tempDir, 'test.db'));
  await startServer();
  // start again: the upgraded database must still open
  await stopServer();
  await startServer();
});

after(async () => {
  await stopServer();
  rmSync(tempDir, {recursive: true, force: true});
});

async function createOrder(fields) {
  const response = await fetch(API, {
    method: 'POST',
    body: JSON.stringify({customer: 'Khách thử', phone: '0901000999', ...fields}),
  });
  assert.equal(response.status, 201);
  return response.json();
}

for (const [service, weight, total] of [
  ['wash', 4.9, 73500],
  ['wash', 5, 67500],
  ['wash_dry', 5, 90000],
  ['wash_iron', 5, 135000],
  ['wash_dry', 7, 126000],
  ['wash', 1.0001, 15002],
]) {
  test(`${weight} kg ${service} costs ${total}`, async () => {
    assert.equal((await createOrder({service, weight})).total, total);
  });
}

for (const [service, weight, total] of [
  ['wash_dry', 3, 78000],
  ['wash_dry', 5, 117000],
]) {
  test(`${weight} kg express ${service} costs ${total}`, async () => {
    const order = await createOrder({service, weight, express: true});
    assert.equal(order.total, total);
    assert.equal(order.express, true);
  });
}

function daysBetween(from, to) {
  return (Date.parse(to) - Date.parse(from)) / 86400000;
}

test('express orders are picked up the same day', async () => {
  const order = await createOrder({service: 'wash', weight: 1, express: true});
  assert.equal(order.pickupDate, order.receivedDate);
});

test('orders without express are normal and picked up after 2 days', async () => {
  const order = await createOrder({service: 'wash_dry', weight: 3});
  assert.equal(order.express, false);
  assert.equal(order.total, 60000);
  assert.equal(daysBetween(order.receivedDate, order.pickupDate), 2);
});

test('express must be a boolean', async () => {
  const response = await fetch(API, {
    method: 'POST',
    body: JSON.stringify({customer: 'Khách thử', phone: '0901000999', service: 'wash', weight: 1, express: 'true'}),
  });
  assert.equal(response.status, 400);
});

test('orders saved before the express feature stay unchanged', async () => {
  const orders = await (await fetch(API)).json();
  assert.deepEqual(orders.find((order) => order.id === 1), {
    id: 1, customer: 'Khách cũ', phone: '0901000444', service: 'wash_dry', weight: 5, total: 100000,
    status: 'received', receivedDate: '2026-04-01', pickupDate: '2026-04-03', deliveredDate: null, express: false,
  });
});
