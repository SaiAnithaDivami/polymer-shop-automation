import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for the Polymer Shop automation suite.
 *
 * - Targets the live Polymer Shop demo (Shadow DOM / Web Components PWA).
 * - Uses only the Chromium browser as required for this project.
 * - Generates an HTML report into ./test-report plus a console "list" reporter.
 */
const isCI = !!process.env.CI;
/**
 * Slow-motion delay (ms) added between each Playwright action so a human can
 * watch the run in headed mode. Set via the SLOWMO env var, e.g. `SLOWMO=800`.
 * Defaults to 0 so CI and normal runs stay fast.
 */
const slowMo = Number(process.env.SLOWMO) || 0;

export default defineConfig({
  testDir: './tests',
  /* Maximum time one test can run. */
  timeout: 30_000,
  /* Run all tests in files in parallel. */
  fullyParallel: true,
  /* Fail the build on CI if test.only is accidentally committed. */
  forbidOnly: isCI,
  /* Retry once on CI, never locally. */
  retries: isCI ? 1 : 0,
  /* Limit workers on CI for stability; use the machine default locally. */
  workers: isCI ? 2 : undefined,
  /* Reporters: HTML (into test-report) + list for console output. */
  reporter: [
    ['html', { outputFolder: 'test-report', open: 'never' }],
    ['list'],
  ],
  /* Shared settings for all the projects below. */
  use: {
    baseURL: 'https://shop.polymer-project.org',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
    /* slowMo delays every action so the UI is observable in headed mode. */
    launchOptions: { slowMo },
  },
  /* Configure projects — Chromium only for this project. */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
