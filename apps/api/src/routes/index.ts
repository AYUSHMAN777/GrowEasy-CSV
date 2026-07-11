import { Router } from 'express';

import { importRoutes } from '@/routes/import.routes';

export const routes = Router();

routes.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

routes.use('/api', importRoutes);
