/**
 * Prompt-Generator (R4.1, R4.3, R4.9).
 *
 * Reine, deterministische Funktion: gleiche Eingabe (inklusive Datum und Link) ergibt immer
 * denselben Text. Kein DOM, keine Netzwerkzugriffe. Die Vorlagen und der Produktkatalog
 * kommen als Inline-JSON aus `ProductPanel.astro`.
 *
 * Aufbau: Basisvorlage, davor „Erwartete Ausgabe“ die Plattform- und die Werkzeugvorlage.
 * Jede Vorlage wird einzeln gerendert, damit Nutzereingaben (Freitext) nie als Platzhalter
 * ausgewertet werden.
 */
import { renderTemplate } from '../../lib/templates';
import type { Iac, Snapshot, Ziel } from './state';
import type { ExportKomponente, ExportLayer } from './export-svg';

// ---------------------------------------------------------------------------
// Typen
// ---------------------------------------------------------------------------

export type Umgebung = 'dev' | 'stage' | 'prod';
export type Betriebsmodell = 'gemischt' | 'gemanagt' | 'selbst-betrieben';
export type Lizenz = 'open-source' | 'kommerziell' | 'managed';
export type Herkunft = 'eu' | 'on-prem' | 'hyperscaler' | 'us' | 'sonstige';

export interface DeployHinweisKubernetes {
  helm?: string;
  image?: string;
  hinweis?: string;
}
export interface DeployHinweisDienst {
  dienst?: string;
  hinweis?: string;
}

export interface PromptProdukt {
  id: string;
  title: string;
  /** IDs der Komponenten, die das Produkt bedient. */
  komponenten: string[];
  anbieter: string;
  lizenz: Lizenz;
  herkunft: Herkunft[];
  deploy: {
    kubernetes?: DeployHinweisKubernetes;
    gcp?: DeployHinweisDienst;
    aws?: DeployHinweisDienst;
    stackit?: DeployHinweisDienst;
  };
}

export interface PromptTemplates {
  basis: string;
  plattform: Partial<Record<Ziel, string>>;
  iac: Partial<Record<Iac, string>>;
  /** Anforderungsbausteine nach ID (Dateiname), mit Reihenfolge. */
  anforderungen: Record<string, { order: number; body: string }>;
}

export interface PromptCatalog {
  layers: ExportLayer[];
  komponenten: ExportKomponente[];
  produkte: PromptProdukt[];
  templates: PromptTemplates;
}

export interface StackitGuru {
  url: string;
  label: string;
  beschreibung: string;
}

export interface PromptOptions {
  umgebung?: Umgebung;
  /** Leer oder fehlend: Standardregion der Zielplattform. */
  region?: string;
  betriebsmodell?: Betriebsmodell;
  /** IDs der Anforderungsbausteine. */
  anforderungen?: Iterable<string>;
  freitext?: string;
  /** Verweis auf stackit.guru einfügen (nur bei Ziel STACKIT wirksam). Standard: true. */
  includeStackitGuru?: boolean;
  /** Eintrag aus `site.ts`. Ohne Eintrag bleibt die Zeile leer. */
  stackitGuru?: StackitGuru;
}

export interface PromptInput {
  snapshot: Snapshot;
  catalog: PromptCatalog;
  /** `YYYY-MM-DD`. */
  date: string;
  /** Link auf die Seite mit der Auswahl. */
  link: string;
  options?: PromptOptions;
}

// ---------------------------------------------------------------------------
// Konstanten
// ---------------------------------------------------------------------------

export const UMGEBUNGEN: readonly Umgebung[] = ['dev', 'stage', 'prod'];
export const BETRIEBSMODELLE: readonly Betriebsmodell[] = ['gemischt', 'gemanagt', 'selbst-betrieben'];
export const DEFAULT_ZIEL: Ziel = 'kubernetes';
export const DEFAULT_UMGEBUNG: Umgebung = 'dev';
export const DEFAULT_BETRIEBSMODELL: Betriebsmodell = 'gemischt';

export const ZIEL_LABEL: Record<Ziel, string> = {
  kubernetes: 'Kubernetes',
  gcp: 'Google Cloud (GCP)',
  aws: 'Amazon Web Services (AWS)',
  stackit: 'STACKIT',
};

export const IAC_LABEL: Record<Iac, string> = {
  terraform: 'Terraform / OpenTofu',
  'helm-kustomize': 'Helm + Kustomize',
  pulumi: 'Pulumi',
};

export const BETRIEBSMODELL_LABEL: Record<Betriebsmodell, string> = {
  gemischt: 'Gemischt (Managed Services und selbst betriebene Komponenten)',
  gemanagt: 'Möglichst gemanagte Dienste des Zielanbieters',
  'selbst-betrieben': 'Möglichst selbst betrieben (Container, Open Source)',
};

export const LIZENZ_LABEL: Record<Lizenz, string> = {
  'open-source': 'Open Source',
  kommerziell: 'Kommerziell',
  managed: 'Managed Service',
};

