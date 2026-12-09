import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// Architektur-Konfigurator (R1 bis R4, R8.3). Produkt- und Komponenten-IDs sind Dateinamen im Content.
const KOMPONENTE = 'runtime';
const PRODUKT = 'kubernetes'; // gehört zu `runtime` und `betriebsmodelle`
const PRODUKT_2 = 'stackit-ske'; // ebenfalls `runtime`

const tile = (page: Page, slug = KOMPONENTE) => page.locator(`a.tile[data-slug="${slug}"]`);
const panel = (page: Page) => page.locator('#product-panel');
const count = (page: Page) => page.locator('[data-sel-count]');
const bar = (page: Page, name: string | RegExp) =>
  page.locator('[data-selection-bar]').getByRole('button', { name });

async function openPanel(page: Page, slug = KOMPONENTE) {
  await tile(page, slug).click();
  await expect(panel(page)).toBeVisible();
}

async function pick(page: Page, product: string) {
  await panel(page).locator(`input[data-product="${product}"]`).check();
}

async function selectKubernetes(page: Page) {
  await page.goto('/');
  await openPanel(page);
  await pick(page, PRODUKT);
  await expect(count(page)).toHaveText('1 Produkt gewählt');
}

test.describe('Panel', () => {
  test('Klick öffnet Panel, Fokus auf Überschrift, Escape schließt und stellt Fokus wieder her', async ({
    page,
  }) => {
    await page.goto('/');
    const t = tile(page);
    await t.click();
    await expect(panel(page)).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
    await expect(t).toHaveAttribute('aria-expanded', 'true');
    const heading = panel(page).locator('[data-panel-heading]');
    await expect(heading).toBeFocused();
    await expect(panel(page)).toHaveAccessibleName(await heading.innerText());

    await page.keyboard.press('Escape');
    await expect(panel(page)).toBeHidden();
    await expect(t).toHaveAttribute('aria-expanded', 'false');
    await expect(t).toBeFocused();
  });

  test('Strg-Klick und Direktlink navigieren zur Unterseite', async ({ page, context }) => {
    await page.goto('/');
    const popup = context.waitForEvent('page');
    await tile(page).click({ modifiers: ['Control'] });
    const newPage = await popup;
    await newPage.waitForLoadState();
    expect(newPage.url()).toMatch(/\/komponenten\/runtime\/?$/);
    await expect(panel(page)).toBeHidden();

    await page.goto(await tile(page).evaluate((a: HTMLAnchorElement) => a.href));
    await expect(page).toHaveURL(/\/komponenten\/runtime\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});

test.describe('Auswahl und Zustand', () => {
  test('Produkt wählen aktualisiert Zähler, Chips und Hash', async ({ page }) => {
    await page.goto('/');
    await expect(count(page)).toHaveText('Keine Produkte gewählt');
    await openPanel(page);
    await pick(page, PRODUKT);
    await expect(count(page)).toHaveText('1 Produkt gewählt');
    await expect(tile(page).locator('.tile__count')).toHaveText('1');
    await expect(tile(page).locator('.tile__chip')).toContainText('Kubernetes');
    // Dasselbe Produkt bedient auch `betriebsmodelle`.
    await expect(tile(page, 'betriebsmodelle').locator('.tile__count')).toHaveText('1');
    await expect.poll(() => page.evaluate(() => location.hash)).toBe(`#sel=${PRODUKT}`);

    await pick(page, PRODUKT_2);
    await expect(count(page)).toHaveText('2 Produkte gewählt');
    await expect.poll(() => page.evaluate(() => location.hash)).toBe(`#sel=${[PRODUKT, PRODUKT_2].sort().join(',')}`);
  });

  test('Neuladen stellt die Auswahl wieder her', async ({ page }) => {
    await selectKubernetes(page);
    await page.reload();
    await expect(count(page)).toHaveText('1 Produkt gewählt');
    await expect(tile(page).locator('.tile__count')).toHaveText('1');
    await openPanel(page);
    await expect(panel(page).locator(`input[data-product="${PRODUKT}"]`)).toBeChecked();
  });

  test('Teilen-Link stellt die Auswahl in frischem Kontext wieder her', async ({ page, browser, baseURL }) => {
    await selectKubernetes(page);
    const url = page.url();
    expect(url).toContain(`#sel=${PRODUKT}`);
    const fresh = await browser.newContext({ baseURL });
    try {
      const p2 = await fresh.newPage();
      await p2.goto(url);
      await expect(count(p2)).toHaveText('1 Produkt gewählt');
      await expect(tile(p2).locator('.tile__count')).toHaveText('1');
    } finally {
      await fresh.close();
    }
  });

  test('Ungültige IDs im Hash werden ignoriert', async ({ page }) => {
    await page.goto(`/#sel=${PRODUKT},gibt-es-nicht,x:y`);
    await expect(count(page)).toHaveText('1 Produkt gewählt');
    await expect(tile(page).locator('.tile__count')).toHaveText('1');
    // Die nächste Änderung schreibt nur gültige IDs zurück.
    await openPanel(page);
    await pick(page, PRODUKT_2);
    await expect(count(page)).toHaveText('2 Produkte gewählt');
    await expect
      .poll(() => page.evaluate(() => location.hash))
      .toBe(`#sel=${[PRODUKT, PRODUKT_2].sort().join(',')}`);
  });

  test('Hash mit unerlaubten Zeichen ergibt leere Auswahl', async ({ page }) => {
    await page.goto(`/#sel=${PRODUKT}<script>`);
    await expect(count(page)).toHaveText('Keine Produkte gewählt');
    await expect(page.locator('.tile__count')).toHaveCount(0);
  });

  test('Zurücksetzen und Rückgängig', async ({ page }) => {
    await selectKubernetes(page);
    await bar(page, 'Zurücksetzen').click();
    await expect(count(page)).toHaveText('Keine Produkte gewählt');
    await expect(page.locator('.tile__count')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => location.hash)).toBe('');
    const undo = bar(page, 'Rückgängig');
    await expect(undo).toBeVisible();
    await undo.click();
    await expect(count(page)).toHaveText('1 Produkt gewählt');
    await expect(tile(page).locator('.tile__count')).toHaveText('1');
    await expect(undo).toBeHidden();
  });
});

test.describe('Export', () => {
  async function exportAs(page: Page, format: 'svg' | 'png') {
    await bar(page, 'Zeichnung exportieren').click();
    const dlg = page.locator('dialog[data-export-dialog]');
    await expect(dlg).toBeVisible();
    await dlg.locator(`input[name="format"][value="${format}"]`).check();
    const download = page.waitForEvent('download');
    await dlg.getByRole('button', { name: 'Herunterladen' }).click();
    const d = await download;
    await expect(dlg).toBeHidden();
    return d;
  }

  test('Export ist bei leerer Auswahl deaktiviert', async ({ page }) => {
    await page.goto('/');
    await expect(bar(page, 'Zeichnung exportieren')).toBeDisabled();
  });

  test('SVG-Download enthält das Wasserzeichen', async ({ page }) => {
    await selectKubernetes(page);
    const d = await exportAs(page, 'svg');
    expect(d.suggestedFilename()).toMatch(/^agenten-plattform-\d{4}-\d{2}-\d{2}\.svg$/);
    const svg = readFileSync((await d.path())!, 'utf8');
    expect(svg).toContain('<svg');
    expect(svg).toContain('agenten-plattform.de');
    expect(svg).toContain('Kubernetes');
  });

  test('PNG-Download ist mindestens 2000 px breit', async ({ page }) => {
    await selectKubernetes(page);
    const d = await exportAs(page, 'png');
    expect(d.suggestedFilename()).toMatch(/^agenten-plattform-\d{4}-\d{2}-\d{2}\.png$/);
    const buf = readFileSync((await d.path())!);
    expect(buf.subarray(1, 4).toString('latin1')).toBe('PNG');
    expect(buf.readUInt32BE(16)).toBeGreaterThanOrEqual(2000);
  });
});

test.describe('Prompt-Dialog', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

  async function openPrompt(page: Page) {
    await bar(page, 'Prompt erzeugen').click();
    const dlg = page.locator('dialog[data-prompt-dialog]');
    await expect(dlg).toBeVisible();
    return dlg;
  }

  const ZIELE: [string, string][] = [
    ['kubernetes', 'Kubernetes'],
    ['gcp', 'Google Cloud (GCP)'],
    ['aws', 'Amazon Web Services (AWS)'],
    ['stackit', 'STACKIT'],
  ];

  for (const [ziel, label] of ZIELE) {
    test(`Prompt für ${label}: ohne Platzhalter, mit Quellenzeile`, async ({ page }) => {
      await selectKubernetes(page);
      const dlg = await openPrompt(page);
      await dlg.getByRole('radio', { name: label }).check();
      const out = dlg.locator('[data-prompt-output]');
      await expect.poll(async () => (await out.inputValue()).length).toBeGreaterThan(200);
      const text = await out.inputValue();
      expect(text).not.toContain('{{');
      expect(text).toContain('Quelle und Auswahl:');
      expect(text).toContain(`sel=${PRODUKT}`);
      expect(text).toContain('Kubernetes');
      // Kubernetes ist die Vorauswahl, daher löst das Anklicken keine Änderung (und keinen Hash-Eintrag) aus.
      if (ziel !== 'kubernetes') {
        await expect.poll(() => page.evaluate(() => location.hash)).toContain(`ziel=${ziel}`);
      }
    });
  }

  test('Prompt bearbeiten, kopieren und als Markdown herunterladen', async ({ page }) => {
    await selectKubernetes(page);
    const dlg = await openPrompt(page);
    const out = dlg.locator('[data-prompt-output]');
    await expect(out).not.toHaveValue('');
    const edited = `${await out.inputValue()}\n\nEigene Ergänzung E2E`;
    await out.fill(edited);
    await expect(dlg.getByRole('button', { name: /Zurücksetzen auf generierten Text/ })).toBeVisible();

    await dlg.getByRole('button', { name: 'Kopieren' }).click();
    await expect(dlg.locator('[data-prompt-notice]')).toContainText('kopiert');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(edited);

    const download = page.waitForEvent('download');
    await dlg.getByRole('button', { name: 'Als Markdown herunterladen' }).click();
    const d = await download;
    expect(d.suggestedFilename()).toMatch(/^agenten-plattform-prompt-\d{4}-\d{2}-\d{2}\.md$/);
    expect(readFileSync((await d.path())!, 'utf8')).toBe(edited);
  });

  test('stackit.guru: Hinweis nur bei STACKIT, Checkbox steuert die Zeile', async ({ page }) => {
    await selectKubernetes(page);
    const dlg = await openPrompt(page);
    const out = dlg.locator('[data-prompt-output]');
    const hint = dlg.locator('[data-guru-hint]');
    const option = dlg.getByRole('checkbox', { name: /stackit\.guru/ });

    for (const label of ['Kubernetes', 'Google Cloud (GCP)', 'Amazon Web Services (AWS)']) {
      await dlg.getByRole('radio', { name: label }).check();
      await expect(hint).toBeHidden();
      await expect(option).toBeHidden();
      expect(await out.inputValue()).not.toContain('stackit.guru');
    }

    await dlg.getByRole('radio', { name: 'STACKIT' }).check();
    await expect(hint).toBeVisible();
    await expect(hint.getByRole('link', { name: /stackit\.guru/ })).toHaveAttribute('href', /stackit\.guru/);
    await expect(option).toBeVisible();
    await expect(option).toBeChecked();
    await expect(out).toHaveValue(/Weiterführend für Menschen[^\n]*stackit\.guru/);

    await option.uncheck();
    await expect(out).not.toHaveValue(/stackit\.guru/);
    await option.check();
    await expect(out).toHaveValue(/stackit\.guru/);
  });
});

test.describe('Beispiele und Zielkonflikte', () => {
  test('Beispiel ersetzt die Auswahl und lässt sich rückgängig machen', async ({ page }) => {
    await selectKubernetes(page);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: /Mittelstand/ }).click();
    await expect(count(page)).toHaveText('8 Produkte gewählt');
    await bar(page, 'Rückgängig').click();
    await expect(count(page)).toHaveText('1 Produkt gewählt');
  });

  test('Zielplattform wird vorgeschlagen, Konflikt gemeldet und per Klick gelöst', async ({ page }) => {
    await page.goto('/#sel=stackit,stackit-ske');
    await bar(page, 'Prompt erzeugen').click();
    const dlg = page.locator('dialog[data-prompt-dialog]');
    const konflikt = dlg.locator('[data-prompt-konflikt]');
    await expect(dlg.getByRole('radio', { name: 'STACKIT' })).toBeChecked();
    await expect(konflikt).toBeEmpty();

    await dlg.getByRole('radio', { name: /AWS/ }).check();
    await expect(konflikt).toContainText('Passt nicht zu Amazon Web Services');
    await expect(dlg.locator('[data-prompt-output]')).toHaveValue(/Zielkonflikt/);

    await konflikt.getByRole('button', { name: 'Zu STACKIT wechseln' }).click();
    await expect(dlg.getByRole('radio', { name: 'STACKIT' })).toBeChecked();
    await expect(konflikt).toBeEmpty();
    await expect(dlg.locator('[data-prompt-output]')).not.toHaveValue(/Zielkonflikt/);
  });
});

