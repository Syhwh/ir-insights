import { Router } from 'express';
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';

/**
 * Smoke test proving the app boots and the liveness probe works without any
 * external dependency. Integration tests that need Mongo come with the
 * tenancy milestone (mongodb-memory-server).
 */
describe('health routes', () => {
  const app = createApp({
    positionRouter: Router(),
  });

  it('GET /health returns 200 and liveness payload', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(typeof res.body.uptimeSeconds).toBe('number');
  });

  it('unknown routes return the 404 error envelope', async () => {
    const res = await request(app).get('/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.ok).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
