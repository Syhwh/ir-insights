import { createServer } from 'node:http';
import { createHttpTerminator } from 'http-terminator';
import { env } from './config/env';
import { logger } from './lib/logger';
import { createApp } from './app';
import { connectMongo, disconnectMongo } from './db/mongoose';
import { createAuthModule } from './modules/auth/auth.module';
import { createPositionModule } from './modules/positions/positions.module';

/**
 * Process entrypoint: connect the DB, start listening, and wire graceful
 * shutdown so in-flight requests drain and the DB connection closes cleanly
 * on SIGTERM/SIGINT (containers) or on a fatal error.
 */
async function main(): Promise<void> {
  await connectMongo();

  //modules

  const authModule = createAuthModule({
    config: {
      accessTokenSecret: env.JWT_ACCESS_SECRET,
      accessTokenTtlSeconds: env.ACCESS_TOKEN_TTL_SECONDS,
      issuer: env.ISSUER,
      audience: env.AUDIENCE,
    },
  });

  const positionModule = createPositionModule({
    authenticate: authModule.authenticate,
    authorize: authModule.authorize,
  });

  const app = createApp({
    positionRouter: positionModule.router,
  });
  const server = createServer(app);
  const terminator = createHttpTerminator({ server });
  // Fail fast and cleanly on bind errors (e.g. port in use) — the server never
  // started, so there's nothing to drain.
  server.on('error', (err) => {
    logger.fatal({ err }, 'HTTP server error');
    void disconnectMongo().finally(() => process.exit(1));
  });

  server.listen(env.PORT, () => {
    logger.info(`🚀 API listening on http://localhost:${env.PORT} [${env.NODE_ENV}]`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    logger.info({ signal }, 'Shutting down gracefully');
    try {
      await terminator.terminate(); // stop accepting, drain in-flight
      await disconnectMongo();
      logger.info('Shutdown complete');
      process.exit(0);
    } catch (err) {
      logger.error({ err }, 'Error during shutdown');
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('unhandledRejection', (reason) => {
    logger.fatal({ reason }, 'Unhandled promise rejection');
    void shutdown('unhandledRejection');
  });
  process.on('uncaughtException', (err) => {
    logger.fatal({ err }, 'Uncaught exception');
    void shutdown('uncaughtException');
  });
}

main().catch((err) => {
  logger.fatal({ err }, 'Fatal error during startup');
  process.exit(1);
});