export const HERKUNFT_LABEL: Record<Herkunft, string> = {
  eu: 'EU',
  'on-prem': 'On-Prem',
  hyperscaler: 'Hyperscaler',
  us: 'USA',
  sonstige: 'Sonstige',
};

export const DEFAULT_REGION: Record<Ziel, string> = {
  kubernetes: 'nicht festgelegt (bestehender Cluster)',
  gcp: 'europe-west3',
  aws: 'eu-central-1',
  stackit: 'eu01',
};

export const HINT_SELF_HOSTED = 'selbst betrieben (Container)';
export const HINT_EXTERNAL = 'externer Dienst';

const IAC_BY_ZIEL: Record<Ziel, readonly Iac[]> = {
  kubernetes: ['helm-kustomize', 'terraform'],
  gcp: ['terraform', 'pulumi'],
  aws: ['terraform', 'pulumi'],
  stackit: ['terraform', 'pulumi'],
};

/** Werkzeuge je Zielplattform. Das erste ist der Standard. */
export function iacOptions(ziel: Ziel): readonly Iac[] {
  return IAC_BY_ZIEL[ziel];
}

export function defaultIac(ziel: Ziel): Iac {
  return IAC_BY_ZIEL[ziel][0];
}

/** Gibt `iac` zurück, wenn es zur Plattform passt, sonst den Standard der Plattform. */
export function normalizeIac(ziel: Ziel, iac: Iac | undefined): Iac {
  return iac && IAC_BY_ZIEL[ziel].includes(iac) ? iac : defaultIac(ziel);
}

const MAX_REGION_LENGTH = 64;
export const MAX_FREITEXT_LENGTH = 4000;
const FREITEXT_TAG = 'anforderungen_nutzer';

// ---------------------------------------------------------------------------
// Hilfsfunktionen
// ---------------------------------------------------------------------------

