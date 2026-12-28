import { defineConfig } from '@playwright/test'

const port = 3218

// Runs against the production build, so run `pnpm build` first.
export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e.ts',
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: `http://localhost:${port}`,
    // Uses the installed Chrome on a laptop, and Playwright's own browser in CI.
    channel: process.env.CI ? undefined : 'chrome',
    trace: 'retain-on-failure',
  },
  webServer: { command: `pnpm start --port ${port}`, port },
})
