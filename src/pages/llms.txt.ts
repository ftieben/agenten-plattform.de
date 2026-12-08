import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../config/site';
import {
  PRODUKTE_DESCRIPTION,
  PRODUKTE_PATH,
  getKategorienMitKomponenten,
  komponentePath,
  mdLink,
  seitePath,
} from '../lib/markdown';
import { VORLAGEN_DESCRIPTION, VORLAGEN_PATH } from '../lib/vorlagen';

/** Seiten, die unter "Optional" (nachrangig) geführt werden. */
const OPTIONAL_SEITEN = ['impressum', 'datenschutz'];

export const GET: APIRoute = async () => {
  const gruppen = await getKategorienMitKomponenten();
  const seiten = (await getCollection('seiten')).sort((a, b) => a.data.order - b.data.order);
  const hauptseiten = seiten.filter((s) => !OPTIONAL_SEITEN.includes(s.id));
  const optional = seiten.filter((s) => OPTIONAL_SEITEN.includes(s.id));

  const sections: string[] = [
    `# ${site.name}`,
    `> Referenzarchitektur für eine souveräne Agenten-Plattform: Bausteine, Standards und Betriebsentscheidungen im Überblick, mit Fokus auf Datensouveränität. Jede Seite gibt es zusätzlich als Markdown (Endung .md). Den gesamten Inhalt in einer Datei liefert ${new URL('/llms-full.txt', site.url)}.`,
    `## Startseite\n\n- ${mdLink('Überblick', '/')}: Die Architektur im Überblick, Rohrpost und Kontakt`,
  ];

  for (const { kategorie, komponenten } of gruppen) {
    sections.push(
      [
        `## ${kategorie.data.title}`,
        '',
        `- ${mdLink(kategorie.data.title, `/kategorien/${kategorie.id}`)}: ${kategorie.data.kurz}`,
        ...komponenten.map((k) => `- ${mdLink(k.data.title, komponentePath(k.id))}: ${k.data.kurz}`),
      ].join('\n'),
    );
  }

  sections.push(
    [
      '## Seiten',
      '',
      ...hauptseiten.map((s) => `- ${mdLink(s.data.title, seitePath(s.id))}: ${s.data.description}`),
      `- ${mdLink('Produktkatalog', PRODUKTE_PATH)}: ${PRODUKTE_DESCRIPTION}`,
      `- ${mdLink('Prompt-Vorlagen', VORLAGEN_PATH)}: ${VORLAGEN_DESCRIPTION}`,
    ].join('\n'),
  );

  const guru = site.externe.stackitGuru;
  sections.push(
    [
      '## Weiterführende Angebote',
      '',
      `- [${guru.label}](${guru.url}): Inoffizielle STACKIT-Tutorials, eigenes Angebot des Autors, nicht von STACKIT`,
    ].join('\n'),
  );

  if (optional.length) {
    sections.push(
      [
        '## Optional',
        '',
        ...optional.map((s) => `- ${mdLink(s.data.title, seitePath(s.id))}: ${s.data.description}`),
      ].join('\n'),
    );
  }

  return new Response(`${sections.join('\n\n')}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
