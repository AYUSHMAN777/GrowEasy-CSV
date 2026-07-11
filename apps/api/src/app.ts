import cors from 'cors';
import express from 'express';

import { env } from '@/config/env';
import { errorHandler } from '@/middleware/error-handler';
import { routes } from '@/routes';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.corsOrigin,
    }),
  );
  app.use(express.json());
  app.use(routes);
  app.use(errorHandler);

  return app;
}
