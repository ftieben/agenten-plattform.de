// Platzhalter-Renderer für Prompt-Vorlagen (R6.2).
// Rein und ohne Abhängigkeiten: wird im Browser und im Build-Check (Node) genutzt.
// Nur erasable TypeScript-Syntax verwenden, damit Node die Datei direkt ausführen kann.

/** Erlaubte Platzhalter laut Design. */
export const ALLOWED_PLACEHOLDERS = [
  'ziel',
  'iac',
  'stackit_guru_zeile',
  'komponenten',
  'anforderungen',
  'region',
  'umgebung',
  'freitext',
  'link',
  'datum',
] as const;

export type PlaceholderName = (typeof ALLOWED_PLACEHOLDERS)[number];
export type TemplateValues = Partial<Record<PlaceholderName, string>>;

export type TemplateErrorKind = 'unknown' | 'unresolved';

export class TemplateError extends Error {
  readonly kind: TemplateErrorKind;
  readonly placeholders: string[];
  constructor(kind: TemplateErrorKind, placeholders: string[]) {
    const label = kind === 'unknown' ? 'Unbekannte Platzhalter' : 'Nicht aufgelöste Platzhalter';
    super(`${label}: ${placeholders.map((p) => `{{${p}}}`).join(', ')}`);
    this.name = 'TemplateError';
    this.kind = kind;
    this.placeholders = placeholders;
  }
}

// `{{name}}` mit optionalen Leerzeichen innen. Name: Buchstaben, Ziffern, Unterstrich, Bindestrich.
const PLACEHOLDER_RE = /\{\{\s*([A-Za-z0-9_-]+)\s*\}\}/g;

const allowed: ReadonlySet<string> = new Set(ALLOWED_PLACEHOLDERS);

export function isAllowedPlaceholder(name: string): name is PlaceholderName {
  return allowed.has(name);
}

/** Liefert die Platzhalter-Namen in Reihenfolge des ersten Auftretens, ohne Duplikate. */
export function extractPlaceholders(template: string): string[] {
  const seen = new Set<string>();
  for (const m of template.matchAll(PLACEHOLDER_RE)) seen.add(m[1]);
  return [...seen];
}

/** Gibt die unbekannten Platzhalter zurück (leer = gültig). */
export function validateTemplate(template: string): TemplateError[] {
  const unknown = extractPlaceholders(template).filter((n) => !isAllowedPlaceholder(n));
  return unknown.length ? [new TemplateError('unknown', unknown)] : [];
}

/**
 * Ersetzt Platzhalter in einem Durchgang. Werte werden nicht erneut expandiert.
 * Wirft TemplateError bei unbekannten Platzhaltern oder wenn für einen verwendeten
 * Platzhalter kein Wert vorliegt. Ein leerer String ist ein gültiger Wert.
 */
export function renderTemplate(template: string, values: TemplateValues): string {
  const names = extractPlaceholders(template);
  const unknown = names.filter((n) => !isAllowedPlaceholder(n));
  if (unknown.length) throw new TemplateError('unknown', unknown);
  const lookup = values as Record<string, string | undefined>;
  const missing = names.filter((n) => typeof lookup[n] !== 'string');
  if (missing.length) throw new TemplateError('unresolved', missing);
  return template.replace(PLACEHOLDER_RE, (_m, name: string) => lookup[name] as string);
}
