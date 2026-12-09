import { expect, test, type Page } from '@playwright/test';

// Visuelle Regression der Architektur-Zeichnung (R10.10, R10.11).
// Stabile Fixtures: leere Auswahl (kein Hash, leerer localStorage), Light Mode,
// Reduced Motion, Animationen/Caret aus, Beziehungslinien fertig gezeichnet.
const VIEWPORTS = [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'mobil-390', width: 390, height: 844 },
] as const;

async function prepare(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.clear();
    } catch {
      /* ignorieren */
    }
  });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({
    // Klebende Elemente ausblenden: Sie lägen sonst über der Zeichnung.
    content: `.site-header { display: none !important; } *, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; scroll-behavior: auto !important; }`,
  });
  const arch = page.locator('[data-architecture]');
  await arch.scrollIntoViewIfNeeded();
  await expect(arch.locator('a.tile').first()).toBeVisible();
  // Relations-Overlay (falls vorhanden) aufbauen lassen.
  await page.waitForTimeout(300);
  return arch;
}

for (const vp of VIEWPORTS) {
  test(`Architektur-Zeichnung ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    const arch = await prepare(page);
    await expect(arch).toHaveScreenshot(`architektur-${vp.name}.png`);
  });
}
