import type { Request, Response } from 'express';

import { importService } from '@/services/import.service';

export class ImportController {
  importCsv = async (req: Request, res: Response): Promise<void> => {
    const result = await importService.processImportWithAi(req.file as Express.Multer.File);
    res.status(200).json(result);
  };
}

export const importController = new ImportController();
