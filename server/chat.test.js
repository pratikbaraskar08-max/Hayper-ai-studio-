import test from 'node:test';
import assert from 'node:assert/strict';
import { createChatHandler, createChatService, validateChatInput } from './chat.js';

test('chat input rejects missing, oversized and malformed messages', () => {
  assert.equal(validateChatInput({}).ok, false);
  assert.equal(validateChatInput({ messages: [{ role: 'system', content: 'no' }] }).ok, false);
  assert.equal(validateChatInput({ messages: [{ role: 'user', content: ' ' }] }).ok, false);
  assert.equal(validateChatInput({ messages: [{ role: 'user', content: 'x'.repeat(12001) }] }).ok, false);
});

test('chat input accepts a bounded user/assistant conversation ending in user', () => {
  const result = validateChatInput({ messages: [{ role: 'user', content: 'Hello' }] });
  assert.equal(result.ok, true);
  assert.deepEqual(result.messages, [{ role: 'user', content: 'Hello' }]);
});

test('chat service clearly reports missing server API key and model', async () => {
  await assert.rejects(createChatService({ apiKey: '', model: 'test' })([{ role: 'user', content: 'Hi' }]), { status: 503 });
  await assert.rejects(createChatService({ apiKey: 'test-key', model: '' })([{ role: 'user', content: 'Hi' }]), { status: 503 });
});

test('chat service returns mocked provider output without a paid API call', async () => {
  const client = { responses: { create: async () => ({ output_text: 'Hello from mocked AI.' }) } };
  const service = createChatService({ apiKey: 'test-key', model: 'test-model', client });
  assert.equal(await service([{ role: 'user', content: 'Hello' }]), 'Hello from mocked AI.');
});

test('chat handler returns validation errors and normalized service errors', async () => {
  const handler = createChatHandler(async () => { const error = new Error('Provider unavailable'); error.status = 503; throw error; });
  const response = () => ({ code: 0, body: null, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } });
  const invalid = response();
  await handler({ body: {} }, invalid);
  assert.equal(invalid.code, 400);
  const unavailable = response();
  await handler({ body: { messages: [{ role: 'user', content: 'Hi' }] } }, unavailable);
  assert.equal(unavailable.code, 503);
  assert.match(unavailable.body.error, /Provider unavailable/);
});
