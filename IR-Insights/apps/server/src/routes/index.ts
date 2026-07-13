import { Router } from 'express';
import type { ApiSuccess } from '@ir-insights/shared';

/**
 * API router mounted at /api. Domain routers (auth, investors, positions,
 * activity, analytics) get registered here as subsystems are built.
 */
export const apiRouter: Router = Router();

apiRouter.get('/', (_req, res) => {
  const body: ApiSuccess<{ name: string; message: string }> = {
    ok: true,
    data: { name: 'ir-insights-api', message: 'API root. See /health and /ready.' },
  };
  res.json(body);
});
