import { expect, test, type Page } from '@playwright/test';

const GA = 'http://127.0.0.1:4322'; // Build mit PUBLIC_GA_ID=G-TEST123
const NO_GA = 'http://127.0.0.1:4321'; // Build ohne GA-ID
const isGoogle = (url: string) => /googletagmanager\.com|google-analytics\.com/.test(url);

/** Zeichnet Google-Requests auf und beantwortet sie lokal (kein echtes Netzwerk). */
async function trackGoogle(page: Page): Promise<string[]> {
  const seen: string[] = [];
  await page.route(/googletagmanager\.com|google-analytics\.com/, (route) => {
    seen.push(route.request().url());
    return route.fulfill({ status: 200, contentType: 'text/javascript', body: '' });
  });
  page.on('request', (r) => {
    if (isGoogle(r.url()) && !seen.includes(r.url())) seen.push(r.url());
  });
  return seen;
}

test.describe('Consent mit GA-ID', () => {
  test('vor der Einwilligung kein Google-Request, Banner sichtbar', async ({ page }) => {
    const seen = await trackGoogle(page);
    await page.goto(GA + '/');
    await expect(page.locator('#consent-banner')).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(seen).toEqual([]);
  });

  test('Akzeptieren lädt gtag/js', async ({ page }) => {
    const seen = await trackGoogle(page);
    await page.goto(GA + '/');
    const req = page.waitForRequest((r) => /googletagmanager\.com\/gtag\/js\?id=G-TEST123/.test(r.url()));
    await page.getByRole('button', { name: 'Akzeptieren' }).click();
    await req;
    await expect(page.locator('#consent-banner')).toBeHidden();
    expect(seen.some((u) => u.includes('gtag/js'))).toBe(true);
  });

  test('Ablehnen lädt nichts, auch nicht nach Reload', async ({ page }) => {
    const seen = await trackGoogle(page);
    await page.goto(GA + '/');
    await page.getByRole('button', { name: 'Ablehnen' }).click();
    await expect(page.locator('#consent-banner')).toBeHidden();
    await page.reload();
    await page.waitForLoadState('networkidle');
    await expect(page.locator('#consent-banner')).toBeHidden();
    expect(seen).toEqual([]);
  });

  test('Widerruf über Footer #cookie-settings', async ({ page }) => {
    const seen = await trackGoogle(page);
    await page.goto(GA + '/');
    await page.getByRole('button', { name: 'Akzeptieren' }).click();
    await expect.poll(() => seen.length).toBeGreaterThan(0);
    await page.locator('#cookie-settings').click();
    await expect(page.locator('#consent-banner')).toBeVisible();
    await page.getByRole('button', { name: 'Ablehnen' }).click();
    expect(await page.evaluate(() => localStorage.getItem('consent-analytics'))).toBe('denied');
    // Nach neuem Seitenaufruf wird nichts mehr geladen
    seen.length = 0;
    await page.reload();
    await page.waitForLoadState('networkidle');
    expect(seen).toEqual([]);
  });
});

test.describe('Consent ohne GA-ID', () => {
  test('weder Banner noch Cookie-Einstellungen, kein Google-Request', async ({ page }) => {
    const seen = await trackGoogle(page);
    await page.goto(NO_GA + '/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('#consent-banner')).toHaveCount(0);
    await expect(page.locator('#cookie-settings')).toHaveCount(0);
    expect(seen).toEqual([]);
  });
});
