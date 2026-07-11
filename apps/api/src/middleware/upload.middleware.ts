import multer from 'multer';

import { IMPORT_CONFIG } from '@/types/import';
import { AppError } from '@/utils/app-error';

const storage = multer.memoryStorage();

function isCsvFile(file: Express.Multer.File): boolean {
  const extension = file.originalname.toLowerCase().endsWith('.csv');
  const mimeTypeAllowed = IMPORT_CONFIG.allowedMimeTypes.includes(
    file.mimetype as (typeof IMPORT_CONFIG.allowedMimeTypes)[number],
  );

  return extension || mimeTypeAllowed;
}

export const csvUpload = multer({
  storage,
  limits: {
    fileSize: IMPORT_CONFIG.maxFileSizeBytes,
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    if (!isCsvFile(file)) {
      callback(new AppError('Only CSV files are allowed', 400));
      return;
    }

    callback(null, true);
  },
});
