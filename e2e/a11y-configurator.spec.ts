import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// R8.2: axe-Prüfung (WCAG 2.1 AA) des Konfigurators in allen relevanten Zuständen.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const tile = (page: Page, slug = 'runtime') => page.locator(`a.tile[data-slug="${slug}"]`);
const panel = (page: Page) => page.locator('#product-panel');
const bar = (page: Page, name: string | RegExp) =>
  page.locator('[data-selection-bar]').getByRole('button', { name });

async function expectNoViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const summary = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    nodes: v.nodes.map((n) => n.target.join(' ') + ' :: ' + (n.any[0]?.message ?? n.all[0]?.message ?? '')),
  }));
  expect(summary).toEqual([]);
}

async function openWithSelection(page: Page) {
  await page.goto('/');
  await tile(page).click();
  await expect(panel(page)).toBeVisible();
  await panel(page).locator('input[data-product="kubernetes"]').check();
  await panel(page).locator('input[data-product="stackit-ske"]').check();
  await expect(page.locator('[data-sel-count]')).toHaveText('2 Produkte gewählt');
}

const viewports = [
  { name: 'Desktop', size: { width: 1280, height: 900 } },
  { name: 'Mobil', size: { width: 375, height: 800 } },
];

for (const scheme of ['light', 'dark'] as const) {
  for (const vp of viewports) {
    test.describe(`axe Konfigurator, ${scheme}, ${vp.name}`, () => {
      test.use({ viewport: vp.size });
      test.beforeEach(async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
      });

      test('Startseite, Panel geschlossen', async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('[data-selection-bar]')).toBeVisible();
        await expectNoViolations(page);
      });

      test('Startseite, Panel offen mit Auswahl und Chips', async ({ page }) => {
        await openWithSelection(page);
        await expect(tile(page).locator('.tile__chip').first()).toBeVisible();
        await expectNoViolations(page);
      });

      test('Export-Dialog', async ({ page }) => {
        await openWithSelection(page);
        await bar(page, 'Zeichnung exportieren').click();
        await expect(page.locator('dialog[data-export-dialog]')).toBeVisible();
        await expectNoViolations(page);
      });

      test('Prompt-Dialog, auch im STACKIT-Zustand mit Hinweis', async ({ page }) => {
        await openWithSelection(page);
        await bar(page, 'Prompt erzeugen').click();
        const dlg = page.locator('dialog[data-prompt-dialog]');
        await expect(dlg).toBeVisible();
        await expect(dlg).toHaveAccessibleName(/.+/);
        await expectNoViolations(page);
        // `stackit-ske` passt nicht zu AWS: Konflikthinweis sichtbar.
        await dlg.getByRole('radio', { name: /AWS/ }).check();
        await expect(dlg.locator('[data-prompt-konflikt] button')).toBeVisible();
        await expectNoViolations(page);
        await dlg.getByRole('radio', { name: 'STACKIT' }).check();
        await expect(dlg.locator('[data-guru-hint]')).toBeVisible();
        await expectNoViolations(page);
      });

      test('Auswahlleiste mit Rückgängig', async ({ page }) => {
        await openWithSelection(page);
        await bar(page, 'Zurücksetzen').click();
        await expect(bar(page, 'Rückgängig')).toBeVisible();
        await expectNoViolations(page);
      });

      test('/konfigurator/vorlagen', async ({ page }) => {
        await page.goto('/konfigurator/vorlagen');
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expectNoViolations(page);
      });

      test('Komponentenseite mit Produktliste', async ({ page }) => {
        await page.goto('/komponenten/runtime');
        await expect(page.locator('.product-list')).toBeVisible();
        await expectNoViolations(page);
      });
    });
  }
}
