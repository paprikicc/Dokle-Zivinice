import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer } from 'ws';
import { GameManager } from './server/gameManager.ts';
import { HARD_QUESTIONS_COUNT, QUESTIONS_BANK } from './server/questionsBank.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });
  const gameManager = new GameManager();

  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      questionsCount: QUESTIONS_BANK.length,
      hardQuestionsCount: HARD_QUESTIONS_COUNT,
    });
  });

  wss.on('connection', (ws) => {
    gameManager.handleConnection(ws);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Dokle Živinice server running on http://0.0.0.0:${PORT} (${QUESTIONS_BANK.length} questions loaded)`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
