import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  buildExportSvg,
  defaultDescription,
  escapeXml,
  EXPORT_TITLE,
  EXPORT_WIDTH,
  WATERMARK_TEXT,
  type ExportInput,
} from '../../src/scripts/configurator/export-svg';
import { exportFileName, isoDate, MIN_PNG_WIDTH, pngScale } from '../../src/scripts/configurator/export';
import type { Snapshot } from '../../src/scripts/configurator/state';
import { exportCatalog } from './fixtures';

const DATE = '2026-01-15';
const svgFor = (snapshot: Snapshot, catalog = exportCatalog) => buildExportSvg({ snapshot, catalog, date: DATE });

/** Komponenten-IDs der gezeichneten Kacheln. */
const tileIds = (svg: string) => [...svg.matchAll(/<g class="tile" data-id="([^"]+)"/g)].map((m) => m[1]).sort();
const layerIds = (svg: string) => [...svg.matchAll(/<g class="layer" data-id="([^"]+)"/g)].map((m) => m[1]);
const relationCount = (svg: string) => (svg.match(/<path fill="none" d=/g) ?? []).length;

describe('escapeXml', () => {
  it('escaped Sonderzeichen und entfernt unzulässige Steuerzeichen', () => {
    expect(escapeXml(`<a href="x">'&'</a>\u0001\u0008\n`)).toBe('&lt;a href=&quot;x&quot;&gt;&apos;&amp;&apos;&lt;/a&gt;\n');
  });

  it('Ergebnis enthält keine rohen <, >, " oder \' und keine nackten & (Property)', () => {
    // **Validates: Requirements 3.8**
    fc.assert(
      fc.property(fc.string({ unit: 'binary' }), (s) => {
        const out = escapeXml(s);
        expect(out).not.toMatch(/[<>"']/);
        expect(out).not.toMatch(/&(?!(amp|lt|gt|quot|apos);)/);
        // eslint-disable-next-line no-control-regex
        expect(out).not.toMatch(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/);
      }),
    );
  });
});

describe('buildExportSvg', () => {
  const full = svgFor({ selection: ['litellm', 'qdrant', 'rohrpost', 'langfuse'], ziel: 'stackit' });

  it('enthält Wasserzeichen als Muster und Signatur (R3.3)', () => {
    expect(full).toContain('<pattern id="export-watermark"');
    expect(full).toContain('fill="url(#export-watermark)"');
    expect(full.split(WATERMARK_TEXT).length - 1).toBeGreaterThanOrEqual(2);
    // Wasserzeichen ist die oberste Ebene.
    expect(full.lastIndexOf('<g class="watermark"')).toBeGreaterThan(full.lastIndexOf('<g class="tile"'));
    expect(full.endsWith('</g></svg>')).toBe(true);
  });

  it('hat <title> und <desc> mit der Auswahl', () => {
    expect(full).toContain(`<title id="export-title">${EXPORT_TITLE}</title>`);
    expect(full).toMatch(/<desc id="export-desc">Ausgewählte Produkte\. Zielplattform: STACKIT\. .*Qdrant.*<\/desc>/);
    expect(full).toContain('Zielplattform: STACKIT · 15.01.2026');
  });

  it('zeichnet nur Ebenen und Kacheln mit gewählten Produkten', () => {
    const svg = svgFor({ selection: ['qdrant'] });
    expect(tileIds(svg)).toEqual(['vektor-db']);
    expect(layerIds(svg)).toEqual(['daten']);
    expect(svg).not.toContain('LiteLLM');
    // Ebenen nach order: daten (10) vor laufzeit (20); leere Ebene fehlt.
    expect(layerIds(full)).toEqual(['daten', 'laufzeit']);
    expect(tileIds(full)).toEqual(['llm-gateway', 'memory', 'observability', 'vektor-db']);
  });

  it('Beziehungslinien nur zwischen sichtbaren Kacheln, ohne Dubletten', () => {
    // Sichtbar: memory, llm-gateway (Rohrpost). Paare: memory–llm-gateway.
    expect(relationCount(svgFor({ selection: ['rohrpost'] }))).toBe(1);
    // Nur vektor-db sichtbar: keine Linie.
    expect(relationCount(svgFor({ selection: ['qdrant'] }))).toBe(0);
    expect(svgFor({ selection: ['qdrant'] })).not.toContain('class="relations"');
    // Alle: llm-gateway–memory, llm-gateway–observability, memory–vektor-db.
    expect(relationCount(full)).toBe(3);
  });

  it('leere Auswahl ergibt gültige SVG ohne Kacheln', () => {
    const svg = svgFor({ selection: [] });
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
    expect(tileIds(svg)).toEqual([]);
    expect(svg).toContain('Keine Produkte ausgewählt.');
    expect(svg).toContain('Zielplattform: nicht gewählt');
    expect(svg).toContain(WATERMARK_TEXT);
  });

  it('verwendet kein foreignObject und keine externen Ressourcen', () => {
    expect(full).not.toMatch(/foreignObject/i);
    expect(full).not.toMatch(/(href|src)="https?:/);
    expect(full).not.toMatch(/<image|<script/i);
  });

  it('escaped Produkt- und Ebenentitel', () => {
    const catalog = {
      ...exportCatalog,
      layers: [{ id: 'daten', title: 'Daten & <Wissen>', order: 1 }],
      produkte: [{ id: 'evil', title: '<script>alert("x")</script>', komponenten: ['memory'] }],
    };
    const svg = svgFor({ selection: ['evil'] }, catalog);
    expect(svg).not.toContain('<script>');
    expect(svg).toContain('&lt;script&gt;');
    expect(svg).toContain('Daten &amp; &lt;Wissen&gt;');
  });

  it('ist deterministisch und unabhängig von der Auswahlreihenfolge', () => {
    const a = svgFor({ selection: ['qdrant', 'litellm', 'rohrpost'], ziel: 'aws' });
    const b = svgFor({ selection: ['rohrpost', 'litellm', 'qdrant'], ziel: 'aws' });
    expect(a).toBe(b);
    expect(buildExportSvg({ snapshot: { selection: ['qdrant'] }, catalog: exportCatalog, date: new Date('2026-01-15T00:00:00Z') })).toBe(
      svgFor({ selection: ['qdrant'] }),
    );
  });

  it('Hooks überschreiben Titel und Beschreibung, Wasserzeichen bleibt zuoberst', () => {
    const input: ExportInput = { snapshot: { selection: ['qdrant'] }, catalog: exportCatalog, date: DATE };
    const svg = buildExportSvg(input, { title: 'A & B', desc: 'D', overlay: () => '<g class="extra"/>' });
    expect(svg).toContain('<title id="export-title">A &amp; B</title>');
    expect(svg).toContain('<desc id="export-desc">D</desc>');
    expect(svg.indexOf('<g class="extra"/>')).toBeLessThan(svg.indexOf('<g class="watermark"'));
    expect(defaultDescription(input)).toBe('Ausgewählte Produkte. Daten & Wissen / Vektordatenbank: Qdrant.');
  });
});

describe('PNG und Dateiname', () => {
  it('pngScale: mindestens 2× und mindestens 2000 px', () => {
    expect(pngScale(EXPORT_WIDTH) * EXPORT_WIDTH).toBeGreaterThanOrEqual(MIN_PNG_WIDTH);
    expect(pngScale(EXPORT_WIDTH)).toBeGreaterThanOrEqual(2);
    expect(pngScale(5000)).toBe(2);
    expect(pngScale(600)).toBe(4);
  });

  it('exportFileName enthält das lokale Datum', () => {
    const now = new Date(2026, 0, 5, 12);
    expect(isoDate(now)).toBe('2026-01-05');
    expect(exportFileName('png', now)).toBe('agenten-plattform-2026-01-05.png');
    expect(exportFileName('svg', now)).toBe('agenten-plattform-2026-01-05.svg');
  });
});
