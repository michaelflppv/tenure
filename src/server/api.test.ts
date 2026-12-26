import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';

process.env['MONGO_URI'] = 'mongodb://localhost:27017/test';
process.env['JWT_SECRET'] = 'test-access';
process.env['JWT_REFRESH_SECRET'] = 'test-refresh';
delete process.env['STRIPE_WEBHOOK_SECRET'];

const { app } = await import('./api.js');
let server: ReturnType<typeof app.listen>;
let origin: string;

before(async () => {
  server = app.listen(0);
  await once(server, 'listening');
  origin = `http://localhost:${(server.address() as AddressInfo).port}`;
});
after(() => server.close());

test('reports healthy', async () => {
  const res = await fetch(`${origin}/api/v1/health`);

  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { data: { status: 'ok' }, error: null });
});

test('answers unknown API paths with a JSON 404 instead of the client page', async () => {
  const res = await fetch(`${origin}/api/v1/does-not-exist`);
  const body = (await res.json()) as { error: { code: string } };

  assert.equal(res.status, 404);
  assert.equal(body.error.code, 'NOT_FOUND');
});

test('rejects a webhook signed with an empty secret when none is configured', async () => {
  const payload = JSON.stringify({ id: 'evt_1', object: 'event', type: 'ping' });
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHmac('sha256', '').update(`${timestamp}.${payload}`).digest('hex');

  const res = await fetch(`${origin}/api/v1/checkout/webhook`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'stripe-signature': `t=${timestamp},v1=${signature}`,
    },
    body: payload,
  });

  assert.equal(res.status, 400);
});

test('refuses protected routes without a token', async () => {
  const res = await fetch(`${origin}/api/v1/applications`);

  assert.equal(res.status, 401);
});
