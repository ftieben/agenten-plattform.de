/**
 * Gemeinsame Helfer für die Markdown-Ausgabe (R9, R12.5).
 * Wird von index.md.ts und den [slug].md.ts-Endpoints (Task 6.1) genutzt.
 */
import { getCollection } from 'astro:content';
import { site } from '../config/site';

export const MARKDOWN_CONTENT_TYPE = 'text/markdown; charset=utf-8';

/** Absolute URL zu einem Pfad der Site. */
export function absoluteUrl(path: string): string {
  return new URL(path, site.url).toString();
}

/** Pfad der Markdown-Variante, z. B. `/komponenten/memory` -> `/komponenten/memory.md`. */
export function mdPath(htmlPath: string): string {
  if (htmlPath === '/' || htmlPath === '') return '/index.md';
  return `${htmlPath.replace(/\/$/, '')}.md`;
}

export const kategoriePath = (id: string) => `/kategorien/${id}`;
export const komponentePath = (id: string) => `/komponenten/${id}`;
export const seitePath = (id: string) => `/${id}`;

/** Markdown-Link `[Titel](absolute-URL.md)` auf die Markdown-Variante einer Seite. */
export function mdLink(title: string, htmlPath: string): string {
  return `[${title}](${absoluteUrl(mdPath(htmlPath))})`;
}

/** Antwort mit korrektem Content-Type für Markdown-Endpoints. */
export function markdownResponse(body: string): Response {
  const text = body.endsWith('\n') ? body : `${body}\n`;
  return new Response(text, { headers: { 'Content-Type': MARKDOWN_CONTENT_TYPE } });
}

/** CTA als Text mit Link (R12.5). */
export function ctaMarkdown(): string {
  return `Für Fragen schreiben Sie mich gerne auf LinkedIn an: [${site.social.linkedin.label}](${site.social.linkedin.url})`;
}

/** Kategorien (sortiert) mit ihren Komponenten (sortiert). */
export async function getKategorienMitKomponenten() {
  const [kategorien, komponenten] = await Promise.all([getCollection('kategorien'), getCollection('komponenten')]);
  return [...kategorien]
    .sort((a, b) => a.data.order - b.data.order)
    .map((kategorie) => ({
      kategorie,
      komponenten: komponenten
        .filter((k) => k.data.kategorie.id === kategorie.id)
        .sort((a, b) => a.data.order - b.data.order),
    }));
}

/** Schreibt interne Links `](/pfad#anker)` auf absolute `.md`-URLs um. Externe Links bleiben unverändert. */
export function rewriteInternalLinks(body: string): string {
  return body.replace(/\]\((\/[^)\s#?]*)([#?][^)\s]*)?\)/g, (match, path: string, rest = '') => {
    if (path.startsWith('//')) return match;
    return `](${absoluteUrl(mdPath(path))}${rest})`;
  });
}

/** Liefert Titel, Kurzbeschreibung, optionale Metadaten-Zeilen und den Originaltext als Markdown. */
function pageMarkdown(opts: { title: string; kurz: string; meta?: string[]; body?: string; html: string }): string {
  const parts = [`# ${opts.title}`, '', `> ${opts.kurz}`, ''];
  if (opts.meta?.length) parts.push(...opts.meta, '');
  parts.push(`HTML-Version: ${absoluteUrl(opts.html)}`, '');
  if (opts.body?.trim()) parts.push(rewriteInternalLinks(opts.body.trim()), '');
  return parts.join('\n');
}

type KomponenteEntry = Awaited<ReturnType<typeof getCollection<'komponenten'>>>[number];
type KategorieEntry = Awaited<ReturnType<typeof getCollection<'kategorien'>>>[number];
type SeiteEntry = Awaited<ReturnType<typeof getCollection<'seiten'>>>[number];

export async function komponenteMarkdown(entry: KomponenteEntry): Promise<string> {
  const d = entry.data;
  const kategorie = (await getCollection('kategorien')).find((k) => k.id === d.kategorie.id);
  const alle = await getCollection('komponenten');
  const verwandte = d.verwandt
    .map((ref) => alle.find((k) => k.id === ref.id))
    .filter((k): k is KomponenteEntry => Boolean(k));
  const meta = [
    `- Kategorie: ${kategorie ? mdLink(kategorie.data.title, kategoriePath(kategorie.id)) : d.kategorie.id}`,
    `- Standards: ${d.standards.length ? d.standards.join(', ') : '–'}`,
    `- Souveränität: ${d.souveraenitaet}`,
    `- Verwandte: ${verwandte.length ? verwandte.map((k) => mdLink(k.data.title, komponentePath(k.id))).join(', ') : '–'}`,
  ];
  if (d.extern) meta.push(`- Extern: [${d.extern.label}](${d.extern.url})`);
  return pageMarkdown({ title: d.title, kurz: d.kurz, meta, body: entry.body, html: komponentePath(entry.id) });
}

export async function kategorieMarkdown(entry: KategorieEntry): Promise<string> {
  const gruppen = await getKategorienMitKomponenten();
  const komponenten = gruppen.find((g) => g.kategorie.id === entry.id)?.komponenten ?? [];
  const meta = [
    '## Komponenten',
    '',
    ...komponenten.map((k) => `- ${mdLink(k.data.title, komponentePath(k.id))}: ${k.data.kurz}`),
  ];
  return pageMarkdown({ title: entry.data.title, kurz: entry.data.kurz, meta, body: entry.body, html: kategoriePath(entry.id) });
}

export function seiteMarkdown(entry: SeiteEntry): string {
  return pageMarkdown({ title: entry.data.title, kurz: entry.data.description, body: entry.body, html: seitePath(entry.id) });
}

/** Markdown-Überblick: je Kategorie eine Überschrift und eine Liste der Komponenten, jeweils mit `.md`-Links. */
export async function architectureOverviewMarkdown(): Promise<string> {
  const gruppen = await getKategorienMitKomponenten();
  return gruppen
    .map(({ kategorie, komponenten }) => {
      const lines = [
        `### ${mdLink(kategorie.data.title, kategoriePath(kategorie.id))}`,
        '',
        kategorie.data.kurz,
        '',
        ...komponenten.map((k) => `- ${mdLink(k.data.title, komponentePath(k.id))}: ${k.data.kurz}`),
      ];
      return lines.join('\n');
    })
    .join('\n\n');
}