test.describe('Ohne JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('Kachel-Link navigiert, Komponentenseite listet Produkte', async ({ page }) => {
    await page.goto('/');
    await expect(panel(page)).toBeHidden();
    await expect(page.locator('[data-selection-bar]')).toBeHidden();
    await tile(page).click();
    await expect(page).toHaveURL(/\/komponenten\/runtime\/?$/);
    const list = page.locator('.product-list');
    await expect(list).toBeVisible();
    await expect(list.getByText('Kubernetes', { exact: true })).toBeVisible();
    await expect(list.locator('input[type="checkbox"]')).toHaveCount(0);
  });
});

test.describe('Mobil', () => {
  test.use({ viewport: { width: 375, height: 800 } });

  test('Panel öffnet per Tipp, Auswahl funktioniert, Escape schließt', async ({ page }) => {
    await page.goto('/');
    await tile(page).scrollIntoViewIfNeeded();
    await tile(page).click();
    await expect(tile(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(panel(page)).toBeVisible();
    await expect(panel(page).locator('[data-panel-heading]')).toBeFocused();
    await expect(panel(page)).toBeInViewport();
    await pick(page, PRODUKT);
    await expect(count(page)).toHaveText('1 Produkt gewählt');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth),
    ).toBe(false);
    await tile(page).click();
    await expect(panel(page)).toBeHidden();
    await expect(tile(page)).toHaveAttribute('aria-expanded', 'false');
  });

  // R1.8: Mobil steht das Panel inline direkt unter der Kachel, Desktop unter der Zeichnung.
  test('Mobil: Panel steht unter der geöffneten Kachel (Akkordeon)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/');
    await tile(page).click();
    await expect(panel(page)).toBeVisible();
    await expect(panel(page)).toHaveAttribute('data-inline', '');
    const t = (await tile(page).boundingBox())!;
    const p = (await panel(page).boundingBox())!;
    expect(p.y).toBeGreaterThanOrEqual(t.y + t.height);
    expect(p.y - (t.y + t.height)).toBeLessThan(200);
    await expect(tile(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(panel(page).locator('[data-panel-heading]')).toBeFocused();

    // Viewport-Wechsel: Panel wandert unter die Zeichnung, bleibt geöffnet.
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(panel(page)).toBeVisible();
    await expect(panel(page)).not.toHaveAttribute('data-inline', '');
    expect(await panel(page).evaluate((el) => !!el.closest('.layer__tiles'))).toBe(false);

    await page.setViewportSize({ width: 390, height: 800 });
    await expect(panel(page)).toHaveAttribute('data-inline', '');

    await page.keyboard.press('Escape');
    await expect(panel(page)).toBeHidden();
    expect(await panel(page).evaluate((el) => !!el.closest('.layer__tiles'))).toBe(false);
  });

  test('Desktop: Panel steht als Seitenleiste am rechten Rand, die Zeichnung verschiebt sich nicht', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    const tileTop = async () => (await tile(page).boundingBox())!.y + (await page.evaluate(() => scrollY));
    const before = await tileTop();
    await tile(page).click();
    await expect(panel(page)).toBeVisible();
    await panel(page).evaluate((el) => Promise.all(el.getAnimations().map((x) => x.finished)));
    const p = (await panel(page).boundingBox())!;
    expect(p.y).toBe(0);
    expect(Math.abs(p.x + p.width - (await page.evaluate(() => document.documentElement.clientWidth)))).toBeLessThan(1);
    // Die Kachel darf im Hover um wenige Pixel angehoben sein.
    expect(Math.abs((await tileTop()) - before)).toBeLessThan(5);
  });
});
