import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../config/site';
import {
  absoluteUrl,
  getKategorienMitKomponenten,
  kategorieMarkdown,
  komponenteMarkdown,
  produkteMarkdown,
  seiteMarkdown,
} from '../lib/markdown';
import { vorlagenMarkdown } from '../lib/vorlagen';
import { GET as getIndexMarkdown } from './index.md';

const SEPARATOR = '\n\n---\n\n';

export const GET: APIRoute = async (context) => {
  const indexResponse = await getIndexMarkdown(context);
  const parts: string[] = [(await indexResponse.text()).trim()];

  const gruppen = await getKategorienMitKomponenten();
  for (const { kategorie, komponenten } of gruppen) {
    parts.push((await kategorieMarkdown(kategorie)).trim());
    for (const komponente of komponenten) parts.push((await komponenteMarkdown(komponente)).trim());
  }

  parts.push((await produkteMarkdown()).trim());
  parts.push((await vorlagenMarkdown()).trim());

  const seiten = (await getCollection('seiten')).sort((a, b) => a.data.order - b.data.order);
  for (const seite of seiten) parts.push(seiteMarkdown(seite).trim());

  const header = `<!-- ${site.name}: gesamter Inhalt als Markdown. Index: ${absoluteUrl('/llms.txt')} -->`;
  return new Response(`${header}\n\n${parts.join(SEPARATOR)}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
