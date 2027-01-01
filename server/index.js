import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createChatHandler, createChatService } from './chat.js';

export async function startServer({ port = Number(process.env.PORT || 5173), middlewareMode = false } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  const windows = new Map();
  app.use('/api', (req, res, next) => {
    const now = Date.now();
    const key = req.ip || 'unknown';
    const entry = windows.get(key);
    if (!entry || now - entry.startedAt > 60_000) windows.set(key, { startedAt: now, count: 1 });
    else if (++entry.count > 20) return res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
    next();
  });

  app.get('/api/health', (_req, res) => res.json({
    status: 'ok',
    chatConfigured: Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL)
  }));
  app.post('/api/chat', createChatHandler(createChatService()));

  if (middlewareMode) return app;
  const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
  app.use(vite.middlewares);
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`HAYPER AI server listening on http://localhost:${port}`);
  });
  const shutdown = async () => {
    server.close();
    await vite.close();
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
  return { app, server, vite };
}

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  startServer().catch((error) => {
    console.error('Failed to start HAYPER AI:', error.message);
    process.exitCode = 1;
  });
}
