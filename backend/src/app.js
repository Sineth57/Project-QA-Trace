import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' }));
  app.use(express.json({ limit: '5mb' })); // import preview/commit send the sheet rows back

  app.use('/api', routes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
