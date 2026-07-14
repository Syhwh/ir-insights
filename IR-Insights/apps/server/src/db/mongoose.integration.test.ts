import { describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import { useTestMongo } from '../test/mongo';

/**
 * Proves the in-memory Mongo + mongoose wiring works end to end. Replace/extend
 * with real domain integration tests (e.g. the cross-tenant 404 acceptance
 * test) as models land.
 */
describe('mongodb-memory-server integration', () => {
  useTestMongo();

  it('persists and reads a document', async () => {
    const Widget = mongoose.model('Widget', new mongoose.Schema({ name: String }));

    await Widget.create({ name: 'acme' });
    const found = await Widget.findOne({ name: 'acme' }).lean();

    expect(found?.name).toBe('acme');
    expect(mongoose.connection.readyState).toBe(1);
  });
});
