import { existsSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

/** Liest `aktualisiert` aus dem Frontmatter der Inhaltsdatei zu einer URL. */
function aktualisiert(url) {
  const pfad = new URL(url).pathname.replace(/^\/|\/$/g, '');
  if (!pfad) return undefined;
  const datei = new URL(`./src/content/${pfad.includes('/') ? pfad : `seiten/${pfad}`}.md`, import.meta.url);
  if (!existsSync(datei)) return undefined;
  return readFileSync(datei, 'utf8').match(/^aktualisiert:\s*(\d{4}-\d{2}-\d{2})/m)?.[1];
}

export default defineConfig({
  site: 'https://agenten-plattform.de',
  output: 'static',
  integrations: [
    sitemap({
      serialize(item) {
        const lastmod = aktualisiert(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
});
