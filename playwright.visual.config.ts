import { defineConfig } from '@playwright/test';
// Visuelle Regression der Architektur-Zeichnung auf der Startseite (R10.10).
// Voraussetzung: `pnpm build:e2e` (oder `PUBLIC_GA_ID= astro build`) hat dist/ erzeugt.
// Baselines liegen in e2e-visual/*-snapshots/ und sind plattformabhängig (Linux/Chromium).
// Aktualisieren: `pnpm test:visual:update`.
export default defineConfig({
  testDir: './e2e-visual',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  snapshotPathTemplate: '{testDir}/__screenshots__/{projectName}/{arg}{ext}',
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: 'disabled' } },
  use: {
    baseURL: 'http://127.0.0.1:4323',
    colorScheme: 'light',
    reducedMotion: 'reduce',
    deviceScaleFactor: 1,
    locale: 'de-DE',
    timezoneId: 'Europe/Berlin',
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: {
    command: 'node scripts/serve-static.mjs dist 4323',
    url: 'http://127.0.0.1:4323/',
    reuseExistingServer: !process.env.CI,
  },
});
