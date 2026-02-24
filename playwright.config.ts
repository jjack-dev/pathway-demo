import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  retries: 0,
  use: {
    baseURL: 'http://localhost:3002',
    headless: true,
    viewport: { width: 390, height: 844 }, // iPhone 14 size (default for seeker)
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'pnpm dev --port 3002',
    port: 3002,
    timeout: 30000,
    reuseExistingServer: true,
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
  ],
});
