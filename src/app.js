import express from 'express';

export function createApp(photoDir) {
  const app = express();
  app.use(express.json());
  return app;
}