import { describe, expect, it } from 'vitest';
import {
  ALLOWED_PLACEHOLDERS,
  extractPlaceholders,
  renderTemplate,
  TemplateError,
  validateTemplate,
} from '../../src/lib/templates';
import { loadTemplates } from './fixtures';

describe('extractPlaceholders', () => {
  it('liefert Namen in Reihenfolge des ersten Auftretens ohne Duplikate', () => {
    expect(extractPlaceholders('{{ziel}} {{ iac }} {{ziel}} {{foo-bar}}')).toEqual(['ziel', 'iac', 'foo-bar']);
  });

  it('ignoriert einfache Klammern und ungültige Namen', () => {
    expect(extractPlaceholders('{ziel} {{ }} {{a b}} {{ä}}')).toEqual([]);
  });
});

describe('validateTemplate', () => {
  it('meldet unbekannte Platzhalter', () => {
    const [err] = validateTemplate('{{ziel}} {{unbekannt}} {{auch_falsch}}');
    expect(err).toBeInstanceOf(TemplateError);
    expect(err.kind).toBe('unknown');
    expect(err.placeholders).toEqual(['unbekannt', 'auch_falsch']);
    expect(err.message).toContain('{{unbekannt}}');
  });

  it('akzeptiert alle erlaubten Platzhalter', () => {
    expect(validateTemplate(ALLOWED_PLACEHOLDERS.map((p) => `{{${p}}}`).join(' '))).toEqual([]);
  });

  it('alle echten Vorlagen sind gültig', () => {
    const t = loadTemplates();
    const all = [t.basis, ...Object.values(t.plattform), ...Object.values(t.iac), ...Object.values(t.anforderungen).map((a) => a.body)];
    expect(all.length).toBeGreaterThanOrEqual(12);
    for (const body of all) expect(validateTemplate(body as string)).toEqual([]);
  });
});

describe('renderTemplate', () => {
  it('ersetzt Platzhalter, auch mit Leerzeichen innen', () => {
    expect(renderTemplate('Ziel: {{ziel}}, Region: {{ region }}.', { ziel: 'GCP', region: 'eu' })).toBe('Ziel: GCP, Region: eu.');
  });

  it('leerer String ist ein gültiger Wert', () => {
    expect(renderTemplate('a{{stackit_guru_zeile}}b', { stackit_guru_zeile: '' })).toBe('ab');
  });

  it('wirft bei unbekannten Platzhaltern', () => {
    expect(() => renderTemplate('{{x}}', {})).toThrow(TemplateError);
    try {
      renderTemplate('{{x}} {{ziel}}', { ziel: 'a' });
    } catch (e) {
      expect((e as TemplateError).kind).toBe('unknown');
      expect((e as TemplateError).placeholders).toEqual(['x']);
    }
  });

  it('wirft bei nicht aufgelösten Platzhaltern', () => {
    try {
      renderTemplate('{{ziel}} {{iac}}', { ziel: 'a' });
      expect.unreachable();
    } catch (e) {
      expect((e as TemplateError).kind).toBe('unresolved');
      expect((e as TemplateError).placeholders).toEqual(['iac']);
    }
  });

  it('ersetzt in einem Durchgang, Werte werden nicht erneut expandiert', () => {
    expect(renderTemplate('{{freitext}}|{{ziel}}', { freitext: '{{ziel}} {{unbekannt}}', ziel: 'AWS' })).toBe(
      '{{ziel}} {{unbekannt}}|AWS',
    );
  });

  it('Sonderzeichen im Wert ($&, $1) werden wörtlich übernommen', () => {
    expect(renderTemplate('{{freitext}}', { freitext: "$& $1 $$ $'" })).toBe("$& $1 $$ $'");
  });
});
