/**
 * Gemeinsame Daten für die Seite /konfigurator/vorlagen und deren .md-Variante (R6.3).
 */
import { getCollection } from 'astro:content';
import { ALLOWED_PLACEHOLDERS, extractPlaceholders } from './templates';
import { absoluteUrl } from './markdown';

export const VORLAGEN_PATH = '/konfigurator/vorlagen';
export const VORLAGEN_TITLE = 'Prompt-Vorlagen des Konfigurators';
export const VORLAGEN_DESCRIPTION =
  'Die Markdown-Vorlagen und Platzhalter, aus denen der Architektur-Konfigurator Infrastruktur-Prompts zusammensetzt.';

type Typ = 'basis' | 'plattform' | 'iac' | 'anforderung';

export const TYP_LABEL: Record<Typ, string> = {
  basis: 'Basis',
  plattform: 'Zielplattformen',
  iac: 'IaC-Werkzeuge',
  anforderung: 'Anforderungsbausteine',
};

const TYP_ORDER: Typ[] = ['basis', 'plattform', 'iac', 'anforderung'];

export const PLACEHOLDER_DOC: Record<(typeof ALLOWED_PLACEHOLDERS)[number], string> = {
  ziel: 'Gewählte Zielplattform (z. B. Kubernetes, GCP, AWS, STACKIT)',
  iac: 'Gewähltes IaC-Werkzeug',
  stackit_guru_zeile: 'Optionaler Verweis auf stackit.guru (nur bei STACKIT, wenn gewählt)',
  komponenten: 'Gewählte Komponenten mit Produkten, gruppiert nach Ebene',
  anforderungen: 'Gewählte Anforderungsbausteine',
  region: 'Region, z. B. europe-west3, eu-central-1 oder eu01',
  umgebung: 'Umgebung (Dev, Stage, Prod)',
  freitext: 'Eigene Anforderungen des Nutzers',
  link: 'Link auf den Konfigurator mit kodierter Auswahl',
  datum: 'Erzeugungsdatum',
};

export interface VorlageItem {
  id: string;
  title: string;
  typ: Typ;
  body: string;
  placeholders: string[];
  quelle: string;
}

export interface VorlagenGruppe {
  typ: Typ;
  label: string;
  items: VorlageItem[];
}

const titleFor = (id: string) => id.split('/').pop() as string;

export async function getVorlagenGruppen(): Promise<VorlagenGruppe[]> {
  const entries = await getCollection('prompt-vorlagen');
  return TYP_ORDER.map((typ) => ({
    typ,
    label: TYP_LABEL[typ],
    items: entries
      .filter((e) => e.data.typ === typ)
      .sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id))
      .map((e) => {
        const body = (e.body ?? '').trim();
        return {
          id: e.id,
          title: titleFor(e.id),
          typ,
          body,
          placeholders: extractPlaceholders(body),
          quelle: `src/content/prompt-vorlagen/${e.id}.md`,
        };
      }),
  })).filter((g) => g.items.length > 0);
}

/** Umschließt Text mit einem Codezaun, der länger ist als jeder Zaun im Text. */
export function fenced(text: string, lang = 'markdown'): string {
  const longest = Math.max(2, ...[...text.matchAll(/`{3,}/g)].map((m) => m[0].length));
  const fence = '`'.repeat(longest + 1);
  return `${fence}${lang}\n${text}\n${fence}`;
}

export async function vorlagenMarkdown(): Promise<string> {
  const gruppen = await getVorlagenGruppen();
  const parts = [
    `# ${VORLAGEN_TITLE}`,
    '',
    `> ${VORLAGEN_DESCRIPTION}`,
    '',
    `HTML-Version: ${absoluteUrl(`${VORLAGEN_PATH}/`)}`,
    '',
    'Der Prompt wird deterministisch aus diesen Vorlagen zusammengesetzt, ohne LLM-Aufruf. Platzhalter haben die Form `{{name}}`.',
    '',
    '## Platzhalter',
    '',
    ...ALLOWED_PLACEHOLDERS.map((p) => `- \`{{${p}}}\`: ${PLACEHOLDER_DOC[p]}`),
    '',
  ];
  for (const g of gruppen) {
    parts.push(`## ${g.label}`, '');
    for (const item of g.items) {
      parts.push(`### ${item.title}`, '', `Quelle: \`${item.quelle}\``, '');
      parts.push(
        `Platzhalter: ${item.placeholders.length ? item.placeholders.map((p) => `\`{{${p}}}\``).join(', ') : '–'}`,
        '',
        fenced(item.body),
        '',
      );
    }
  }
  return parts.join('\n');
}
