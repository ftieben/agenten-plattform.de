import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const pages = [
  { name: 'Startseite', path: '/' },
  { name: 'Komponentenseite', path: '/komponenten/gateway' },
  { name: 'Kategorieseite', path: '/kategorien/govern' },
];

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`axe, Farbschema ${scheme}`, () => {
    for (const p of pages) {
      test(`${p.name} hat keine Verstöße`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto(p.path);
        const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        const summary = results.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.map((n) => n.target.join(' ') + ' :: ' + (n.any[0]?.message ?? '')),
        }));
        expect(summary).toEqual([]);
      });
    }

    // Seite mit Consent-Banner (GA-Build)
    test(`Startseite mit Consent-Banner hat keine Verstöße`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('http://127.0.0.1:4322/');
      await expect(page.locator('#consent-banner')).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      const summary = results.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => n.target.join(' ') + ' :: ' + (n.any[0]?.message ?? '')),
      }));
      expect(summary).toEqual([]);
    });
  });
}
