import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  target: 'node22',
  platform: 'node',
  sourcemap: true,
  clean: true,
  outDir: 'dist',
  // Deps (express, mongoose, ...) and the shared workspace pkg stay external
  // and resolve from node_modules at runtime — matches the Docker prod-deps stage.
});
