/**
 * SVG-Export der Auswahl als Architekturzeichnung (R3, R10.9).
 *
 * Reine Funktion: gleiche Eingabe (inklusive Datum) ergibt immer dieselbe SVG.
 * Das Layout wird berechnet (kein foreignObject, kein DOM). Schrift ist eine Systemschrift,
 * die Farben sind unabhängig vom Dark Mode immer die des hellen Themes.
 *
 * Erweiterungspunkte für Folgeaufgaben (3.2/3.3): `ExportHooks` (Titel, Beschreibung,
 * zusätzliche `<defs>` und ein Overlay, das als oberste Ebene gezeichnet wird, z. B. Wasserzeichen).
 */

import type { Snapshot, Ziel } from './state';

// ---------------------------------------------------------------------------
// Eingabe
// ---------------------------------------------------------------------------

export interface ExportLayer {
  id: string;
  title: string;
  order: number;
}

export type ExportBadge = 'referenz' | 'eu' | 'neu';

export interface ExportKomponente {
  id: string;
  title: string;
  /** ID der Ebene (Kategorie). */
  kategorie: string;
  order: number;
  gruppe?: string;
  badge?: ExportBadge;
  /** IDs verwandter Komponenten. */
  verwandt: string[];
}

export interface ExportProdukt {
  id: string;
  title: string;
  /** IDs der Komponenten, die das Produkt bedient. */
  komponenten: string[];
}

export interface ExportCatalog {
  layers: ExportLayer[];
  komponenten: ExportKomponente[];
  produkte: ExportProdukt[];
}

export interface ExportInput {
  snapshot: Snapshot;
  catalog: ExportCatalog;
  /** Erstellungsdatum. `Date` (UTC) oder String, bevorzugt `YYYY-MM-DD`. */
  date: Date | string;
}

export interface ExportHooks {
  /** Überschreibt den Titel (`<title>`). Standard: „Meine Agenten-Plattform“. */
  title?: string;
  /** Überschreibt die Beschreibung (`<desc>`). Standard: Textliste der Auswahl. */
  desc?: string;
  /** Zusätzliche Definitionen (z. B. `<pattern>`), wird in `<defs>` eingefügt. Muss fertiges, escaptes SVG sein. */
  defs?: string;
  /** Wird als oberste Ebene gezeichnet (z. B. Wasserzeichen). Muss fertiges, escaptes SVG sein. */
  overlay?: (size: { width: number; height: number }) => string;
}

// ---------------------------------------------------------------------------
// Hilfsfunktionen
// ---------------------------------------------------------------------------

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    // In XML 1.0 unzulässige Steuerzeichen entfernen.
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
}

export const EXPORT_TITLE = 'Meine Agenten-Plattform';

export const ZIEL_LABELS: Record<Ziel, string> = {
  kubernetes: 'Kubernetes',
  gcp: 'Google Cloud (GCP)',
  aws: 'AWS',
  stackit: 'STACKIT',
};

const BADGE_LABELS: Record<ExportBadge, string> = { referenz: 'Referenz', eu: 'EU', neu: 'Neu' };

const COLORS = {
  blue: '#2563eb',
  violet: '#7c3aed',
  layerBg: '#ffffff',
  tileBg: '#e8f0fe',
  tileBorder: '#bcd0f7',
  selectedBg: '#dbe7ff',
  selectedBorder: '#1d4ed8',
  subtitle: '#4f46e5',
  text: '#1a1f2b',
  muted: '#4a5568',
  line: '#4f46e5',
  badgeFg: '#ffffff',
  badge: { referenz: '#9a4a06', eu: '#1d4ed8', neu: '#047857' } as Record<ExportBadge, string>,
  chipBg: '#ffffff',
  headerText: '#ffffff',
};

const FONT = `system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`;

