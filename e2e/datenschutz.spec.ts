import { expect, test } from '@playwright/test';

// Die Datenschutzerklärung verspricht: keine Cookies, keine Analyse, keine Verbindungen zu Dritten.
test('Keine Cookies und keine Anfragen an fremde Hosts', async ({ page, context, baseURL }) => {
  const fremd: string[] = [];
  page.on('request', (r) => {
    const url = new URL(r.url());
    if (url.protocol.startsWith('http') && url.origin !== baseURL) fremd.push(r.url());
  });
  for (const pfad of ['/', '/komponenten/gateway', '/rohrpost', '/datenschutz']) {
    await page.goto(pfad, { waitUntil: 'networkidle' });
  }
  // Auch bei Nutzung des Konfigurators.
  await page.goto('/');
  await page.getByRole('button', { name: /Mittelstand/ }).click();
  await page.getByRole('button', { name: 'Prompt erzeugen' }).click();
  await expect(page.locator('dialog[data-prompt-dialog]')).toBeVisible();
  expect(fremd).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});
