import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDessertsRouter } from './routes/desserts.js';
import { errorHandler, sendError, methodNotAllowed } from './errors.js';
import { createSearchRouter } from './routes/search.js';

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');

export function createApp(photoDir) {
  const app = express();

  app.use(express.json());

  app.get('/RegisterForm.html', (req, res) => {
    res.sendFile(path.join(publicDir, 'RegisterForm.html'));
  });

  app.get('/SearchForm.html', (req, res) => {
    res.sendFile(path.join(publicDir, 'SearchForm.html'));
  });

  app.all('/RegisterForm.html', methodNotAllowed(['GET']));
  app.all('/SearchForm.html', methodNotAllowed(['GET']));

  app.use('/desserts', createDessertsRouter(photoDir));
  app.use('/search', createSearchRouter());

  app.use((req, res) => {
    sendError(res, 404, `Шлях ${req.originalUrl} не знайдено.`);
  });

  app.use(errorHandler);

  return app;
}