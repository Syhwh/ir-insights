import { Router } from 'express';
import type { HealthStatus, ReadinessStatus } from '@ir-insights/shared';
import { isMongoConnected } from '../db/mongoose';

const VERSION = process.env.npm_package_version ?? '0.1.0';

export const healthRouter: Router = Router();

/** Liveness: process is up and serving. Never touches dependencies. */
healthRouter.get('/health', (_req, res) => {
  const body: HealthStatus = {
    status: 'ok',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    version: VERSION,
  };
  res.status(200).json(body);
});

/** Readiness: dependencies reachable. Returns 503 when degraded. */
healthRouter.get('/ready', (_req, res) => {
  const mongoUp = isMongoConnected();
  const body: ReadinessStatus = {
    status: mongoUp ? 'ready' : 'degraded',
    dependencies: { mongo: mongoUp ? 'up' : 'down' },
    timestamp: new Date().toISOString(),
  };
  res.status(mongoUp ? 200 : 503).json(body);
});
