import type { Request, Response, NextFunction } from 'express';
import { NotFoundError } from '../lib/errors';

/** Terminal 404 for unmatched routes — forwarded to the error handler. */
export function notFound(req: Request, _res: Response, next: NextFunction): void {
  next(new NotFoundError(`Route not found: ${req.method} ${req.originalUrl}`));
}