// Maße
const COLS = 4;
const TILE_W = 210;
const GAP = 16;
const FRAME_PAD = 20;
const LAYER_PAD = 24;
const LAYER_HEAD = 56;
const GROUP_HEAD = 28;
const HEADER_H = 96;
const BOTTOM_RESERVE = 44; // Platz für das Wasserzeichen unten rechts (Task 3.2)
const TILE_MIN_H = 64;
const TITLE_SIZE = 14;
const TITLE_LINE_H = 17;
const TITLE_LINES = 2;
const CHIP_H = 22;
const CHIP_GAP = 6;
const CHIP_SIZE = 11;
const CHIP_MAX_ROWS = 3;
const CHIP_PAD_X = 8;
const TILE_PAD_X = 12;

const GRID_W = COLS * TILE_W + (COLS - 1) * GAP;
const LAYER_W = GRID_W + 2 * LAYER_PAD;
export const EXPORT_WIDTH = LAYER_W + 2 * FRAME_PAD;

/** Näherung der Textbreite einer Systemschrift (ohne Messung, daher deterministisch). */
function textWidth(text: string, size: number, bold = false): number {
  let units = 0;
  for (const ch of text) {
    if (/[ilI.,:;'!|1 ]/.test(ch)) units += 0.3;
    else if (/[mwMW@]/.test(ch)) units += 0.85;
    else if (/[A-Z0-9]/.test(ch)) units += 0.64;
    else units += 0.55;
  }
  return units * size * (bold ? 1.06 : 1);
}

function truncate(text: string, maxWidth: number, size: number, bold = false): string {
  if (textWidth(text, size, bold) <= maxWidth) return text;
  const chars = [...text];
  while (chars.length > 1 && textWidth(chars.join('') + '…', size, bold) > maxWidth) chars.pop();
  return chars.join('').trimEnd() + '…';
}

/** Bricht Text an Wortgrenzen um. Letzte Zeile wird mit `…` gekürzt. Gibt auch zurück, ob gekürzt wurde. */
function wrapTitle(text: string, maxWidth: number, maxLines: number): { lines: string[]; cut: boolean } {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  let i = 0;
  for (; i < words.length; i++) {
    const candidate = current ? `${current} ${words[i]}` : words[i];
    if (textWidth(candidate, TITLE_SIZE, true) <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        // Rest in die letzte Zeile.
        current = words.slice(i).join(' ');
        i = words.length;
        break;
      }
    }
  }
  if (current) lines.push(current);
  let cut = false;
  const out = lines.map((line) => {
    const t = truncate(line, maxWidth, TITLE_SIZE, true);
    if (t !== line) cut = true;
    return t;
  });
  return { lines: out, cut };
}

function formatDate(date: Date | string): string {
  if (date instanceof Date) {
    const d = String(date.getUTCDate()).padStart(2, '0');
    const m = String(date.getUTCMonth() + 1).padStart(2, '0');
    return `${d}.${m}.${date.getUTCFullYear()}`;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
  return match ? `${match[3]}.${match[2]}.${match[1]}` : date;
}

const byOrderThenTitle = <T extends { order: number; title: string }>(a: T, b: T) =>
  a.order - b.order || a.title.localeCompare(b.title, 'de');

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------

interface ChipBox {
  label: string;
  title: string;
  x: number; // relativ zur Kachel
  y: number;
  w: number;
}

interface TileBox {
  komp: ExportKomponente;
  x: number;
  y: number;
  w: number;
  h: number;
  rowBottom: number;
  titleLines: string[];
  titleFull?: string;
  chips: ChipBox[];
  chipsTop: number;
}

interface GroupBox {
  subtitle?: string;
  subtitleY: number;
}

interface LayerBox {
  layer: ExportLayer;
  x: number;
  y: number;
  w: number;
  h: number;
  groups: GroupBox[];
  tiles: TileBox[];
}

function packChips(labels: string[], available: number): ChipBox[] {
  const rows: ChipBox[][] = [[]];
  let used = 0;
  let placed = 0;
  for (const label of labels) {
    const w = Math.min(available, textWidth(label, CHIP_SIZE) + 2 * CHIP_PAD_X);
    const need = used === 0 ? w : used + CHIP_GAP + w;
    let row = rows[rows.length - 1];
    if (need > available && row.length > 0) {
      if (rows.length === CHIP_MAX_ROWS) break;
      row = [];
      rows.push(row);
      used = 0;
    }
    row.push({
      label: truncate(label, w - 2 * CHIP_PAD_X, CHIP_SIZE),
      title: label,
      x: used === 0 ? 0 : used + CHIP_GAP,
      y: (rows.length - 1) * (CHIP_H + CHIP_GAP),
      w,
    });
    used = row[row.length - 1].x + w;
    placed++;
  }

  const lastRow = rows[rows.length - 1];
  let remaining = labels.length - placed;
  if (remaining > 0) {
    const rowUsed = () => (lastRow.length ? lastRow[lastRow.length - 1].x + lastRow[lastRow.length - 1].w : 0);
    const moreW = () => textWidth(`+${remaining}`, CHIP_SIZE, true) + 2 * CHIP_PAD_X;
    while (lastRow.length > 0 && rowUsed() + (lastRow.length ? CHIP_GAP : 0) + moreW() > available) {
      lastRow.pop();
      remaining++;
    }
    const hidden = labels.slice(labels.length - remaining);
    lastRow.push({
      label: `+${remaining}`,
      title: hidden.join(', '),
      x: lastRow.length ? rowUsed() + CHIP_GAP : 0,
      y: (rows.length - 1) * (CHIP_H + CHIP_GAP),
      w: moreW(),
    });
  }
  return rows.flat();
}

function buildTile(komp: ExportKomponente, produktTitles: string[]): Omit<TileBox, 'x' | 'y' | 'rowBottom'> {
  const inner = TILE_W - 2 * TILE_PAD_X;
  const { lines, cut } = wrapTitle(komp.title, inner, TITLE_LINES);
  const titleBottom = 18 + lines.length * TITLE_LINE_H;
  const chips = packChips(produktTitles, inner);
  const chipRows = chips.length ? Math.max(...chips.map((c) => c.y)) / (CHIP_H + CHIP_GAP) + 1 : 0;
  const chipsTop = titleBottom + 8;
  const h = Math.max(
    TILE_MIN_H,
    chipRows > 0 ? chipsTop + chipRows * CHIP_H + (chipRows - 1) * CHIP_GAP + 14 : titleBottom + 18,
  );
  return { komp, w: TILE_W, h, titleLines: lines, titleFull: cut ? komp.title : undefined, chips, chipsTop };
}

function computeLayout(input: ExportInput): { layers: LayerBox[]; width: number; height: number; tiles: Map<string, TileBox> } {
  const { catalog, snapshot } = input;
  const selected = new Set(snapshot.selection);
  const produkteByKomp = new Map<string, string[]>();
  for (const p of [...catalog.produkte].sort((a, b) => a.title.localeCompare(b.title, 'de'))) {
    if (!selected.has(p.id)) continue;
    for (const k of p.komponenten) {
      const list = produkteByKomp.get(k) ?? [];
      list.push(p.title);
      produkteByKomp.set(k, list);
    }
  }

  const layers: LayerBox[] = [];
  const tileIndex = new Map<string, TileBox>();
  let y = FRAME_PAD + HEADER_H;

  for (const layer of [...catalog.layers].sort(byOrderThenTitle)) {
    const komps = catalog.komponenten
      .filter((k) => k.kategorie === layer.id && produkteByKomp.has(k.id))
      .sort(byOrderThenTitle);
    if (komps.length === 0) continue;

    // Gruppen in Reihenfolge des ersten Auftretens. Komponenten ohne Gruppe stehen zuerst.
    const groupNames: (string | undefined)[] = [];
    for (const k of komps) if (!groupNames.includes(k.gruppe)) groupNames.push(k.gruppe);
    groupNames.sort((a, b) => (a === undefined ? -1 : b === undefined ? 1 : 0));

    const box: LayerBox = { layer, x: FRAME_PAD, y, w: LAYER_W, h: 0, groups: [], tiles: [] };
    let cy = y + LAYER_HEAD;
    for (const name of groupNames) {
      const members = komps.filter((k) => k.gruppe === name);
      const group: GroupBox = { subtitle: name, subtitleY: cy };
      if (name) cy += GROUP_HEAD;
      box.groups.push(group);

      for (let i = 0; i < members.length; i += COLS) {
        const row = members.slice(i, i + COLS).map((k) => buildTile(k, produkteByKomp.get(k.id) ?? []));
        const rowH = Math.max(...row.map((t) => t.h));
        row.forEach((t, col) => {
          const tile: TileBox = {
            ...t,
            h: rowH,
            x: FRAME_PAD + LAYER_PAD + col * (TILE_W + GAP),
            y: cy,
            rowBottom: cy + rowH,
          };
          box.tiles.push(tile);
          tileIndex.set(tile.komp.id, tile);
        });
        cy += rowH + GAP;
      }
    }
    cy = cy - GAP + LAYER_PAD;
    box.h = cy - y;
    layers.push(box);
    y = cy + GAP;
  }

  const contentBottom = layers.length ? y - GAP : FRAME_PAD + HEADER_H;
  const height = contentBottom + BOTTOM_RESERVE + FRAME_PAD;
  return { layers, width: EXPORT_WIDTH, height, tiles: tileIndex };
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

function n(value: number): string {
  return String(Math.round(value * 100) / 100);
}

function renderRelation(a: TileBox, b: TileBox): string {
  let d: string;
  let p1: [number, number];
  let p2: [number, number];

  if (a.y === b.y) {
    // Gleiche Reihe: horizontal von Seitenkante zu Seitenkante.
    const [l, r] = a.x < b.x ? [a, b] : [b, a];
    const cy = l.y + l.h / 2;
    p1 = [l.x + l.w, cy];
    p2 = [r.x, cy];
    d = `M${n(p1[0])} ${n(p1[1])}H${n(p2[0])}`;
  } else {
    const [upper, lower] = a.y < b.y ? [a, b] : [b, a];
    const ux = upper.x + upper.w / 2;
    const lx = lower.x + lower.w / 2;
    const uy = upper.y + upper.h;
    const ly = lower.y;
    const my = upper.rowBottom + GAP / 2;
    p1 = [ux, uy];
    p2 = [lx, ly];
    d = `M${n(ux)} ${n(uy)}V${n(my)}H${n(lx)}V${n(ly)}`;
  }
  return (
    `<path d="${d}"/>` +
    `<circle cx="${n(p1[0])}" cy="${n(p1[1])}" r="3.5"/>` +
    `<circle cx="${n(p2[0])}" cy="${n(p2[1])}" r="3.5"/>`
  );
}

function renderRelations(tiles: Map<string, TileBox>): string {
  const seen = new Set<string>();
  const parts: string[] = [];
  const ids = [...tiles.keys()].sort();
  for (const id of ids) {
    const a = tiles.get(id)!;
    for (const otherId of [...a.komp.verwandt].sort()) {
      const b = tiles.get(otherId); // nur sichtbare Kacheln
      if (!b || otherId === id) continue;
      const key = id < otherId ? `${id}|${otherId}` : `${otherId}|${id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      parts.push(renderRelation(a, b));
    }
  }
  if (parts.length === 0) return '';
  return (
    `<g class="relations" fill="${COLORS.line}" stroke="${COLORS.line}" stroke-width="2" stroke-dasharray="6 4" stroke-linejoin="round">` +
    parts.join('').replace(/<path /g, '<path fill="none" ').replace(/<circle /g, '<circle stroke="none" ') +
    `</g>`
  );
}

function renderTile(t: TileBox): string {
  const cx = t.x + t.w / 2;
  const titleY0 = t.y + 18 + TITLE_SIZE - 3;
  const titleText = t.titleLines
    .map((line, i) => `<tspan x="${n(cx)}" y="${n(titleY0 + i * TITLE_LINE_H)}">${escapeXml(line)}</tspan>`)
    .join('');
  const chips = t.chips
    .map((c) => {
      const x = t.x + TILE_PAD_X + c.x;
      const y = t.y + t.chipsTop + c.y;
      return (
        `<g><title>${escapeXml(c.title)}</title>` +
        `<rect x="${n(x)}" y="${n(y)}" width="${n(c.w)}" height="${CHIP_H}" rx="${CHIP_H / 2}" fill="${COLORS.chipBg}" stroke="${COLORS.selectedBorder}" stroke-width="1"/>` +
        `<text x="${n(x + c.w / 2)}" y="${n(y + CHIP_H / 2 + 4)}" text-anchor="middle" font-size="${CHIP_SIZE}" fill="${COLORS.text}">${escapeXml(c.label)}</text></g>`
      );
    })
    .join('');
  return (
    `<g class="tile" data-id="${escapeXml(t.komp.id)}">` +
    (t.titleFull ? `<title>${escapeXml(t.titleFull)}</title>` : '') +
    `<rect x="${n(t.x)}" y="${n(t.y)}" width="${t.w}" height="${n(t.h)}" rx="16" fill="${COLORS.selectedBg}" stroke="${COLORS.selectedBorder}" stroke-width="2"/>` +
    `<text text-anchor="middle" font-size="${TITLE_SIZE}" font-weight="700" fill="${COLORS.text}">${titleText}</text>` +
    chips +
    `</g>`
  );
}

function renderBadge(t: TileBox): string {
  const badge = t.komp.badge;
  if (!badge) return '';
  const label = BADGE_LABELS[badge];
  const w = textWidth(label, 10, true) + 16;
  const x = t.x + t.w - w - 10;
  const y = t.y - 9;
  return (
    `<g class="badge" data-badge-type="${escapeXml(badge)}">` +
    `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="18" rx="9" fill="${COLORS.badge[badge]}" stroke="${COLORS.layerBg}" stroke-width="1.5"/>` +
    `<text x="${n(x + w / 2)}" y="${n(y + 12.5)}" text-anchor="middle" font-size="10" font-weight="700" fill="${COLORS.badgeFg}">${escapeXml(label)}</text>` +
    `</g>`
  );
}

function renderLayer(l: LayerBox): string {
  const head = `<text x="${n(l.x + l.w / 2)}" y="${n(l.y + 34)}" text-anchor="middle" font-size="18" font-weight="700" fill="${COLORS.text}">${escapeXml(l.layer.title)}</text>`;
  const subs = l.groups
    .filter((g) => g.subtitle)
    .map(
      (g) =>
        `<text x="${n(l.x + l.w / 2)}" y="${n(g.subtitleY + 16)}" text-anchor="middle" font-size="14" font-weight="600" fill="${COLORS.subtitle}">${escapeXml(g.subtitle as string)}</text>`,
    )
    .join('');
  return (
    `<g class="layer" data-id="${escapeXml(l.layer.id)}">` +
    `<rect x="${n(l.x)}" y="${n(l.y)}" width="${n(l.w)}" height="${n(l.h)}" rx="24" fill="${COLORS.layerBg}"/>` +
    head +
    subs +
    `</g>`
  );
}

export const WATERMARK_TEXT = 'agenten-plattform.de';
const WATERMARK_PATTERN_ID = 'export-watermark';

/** Diagonal wiederholter Schriftzug (ca. 6 % Deckkraft) als `<pattern>`. */
function watermarkDefs(): string {
  return (
    `<pattern id="${WATERMARK_PATTERN_ID}" width="280" height="140" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">` +
    `<text x="140" y="75" text-anchor="middle" font-size="20" font-weight="700" fill="${COLORS.text}" fill-opacity="0.06">${escapeXml(WATERMARK_TEXT)}</text>` +
    `</pattern>`
  );
}

/** Oberste Ebene: Muster über die gesamte Fläche und Signatur unten rechts. */
function watermarkOverlay(width: number, height: number): string {
  return (
    `<g class="watermark" pointer-events="none">` +
    `<rect width="${width}" height="${n(height)}" rx="32" fill="url(#${WATERMARK_PATTERN_ID})"/>` +
    `<text x="${n(width - FRAME_PAD - 8)}" y="${n(height - FRAME_PAD - 12)}" text-anchor="end" font-size="14" font-weight="700" fill="${COLORS.headerText}" fill-opacity="0.6">${escapeXml(WATERMARK_TEXT)}</text>` +
    `</g>`
  );
}

export function defaultDescription(input: ExportInput): string {
  const { catalog, snapshot } = input;
  const selected = new Set(snapshot.selection);
  const lines: string[] = [];
  const prods = catalog.produkte.filter((p) => selected.has(p.id));
  for (const layer of [...catalog.layers].sort(byOrderThenTitle)) {
    for (const k of catalog.komponenten.filter((c) => c.kategorie === layer.id).sort(byOrderThenTitle)) {
      const names = prods
        .filter((p) => p.komponenten.includes(k.id))
        .map((p) => p.title)
        .sort((a, b) => a.localeCompare(b, 'de'));
      if (names.length) lines.push(`${layer.title} / ${k.title}: ${names.join(', ')}`);
    }
  }
  const ziel = snapshot.ziel ? ` Zielplattform: ${ZIEL_LABELS[snapshot.ziel]}.` : '';
  return lines.length ? `Ausgewählte Produkte.${ziel} ${lines.join('. ')}.` : `Keine Produkte ausgewählt.${ziel}`;
}

/** Erzeugt die SVG-Zeichnung als String. */
export function buildExportSvg(input: ExportInput, hooks: ExportHooks = {}): string {
  const { snapshot } = input;
  const layout = computeLayout(input);
  const { width, height } = layout;
  const title = hooks.title ?? EXPORT_TITLE;
  const desc = hooks.desc ?? defaultDescription(input);
  const zielLabel = snapshot.ziel ? ZIEL_LABELS[snapshot.ziel] : undefined;
  const subline = `${zielLabel ? `Zielplattform: ${zielLabel}` : 'Zielplattform: nicht gewählt'} · ${formatDate(input.date)}`;

  const header =
    `<g class="header">` +
    `<text x="${width / 2}" y="${FRAME_PAD + 44}" text-anchor="middle" font-size="28" font-weight="700" fill="${COLORS.headerText}">${escapeXml(EXPORT_TITLE)}</text>` +
    `<text x="${width / 2}" y="${FRAME_PAD + 72}" text-anchor="middle" font-size="15" fill="${COLORS.headerText}">${escapeXml(subline)}</text>` +
    `</g>`;

  const tiles = [...layout.tiles.values()];
  const body =
    layout.layers.map(renderLayer).join('') +
    renderRelations(layout.tiles) + // hinter den Kacheln
    tiles.map(renderTile).join('') +
    tiles.map(renderBadge).join('');

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${n(height)}" viewBox="0 0 ${width} ${n(height)}" role="img" aria-labelledby="export-title export-desc" font-family="${escapeXml(FONT)}">` +
    `<title id="export-title">${escapeXml(title)}</title>` +
    `<desc id="export-desc">${escapeXml(desc)}</desc>` +
    `<defs><linearGradient id="export-frame" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${COLORS.blue}"/><stop offset="1" stop-color="${COLORS.violet}"/></linearGradient>` +
    watermarkDefs() +
    (hooks.defs ?? '') +
    `</defs>` +
    `<rect width="${width}" height="${n(height)}" rx="32" fill="url(#export-frame)"/>` +
    header +
    body +
    (hooks.overlay ? hooks.overlay({ width, height }) : '') +
    watermarkOverlay(width, height) + // Wasserzeichen immer zuoberst (R3.3)
    `</svg>`
  );
}
