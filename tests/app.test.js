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

test('provider-dependent chat is explicitly a preview, not a live model response', () => {
  assert.match(app, /preview interface\. Connect a secure AI provider to enable live answers/);
  assert.match(app, /live AI not connected/);
});

test('package exposes a repeatable automated test command', () => {
  assert.equal(pkg.scripts.test, 'node --test');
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
