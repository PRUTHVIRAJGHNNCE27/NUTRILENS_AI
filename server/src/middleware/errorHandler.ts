import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import multer from 'multer';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors: err.issues.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  if (err instanceof multer.MulterError) {
    res.status(400).json({
      success: false,
      message: err.code === 'LIMIT_FILE_SIZE' ? 'File exceeds the 10 MB size limit.' : err.message,
    });
    return;
  }

  if (err instanceof Error) {
    const status = (err as Error & { statusCode?: number }).statusCode || 500;
    res.status(status).json({
      success: false,
      message: err.message || 'Internal server error.',
    });
    return;
  }

  res.status(500).json({ success: false, message: 'Unexpected server error.' });
}
