import { readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// Erwartete Anzahlen aus den Content-Dateien ableiten statt hartkodieren.
const count = (dir: string) => readdirSync(`src/content/${dir}`).filter((f) => f.endsWith('.md')).length;
const KOMPONENTEN = count('komponenten');
const KATEGORIEN = count('kategorien');

test.describe('Startseite (Desktop)', () => {
  test('zeigt alle Ebenen und alle Kacheln', async ({ page }) => {
    await page.goto('/');
    expect(KOMPONENTEN).toBeGreaterThan(0);
    const layers = page.locator('[data-architecture] .layer');
    await expect(layers).toHaveCount(KATEGORIEN);
    for (const layer of await layers.all()) {
      await expect(layer.getByRole('heading', { level: 3 })).toBeVisible();
    }
    const tiles = page.locator('[data-architecture] a.tile');
    await expect(tiles).toHaveCount(KOMPONENTEN);
    for (const tile of await tiles.all()) await expect(tile).toBeVisible();
  });

  test('Tastatur: Tab erreicht Kacheln, Pfeiltasten wechseln, Fokus sichtbar, Panel und verwandte Kacheln', async ({
    page,
  }) => {
    await page.goto('/');
    const tiles = page.locator('[data-architecture] a.tile');
    const isTile = () => page.evaluate(() => document.activeElement?.matches('a.tile') ?? false);

    // Tab-Reihenfolge erreicht irgendwann die erste Kachel
    let reached = false;
    for (let i = 0; i < 40 && !reached; i++) {
      await page.keyboard.press('Tab');
      reached = await isTile();
    }
    expect(reached, 'Tab erreicht eine Kachel').toBe(true);

    // Sichtbarer Fokusring
    const outline = await page.evaluate(() => {
      const s = getComputedStyle(document.activeElement as Element);
      return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
    });
    expect(outline.style).not.toBe('none');
    expect(outline.width).toBeGreaterThan(0);

    // Pfeiltasten: nächste/vorherige Kachel
    const first = await page.evaluate(() => document.activeElement?.getAttribute('data-slug'));
    await page.keyboard.press('ArrowRight');
    const second = await page.evaluate(() => document.activeElement?.getAttribute('data-slug'));
    expect(second).not.toBe(first);
    await page.keyboard.press('ArrowLeft');
    expect(await page.evaluate(() => document.activeElement?.getAttribute('data-slug'))).toBe(first);

    // Detail-Panel und verwandte Kacheln bei Fokus (Gateway verweist auf andere Komponenten)
    const gateway = page.locator('a.tile[data-slug="gateway"]');
    await gateway.focus();
    const panel = page.getByRole('region', { name: 'Komponentendetails' });
    await expect(panel.getByRole('heading', { name: 'Gateway' })).toBeVisible();
    const related = (await gateway.getAttribute('data-related'))!.split(' ').filter(Boolean);
    expect(related.length).toBeGreaterThan(0);
    for (const slug of related) {
      await expect(page.locator(`a.tile[data-slug="${slug}"]`)).toHaveAttribute('data-related-active', '');
    }
    await expect(tiles.filter({ has: page.locator('xpath=self::*[@data-active]') })).toHaveCount(1);
  });

  // Haupt-Spec R1.3 (angepasst): Einfacher Klick oder Enter öffnet das Produktpanel,
  // Strg-/Cmd-Klick und der Direktlink navigieren zur Unterseite.
  test('Enter auf fokussierter Kachel öffnet das Panel, Direktlink navigiert zur Unterseite', async ({ page }) => {
    await page.goto('/');
    await page.locator('a.tile[data-slug="gateway"]').focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('#product-panel')).toBeVisible();
    await expect(page.locator('#product-panel [data-panel-heading]')).toHaveText('Gateway');

    const href = await page.locator('a.tile[data-slug="gateway"]').getAttribute('href');
    await page.goto(href!);
    await expect(page).toHaveURL(/\/komponenten\/gateway\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});

test.describe('Infofenster und Beziehungslinien', () => {
  test('Aktionsleiste verdeckt das Infofenster nicht, Linien liegen unter den Kacheln', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.getByRole('button', { name: /Mittelstand/ }).click();
    await expect(page.locator('.selection-bar')).toBeVisible();
    const kachel = page.locator('a.tile[data-slug="optimierung"]');
    await kachel.evaluate((e) => {
      const unten = document.querySelector('.selection-bar')!.getBoundingClientRect().top;
      window.scrollBy({ top: e.getBoundingClientRect().bottom - unten + 60, behavior: 'instant' });
    });
    await kachel.hover();
    const panel = page.locator('.arch-panel');
    await expect(panel.getByRole('heading', { name: 'Optimierung' })).toBeVisible();
    const p = (await panel.boundingBox())!;
    const bar = (await page.locator('.selection-bar').boundingBox())!;
    expect(p.y + p.height <= bar.y || p.y >= bar.y + bar.height).toBe(true);

    const z = (sel: string) => page.locator(sel).first().evaluate((e) => Number(getComputedStyle(e).zIndex));
    expect(await z('a.tile')).toBeGreaterThan(await z('.arch-relations'));
    expect(await z('.arch-panel')).toBeGreaterThan(await z('.selection-bar'));
    // Keine Transparenz an der Kachel selbst, sonst scheinen die Linien durch.
    await expect(page.locator('a.tile[data-slug="simulation"]')).toHaveCSS('opacity', '1');
  });
});

test.describe('Startseite ohne JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('Ebenen und Kacheln bleiben als Links nutzbar', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-architecture] a.tile')).toHaveCount(KOMPONENTEN);
    await expect(page.locator('[data-architecture] .layer__title a')).toHaveCount(KATEGORIEN);
    const hrefs = await page.locator('[data-architecture] a.tile').evaluateAll((els) =>
      els.map((e) => e.getAttribute('href')),
    );
    expect(hrefs.every((h) => h?.startsWith('/komponenten/'))).toBe(true);
  });
});

test.describe('Startseite (Mobil)', () => {
  test.use({ viewport: { width: 375, height: 800 } });

  test('Ebenen und Kacheln sind gestapelt', async ({ page }) => {
    await page.goto('/');
    const layers = await page.locator('[data-architecture] .layer').all();
    const boxes = [];
    for (const l of layers) boxes.push((await l.boundingBox())!);
    for (let i = 1; i < boxes.length; i++) {
      expect(boxes[i].y).toBeGreaterThanOrEqual(boxes[i - 1].y + boxes[i - 1].height - 1);
      expect(Math.abs(boxes[i].x - boxes[0].x)).toBeLessThan(1);
    }
    // Einspaltig: alle Kacheln einer Ebene haben dieselbe x-Position
    const tiles = await layers[0].locator('a.tile').all();
    const xs = await Promise.all(tiles.map(async (t) => Math.round((await t.boundingBox())!.x)));
    expect(new Set(xs).size).toBe(1);
    // Kein horizontales Scrollen
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });

  // Die Kachel ist der Akkordeon-Schalter (a.tile mit aria-expanded/aria-controls), das Panel folgt inline.
  test('Akkordeon-Kachel hat aria-expanded und aria-controls', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/');
    const toggle = page.locator('[data-architecture] a.tile[data-slug]').first();
    await toggle.hover(); // lädt das Panel-Modul
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toHaveAttribute('aria-controls', 'product-panel');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#product-panel')).toBeVisible();
  });
});
