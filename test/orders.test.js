import {after, before, test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

// Runs the real server on a temporary database, never on shop.db.
const PORT = '4399';
const API = `http://localhost:${PORT}/api/orders`;
const tempDir = mkdtempSync(join(tmpdir(), 'laundry-test-'));
let server;

before(async () => {
  server = spawn(process.execPath, [fileURLToPath(new URL('../server.js', import.meta.url))], {
    env: {...process.env, PORT, DB_PATH: join(tempDir, 'test.db')},
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => { throw new Error('Server did not start'); }),
  ]);
});

after(async () => {
  if (server.exitCode === null) {
    server.kill();
    await once(server, 'exit');
  }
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
]) {
  test(`${weight} kg ${service} costs ${total}`, async () => {
    assert.equal((await createOrder({service, weight})).total, total);
  });
}
