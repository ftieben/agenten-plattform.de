/**
 * Fixtures für die Unit-Tests: echte Prompt-Vorlagen aus src/content/prompt-vorlagen
 * (per fs gelesen, wie ProductPanel.astro sie in den Katalog übernimmt) und ein kleiner,
 * fester Produktkatalog.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PromptCatalog, PromptProdukt, PromptTemplates } from '../../src/scripts/configurator/prompt';
import type { ExportCatalog } from '../../src/scripts/configurator/export-svg';

const VORLAGEN_DIR = fileURLToPath(new URL('../../src/content/prompt-vorlagen/', import.meta.url));

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.md') ? [join(dir, e.name)] : [],
  );
}

/** Minimaler Frontmatter-Parser für `key: value`-Zeilen. */
function parse(source: string): { data: Record<string, string>; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!m) throw new Error('Frontmatter fehlt');
  const data: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { data, body: m[2] };
}

export function loadTemplates(): PromptTemplates {
  const t: PromptTemplates = { basis: '', plattform: {}, iac: {}, anforderungen: {} };
  for (const file of walk(VORLAGEN_DIR).sort()) {
    const { data, body } = parse(readFileSync(file, 'utf8'));
    const id = relative(VORLAGEN_DIR, file).replace(/\.md$/, '');
    if (data.typ === 'basis') t.basis = body;
    else if (data.typ === 'plattform' && data.ziel) (t.plattform as Record<string, string>)[data.ziel] = body;
    else if (data.typ === 'iac' && data.iac) (t.iac as Record<string, string>)[data.iac] = body;
    else if (data.typ === 'anforderung') {
      t.anforderungen[id.split('/').pop() as string] = { order: Number(data.order), body };
    }
  }
  return t;
}

export const layers = [
  { id: 'laufzeit', title: 'Laufzeit', order: 20 },
  { id: 'daten', title: 'Daten & Wissen', order: 10 },
  { id: 'leer', title: 'Leere Ebene', order: 30 },
];

export const komponenten = [
  { id: 'llm-gateway', title: 'LLM-Gateway', kategorie: 'laufzeit', order: 1, badge: 'referenz' as const, verwandt: ['memory', 'observability'] },
  { id: 'observability', title: 'Observability & Tracing', kategorie: 'laufzeit', order: 2, gruppe: 'Betrieb', verwandt: ['llm-gateway'] },
  { id: 'memory', title: 'Memory', kategorie: 'daten', order: 1, badge: 'eu' as const, verwandt: ['llm-gateway', 'vektor-db'] },
  { id: 'vektor-db', title: 'Vektordatenbank', kategorie: 'daten', order: 2, verwandt: ['memory'] },
];

export const produkte: PromptProdukt[] = [
  {
    id: 'litellm',
    title: 'LiteLLM',
    komponenten: ['llm-gateway'],
    anbieter: 'BerriAI',
    lizenz: 'open-source',
    herkunft: ['us'],
    deploy: {
      kubernetes: { helm: 'oci://ghcr.io/berriai/litellm-helm', image: 'ghcr.io/berriai/litellm' },
      gcp: { dienst: 'Cloud Run', hinweis: 'Container' },
      aws: { dienst: 'ECS Fargate' },
      stackit: { dienst: 'SKE' },
    },
  },
  {
    id: 'rohrpost',
    title: 'Rohrpost',
    komponenten: ['memory', 'llm-gateway'],
    anbieter: 'Beispiel GmbH',
    lizenz: 'managed',
    herkunft: ['eu'],
    deploy: {},
  },
  {
    id: 'qdrant',
    title: 'Qdrant',
    komponenten: ['vektor-db'],
    anbieter: 'Qdrant Solutions',
    lizenz: 'open-source',
    herkunft: ['eu'],
    deploy: { kubernetes: { helm: 'qdrant/qdrant' }, stackit: { hinweis: 'Auf SKE betreiben' } },
  },
  {
    id: 'langfuse',
    title: 'Langfuse',
    komponenten: ['observability'],
    anbieter: 'Langfuse GmbH',
    lizenz: 'open-source',
    herkunft: ['eu'],
    deploy: { gcp: { dienst: 'Cloud Run' } },
  },
];

export const validIds = produkte.map((p) => p.id);

export function promptCatalog(): PromptCatalog {
  return { layers, komponenten, produkte, templates: loadTemplates() };
}

export const exportCatalog: ExportCatalog = {
  layers,
  komponenten,
  produkte: produkte.map(({ id, title, komponenten: k }) => ({ id, title, komponenten: k })),
};
