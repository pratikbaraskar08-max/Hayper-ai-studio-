import express from 'express';
import { createServer as createViteServer } from 'vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createChatHandler, createChatService } from './chat.js';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST = resolve(ROOT, 'dist');
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 20;

export function createApp({ production = process.env.NODE_ENV === 'production' } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  const windows = new Map();
  app.use('/api', (req, res, next) => {
    const now = Date.now();
    const key = req.ip || 'unknown';
    let entry = windows.get(key);
    if (!entry || now - entry.startedAt >= RATE_WINDOW_MS) {
      entry = { startedAt: now, count: 0 };
      windows.set(key, entry);
    }
    entry.count += 1;

    // Bound memory use if a large number of distinct client IPs are observed.
    if (windows.size > 10_000) {
      for (const [ip, window] of windows) {
        if (now - window.startedAt >= RATE_WINDOW_MS) windows.delete(ip);
      }
    }

    if (entry.count > RATE_LIMIT) {
      return res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
    }
    next();
  });

  app.get('/api/health', (_req, res) => res.json({
    status: 'ok',
    chatConfigured: Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL)
  }));
  app.post('/api/chat', createChatHandler(createChatService()));

  return { app, production };
}

export async function startServer({
  port = Number(process.env.PORT || 5173),
  middlewareMode = false,
  production = process.env.NODE_ENV === 'production'
} = {}) {
  const { app } = createApp({ production });
  if (middlewareMode) return app;

  let vite;
  if (production) {
    app.use(express.static(DIST, { index: false, maxAge: '1h' }));
    app.get('*', (_req, res) => res.sendFile(resolve(DIST, 'index.html')));
  } else {
    vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  }

  const server = await new Promise((resolveServer, reject) => {
    const instance = app.listen(port, '0.0.0.0');
    instance.once('listening', () => resolveServer(instance));
    instance.once('error', reject);
  });
  console.log(`HAYPER AI server listening on http://localhost:${port}`);

  let shuttingDown = false;
  const shutdown = async () => {
    if (shuttingDown) return;
    shuttingDown = true;
    await new Promise((resolveClose, rejectClose) => {
      server.close((error) => error ? rejectClose(error) : resolveClose());
    });
    if (vite) await vite.close();
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
  return { app, server, vite, shutdown };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  startServer().catch((error) => {
    console.error('Failed to start HAYPER AI:', error.message);
    process.exitCode = 1;
  });
}
