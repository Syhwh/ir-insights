import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import type { ApiErrorBody } from '@ir-insights/shared';
import { AppError } from '../lib/errors';
import { isProduction } from '../config/env';

/**
 * Central error middleware. Converts any thrown value into the shared
 * ApiError envelope. Unexpected errors are logged in full but return a generic
 * 500 to the client — stack traces never cross the network.
 *
 * Must be registered LAST and keep all four args so Express treats it as an
 * error handler.
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const requestId = res.getHeader('x-request-id')?.toString();

  // Zod validation errors -> 422 with field details.
  if (err instanceof ZodError) {
    const details: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const key = issue.path.join('.') || '_';
      (details[key] ??= []).push(issue.message);
    }
    respond(res, 422, 'VALIDATION_ERROR', 'Validation failed', requestId, details);
    return;
  }

  if (err instanceof AppError) {
    if (err.statusCode >= 500) req.log.error({ err }, 'Application error');
    respond(res, err.statusCode, err.code, err.message, requestId, err.details);
    return;
  }

  // Unknown / unexpected — log everything, reveal nothing.
  req.log.error({ err }, 'Unhandled error');
  respond(
    res,
    500,
    'INTERNAL_ERROR',
    isProduction ? 'Internal server error' : String((err as Error)?.message ?? err),
    requestId,
  );
}

function respond(
  res: Response,
  status: number,
  code: string,
  message: string,
  requestId?: string,
  details?: Record<string, string[]>,
): void {
  const body: ApiErrorBody = {
    ok: false,
    error: { code, message, ...(details ? { details } : {}) },
    ...(requestId ? { requestId } : {}),
  };
  res.status(status).json(body);
}
