import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://agenten-plattform.de',
  output: 'static',
  integrations: [sitemap()],
});
