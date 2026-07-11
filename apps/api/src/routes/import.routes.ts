import { Router } from 'express';

import { importController } from '@/controllers/import.controller';
import { asyncHandler } from '@/utils/async-handler';
import { csvUpload } from '@/middleware/upload.middleware';

export const importRoutes = Router();

importRoutes.post(
  '/import',
  csvUpload.single('file'),
  asyncHandler(importController.importCsv),
);
