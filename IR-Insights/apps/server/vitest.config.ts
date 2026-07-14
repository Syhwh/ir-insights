import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
    // First run may download the in-memory mongod binary — give it room.
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
