import { defineConfig, devices } from '@playwright/test';

/**
 * E2E config. Boots the Vite client and runs specs from ./e2e against it.
 * The spec here is a smoke test; the spec'd happy-path e2e (log in -> see
 * activity feed -> view concentration) lands with those features.
 *
 * First run needs browsers: `pnpm exec playwright install chromium`.
 */
const PORT = 5173;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm --filter @ir-insights/client dev',
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
