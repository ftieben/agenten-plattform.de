import { defineConfig, devices } from '@playwright/test';

// Zwei statische Server: dist (ohne GA-ID) und dist-ga (mit PUBLIC_GA_ID=G-TEST123).
// Vorher `pnpm build:e2e` ausführen (erzeugt beide Ordner).
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://127.0.0.1:4321' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'node scripts/serve-static.mjs dist 4321',
      url: 'http://127.0.0.1:4321/',
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'node scripts/serve-static.mjs dist-ga 4322',
      url: 'http://127.0.0.1:4322/',
      reuseExistingServer: !process.env.CI,
    },
  ],
});
