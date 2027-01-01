import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/index.js';

async function withServer(run) {
  const { app } = createApp({ production: true });
  const server = await new Promise((resolve, reject) => {
    const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
    instance.once('error', reject);
  });
  const address = server.address();
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}

test('health endpoint reports service status without exposing credentials', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/health`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.status, 'ok');
    assert.equal(typeof body.chatConfigured, 'boolean');
    assert.equal(Object.hasOwn(body, 'apiKey'), false);
  });
});

test('chat endpoint rejects malformed messages before provider access', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'system', content: 'not allowed' }] })
    });
    assert.equal(response.status, 400);
    assert.match((await response.json()).error, /valid role/);
  });
});

test('API rate limit returns 429 after twenty requests in a window', async () => {
  await withServer(async (base) => {
    let last;
    for (let i = 0; i < 21; i += 1) last = await fetch(`${base}/api/health`);
    assert.equal(last.status, 429);
    assert.match((await last.json()).error, /Too many requests/);
  });
});
