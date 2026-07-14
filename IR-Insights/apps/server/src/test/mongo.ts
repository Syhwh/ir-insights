import { afterAll, afterEach, beforeAll } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

/**
 * Spins up an ephemeral in-memory MongoDB for integration tests and connects
 * mongoose to it. Call once at the top of an integration test file:
 *
 *   describe('...', () => {
 *     useTestMongo();
 *     it('...', async () => { ... });
 *   });
 *
 * Collections are cleared between tests for isolation; the server is torn down
 * after the file completes. No external Mongo needed — this is where the
 * tenant-isolation integration tests will live.
 */
export function useTestMongo(): void {
  let mongod: MongoMemoryServer;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
  });

  afterEach(async () => {
    const { collections } = mongoose.connection;
    await Promise.all(Object.values(collections).map((c) => c.deleteMany({})));
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });
}
