import { test, expect } from '@playwright/test';

/**
 * Smoke e2e: the app shell loads. Replace/extend with the real happy path
 * (auth -> live activity feed -> concentration view) as features land.
 */
test('dashboard shell renders', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await expect(page.getByText('IR Insights')).toBeVisible();
});