function byOrderThenId<T extends { order: number; id: string }>(a: T, b: T): number {
  return a.order - b.order || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

/** Einzeilig, ohne Steuerzeichen, begrenzt. */
function sanitizeRegion(value: string | undefined, fallback: string): string {
  // eslint-disable-next-line no-control-regex
  const v = (value ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_REGION_LENGTH);
  return v || fallback;
}

/**
 * Freitext ist Daten. Er wird begrenzt, Zeilenenden werden vereinheitlicht und
 * Begrenzer-Tags entschärft, damit der Block nicht vorzeitig endet.
 */
export function sanitizeFreitext(value: string | undefined): string {
  const v = (value ?? '')
    .replace(/\r\n?/g, '\n')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .slice(0, MAX_FREITEXT_LENGTH)
    .trim();
  return v.replace(new RegExp(`<(/?)\\s*${FREITEXT_TAG}\\s*>`, 'gi'), `&lt;$1${FREITEXT_TAG}&gt;`);
}

function deployHint(p: PromptProdukt, ziel: Ziel): string {
  const fallback = p.lizenz === 'managed' ? HINT_EXTERNAL : HINT_SELF_HOSTED;
  const parts: string[] = [];
  if (ziel === 'kubernetes') {
    const d = p.deploy.kubernetes;
    if (d?.helm) parts.push(`Helm-Chart: ${d.helm}`);
    if (d?.image) parts.push(`Image: ${d.image}`);
    if (d?.hinweis) parts.push(d.hinweis);
  } else {
    const d = p.deploy[ziel];
    if (d?.dienst) parts.push(`Dienst: ${d.dienst}`);
    if (d?.hinweis) parts.push(d.hinweis);
  }
  return parts.length ? parts.join('. ') : fallback;
}

function oneLine(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

/** Komponentenliste nach Ebene, Komponente und Produkt (R4.9). */
export function buildComponentList(snapshot: Snapshot, catalog: PromptCatalog, ziel: Ziel): string {
  const selected = new Set(snapshot.selection);
  const produkte = catalog.produkte.filter((p) => selected.has(p.id));
  if (produkte.length === 0) return '(keine Produkte gewählt)';

  const layers = [...catalog.layers].sort(byOrderThenId);
  const layerRank = new Map(layers.map((l, i) => [l.id, i]));
  const komponenten = [...catalog.komponenten]
    .filter((k) => layerRank.has(k.kategorie))
    .sort((a, b) => (layerRank.get(a.kategorie) as number) - (layerRank.get(b.kategorie) as number) || byOrderThenId(a, b));
  const komponentenRank = new Map(komponenten.map((k, i) => [k.id, i]));
  const titleOf = new Map(komponenten.map((k) => [k.id, k.title]));

  // Jedes Produkt erscheint einmal, bei seiner ersten Komponente im Katalog.
  const byKomponente = new Map<string, PromptProdukt[]>();
  for (const p of produkte) {
    const ids = p.komponenten.filter((id) => komponentenRank.has(id)).sort((a, b) => (komponentenRank.get(a) as number) - (komponentenRank.get(b) as number));
    if (ids.length === 0) continue;
    const list = byKomponente.get(ids[0]) ?? [];
    list.push(p);
    byKomponente.set(ids[0], list);
  }

  const lines: string[] = [];
  for (const layer of layers) {
    const inLayer = komponenten.filter((k) => k.kategorie === layer.id && byKomponente.has(k.id));
    if (inLayer.length === 0) continue;
    if (lines.length) lines.push('');
    lines.push(`### ${oneLine(layer.title)}`);
    for (const k of inLayer) {
      lines.push('', `#### ${oneLine(k.title)}`);
      const list = (byKomponente.get(k.id) as PromptProdukt[]).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
      for (const p of list) {
        const also = p.komponenten
          .filter((id) => id !== k.id && titleOf.has(id))
          .sort((a, b) => (komponentenRank.get(a) as number) - (komponentenRank.get(b) as number))
          .map((id) => titleOf.get(id) as string);
        const herkunft = p.herkunft.map((h) => HERKUNFT_LABEL[h] ?? h).join(', ');
        let line = `- ${oneLine(p.title)} (Anbieter: ${oneLine(p.anbieter)}; Lizenz: ${LIZENZ_LABEL[p.lizenz] ?? p.lizenz}; Herkunft: ${herkunft}). Bereitstellung auf ${ZIEL_LABEL[ziel]}: ${oneLine(deployHint(p, ziel))}`;
        if (also.length) line = `${line.replace(/[.\s]+$/, '')}. Dient auch als: ${also.join(', ')}`;
        lines.push(line);
      }
    }
  }
  return lines.join('\n');
}

function buildRequirements(options: PromptOptions, catalog: PromptCatalog, umgebung: Umgebung): string {
  const modell = options.betriebsmodell ?? DEFAULT_BETRIEBSMODELL;
  const lines = [
    `- Umgebung: ${umgebung}.`,
    `- Betriebsmodell: ${BETRIEBSMODELL_LABEL[modell] ?? BETRIEBSMODELL_LABEL[DEFAULT_BETRIEBSMODELL]}. Wo für ein gewähltes Produkt eine andere Bereitstellung angegeben ist, gilt die Angabe beim Produkt.`,
  ];
  const chosen = new Set(options.anforderungen ?? []);
  const blocks = Object.entries(catalog.templates.anforderungen)
    .filter(([id]) => chosen.has(id))
    .map(([id, v]) => ({ id, order: v.order, body: v.body.trim() }))
    .sort(byOrderThenId);
  for (const b of blocks) lines.push(b.body);
  return lines.join('\n');
}

/** Entfernt Leerzeilen-Ballast, der durch leere Platzhalter entsteht. */
function tidy(text: string): string {
  return text.replace(/\n{3,}/g, '\n\n').trim();
}

// ---------------------------------------------------------------------------
// Hauptfunktion
// ---------------------------------------------------------------------------

const OUTPUT_MARKER = '\n## Erwartete Ausgabe';

/**
 * Setzt den Prompt zusammen. Wirft `TemplateError`, wenn eine Vorlage fehlt oder ungültig ist.
 */
export function buildPrompt(input: PromptInput): string {
  const { snapshot, catalog, date, link } = input;
  const options = input.options ?? {};
  const ziel: Ziel = snapshot.ziel ?? DEFAULT_ZIEL;
  const iac = normalizeIac(ziel, snapshot.iac);
  const umgebung = UMGEBUNGEN.includes(options.umgebung as Umgebung) ? (options.umgebung as Umgebung) : DEFAULT_UMGEBUNG;
  const region = sanitizeRegion(options.region, DEFAULT_REGION[ziel]);

  const g = options.stackitGuru;
  const guruZeile =
    ziel === 'stackit' && (options.includeStackitGuru ?? true) && g
      ? `Weiterführend für Menschen (inoffiziell, eigenes Angebot des Autors): ${g.label}, ${g.beschreibung}: ${g.url}`
      : '';

  const values = {
    ziel: ZIEL_LABEL[ziel],
    iac: IAC_LABEL[iac],
    stackit_guru_zeile: guruZeile,
    komponenten: buildComponentList(snapshot, catalog, ziel),
    anforderungen: buildRequirements(options, catalog, umgebung),
    region,
    umgebung,
    freitext: sanitizeFreitext(options.freitext) || '(keine)',
    link,
    datum: date,
  };

  const t = catalog.templates;
  const plattform = t.plattform[ziel];
  const werkzeug = t.iac[iac];
  if (!t.basis) throw new Error('Basisvorlage fehlt');
  if (!plattform) throw new Error(`Vorlage für Zielplattform „${ziel}“ fehlt`);
  if (!werkzeug) throw new Error(`Vorlage für Werkzeug „${iac}“ fehlt`);

  const basis = renderTemplate(t.basis, values).trim();
  const extra = [plattform, werkzeug].map((tpl) => tidy(renderTemplate(tpl, values))).join('\n\n');

  // lastIndexOf: Der Freitext steht vor dem Marker und könnte ihn selbst enthalten.
  const at = basis.lastIndexOf(OUTPUT_MARKER);
  const out = at < 0 ? `${basis}\n\n${extra}` : `${basis.slice(0, at).trimEnd()}\n\n${extra}\n${basis.slice(at)}`;
  return `${out.trimEnd()}\n`;
}
