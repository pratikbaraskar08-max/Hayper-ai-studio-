import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));

test('public workspace navigation includes the planned core modules', () => {
  for (const section of ['AI Chat', 'Web Search', 'Deep Research', 'Code Studio', 'Image Studio', 'Video Motion', 'Voice Studio', 'Document Studio', 'AI Agents', 'My Files', 'Projects', 'Chat History']) {
    assert.ok(app.includes(section), `Missing public section: ${section}`);
  }
});

test('authentication credentials stay disabled until a provider is configured', () => {
  assert.match(app, /type="email"[^>]*disabled/);
  assert.match(app, /type="password"[^>]*disabled/);
  assert.match(app, /No email or password is collected, stored, or sent/);
});

test('chat UI calls the server endpoint and does not generate fake local answers', () => {
  assert.ok(app.includes("fetch('/api/chat'"));
  assert.ok(app.includes('AI service unavailable'));
  assert.ok(!app.includes('This is the HAYPER AI preview interface'));
});

test('package exposes repeatable test and server scripts', () => {
  assert.equal(pkg.scripts.test, 'node --test');
  assert.equal(pkg.scripts.dev, 'node server/index.js');
});

test('each secondary module has a distinct preview workspace and honest connection status', () => {
  for (const module of ['search', 'research', 'code', 'image', 'video', 'voice', 'docs', 'agents', 'files', 'projects', 'history']) {
    assert.match(app, new RegExp(module + ':\\{title:'));
    assert.match(app, /status:'.*not connected'/);
    assert.match(app, /Prepare sample prompt/);
  }
});

test('sample module actions route to chat without claiming live provider execution', () => {
  assert.match(app, /setPrompt\(modules\[page\]\.sample\)/);
  assert.match(app, /Live provider is not connected/);
  assert.match(app, /No file is uploaded and no generation, search or execution is claimed/);
});

test('chat request errors are rendered as an accessible alert', () => {
  assert.ok(app.includes('chatError&&<div className="chat-error" role="alert">{chatError}</div>'));
  assert.ok(app.includes('Cancel response'));
});

test('recent chat history is persisted only in the current browser', () => {
  assert.match(app, /hayper-ai-chat-history-v1/);
  assert.match(app, /window\.localStorage\.getItem/);
  assert.match(app, /window\.localStorage\.setItem/);
  assert.match(app, /Recent chat saved on this device only/);
  assert.match(app, /cloud sync is not connected/i);
});
