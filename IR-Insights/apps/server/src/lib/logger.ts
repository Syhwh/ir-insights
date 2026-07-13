import pino from 'pino';
import { env, isProduction } from '../config/env';

/**
 * Structured JSON logger. In production emits newline-delimited JSON for log
 * shippers; in development pretty-prints for humans. Redacts common secret
 * headers so tokens never land in logs.
 */
export const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: ['req.headers.authorization', 'req.headers.cookie', '*.password'],
    censor: '[REDACTED]',
  },
  ...(isProduction
    ? {}
    : {
        transport: {
          target: 'pino-pretty',
          options: { colorize: true, translateTime: 'SYS:HH:MM:ss.l', ignore: 'pid,hostname' },
        },
      }),
});

export type Logger = typeof logger;
