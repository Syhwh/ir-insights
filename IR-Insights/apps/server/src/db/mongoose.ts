import mongoose from 'mongoose';
import { env } from '../config/env';
import { logger } from '../lib/logger';

/**
 * MongoDB connection lifecycle. `connectMongo` is awaited at startup so the
 * server only accepts traffic once the DB is reachable. `isMongoConnected`
 * backs the readiness probe.
 */
mongoose.set('strictQuery', true);

export async function connectMongo(): Promise<typeof mongoose> {
  mongoose.connection.on('connected', () => logger.info('MongoDB connected'));
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
  mongoose.connection.on('error', (err) => logger.error({ err }, 'MongoDB error'));

  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  return mongoose;
}

export async function disconnectMongo(): Promise<void> {
  await mongoose.connection.close();
  logger.info('MongoDB connection closed');
}

/** 1 = connected. Used by the /ready probe. */
export function isMongoConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
