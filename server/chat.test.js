import test from 'node:test';
import assert from 'node:assert/strict';
import { createChatHandler, createChatService, HAYPER_AI_INSTRUCTIONS, validateChatInput } from './chat.js';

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

test('chat service sends HAYPER AI assistant instructions to the provider', async () => {
  let request;
  const client = { responses: { create: async (value) => { request = value; return { output_text: 'Hello from mocked AI.' }; } } };
  const service = createChatService({ apiKey: 'test-key', model: 'test-model', client });
  assert.equal(await service([{ role: 'user', content: 'Hello' }]), 'Hello from mocked AI.');
  assert.equal(request.instructions, HAYPER_AI_INSTRUCTIONS);
  assert.match(request.instructions, /language the user uses/);
  assert.match(request.instructions, /Do not claim to browse the web/);
});

test('chat service normalizes provider rate limits and hides provider error details', async () => {
  const client = { responses: { create: async () => { const error = new Error('sensitive provider response'); error.status = 429; throw error; } } };
  await assert.rejects(
    createChatService({ apiKey: 'test-key', model: 'test-model', client })([{ role: 'user', content: 'Hello' }]),
    (error) => error.status === 429 && /rate limit/i.test(error.message) && !error.message.includes('sensitive')
  );
});

test('chat service hides authentication and server error details from provider', async () => {
  for (const status of [401, 403, 500]) {
    const client = { responses: { create: async () => { const error = new Error('private provider detail'); error.status = status; throw error; } } };
    await assert.rejects(
      createChatService({ apiKey: 'test-key', model: 'test-model', client })([{ role: 'user', content: 'Hello' }]),
      (error) => error.status === (status === 500 ? 502 : 503) && !error.message.includes('private provider detail')
    );
  }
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
