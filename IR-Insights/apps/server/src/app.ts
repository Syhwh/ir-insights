import express, { type Express, Router } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import { rateLimit } from 'express-rate-limit';
import { env } from './config/env';
import { httpLogger } from './middleware/http-logger';
import { errorHandler } from './middleware/error-handler';
import { notFound } from './middleware/not-found';
import { healthRouter } from './routes/health.route';
import { apiRouter } from './routes/index';

export interface AppDependencies {
  positionRouter: Router;
}

/**
 * Builds the Express app: security hardening, structured request logging,
 * body limits, health probes, the /api surface, then 404 + error handlers.
 * Pure factory (no listen) so integration tests can import it directly.
 */

export function createApp(dependencies: AppDependencies): Express {
  const app = express();

  // Behind a proxy/load balancer in prod — trust it for correct client IPs
  // (rate limiter, secure cookies). Single hop.
  app.set('trust proxy', 1);

  // --- Security ---
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      credentials: true,
    }),
  );

  // --- Platform ---
  app.use(compression());
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));
  app.use(httpLogger);

  // --- Health probes (no rate limit, before /api) ---
  app.use('/', healthRouter);

  // --- API (rate limited) ---
  const limiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    limit: env.RATE_LIMIT_MAX,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  });
  app.use('/api', limiter, apiRouter);
  app.use('/api/positions', dependencies.positionRouter);

  // --- Fallthrough ---
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
