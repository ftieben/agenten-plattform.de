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
  subtitle: '#4a5568',
  text: '#1a1f2b',
  muted: '#4a5568',
  line: '#4f46e5',
  badgeFg: '#ffffff',
  badge: { referenz: '#9a4a06', eu: '#1d4ed8', neu: '#047857' } as Record<ExportBadge, string>,
  chipBg: '#ffffff',
  headerText: '#ffffff',
};

/** Ebenenfarben, identisch mit `--layer-*` (helles Theme) in global.css. */
const LAYER_COLORS: Record<string, string> = {
  build: '#1d4ed8',
  run: '#0f766e',
  govern: '#6d28d9',
  optimize: '#be185d',
  souveraenitaet: '#15803d',
};
const layerColor = (id: string) => LAYER_COLORS[id] ?? COLORS.blue;

/** Mischt eine Hex-Farbe mit Weiß. `share` ist der Farbanteil von 0 bis 1. */
function tint(hex: string, share: number): string {
  const value = parseInt(hex.slice(1), 16);
  const channel = (shift: number) => Math.round(255 - (255 - ((value >> shift) & 255)) * share);
  return `#${[16, 8, 0].map((s) => channel(s).toString(16).padStart(2, '0')).join('')}`;
}

/** Querschnittsebene: steht wie auf der Startseite als Pfeiler rechts neben den anderen Ebenen. */
const PILLAR_ID = 'souveraenitaet';

const FONT = `system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`;

// Maße
const COLS = 4;
const GAP = 16;
const FRAME_PAD = 20;
const LAYER_PAD = 24;
const LAYER_HEAD = 56;
const GROUP_HEAD = 28;
const HEADER_H = 96;
const BOTTOM_RESERVE = 44; // Platz für das Wasserzeichen unten rechts (Task 3.2)
const TILE_MIN_H = 64;
const TITLE_SIZE = 16;
const TITLE_LINE_H = 20;
const TITLE_LINES = 3;
const CHIP_H = 25;
const CHIP_GAP = 6;
const CHIP_SIZE = 13;
const CHIP_MAX_ROWS = 3;
const CHIP_PAD_X = 10;
const TILE_PAD_X = 12;

export const EXPORT_WIDTH = 1200;
const FULL_W = EXPORT_WIDTH - 2 * FRAME_PAD;
const PILLAR_W = 220;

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
  /** Höhe von Titel und Chips, zum vertikalen Zentrieren. */
  contentH: number;
}

interface GroupBox {
  subtitle?: string;
  subtitleY: number;
  /** Mitte der Gruppe. */
  cx: number;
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
    const w = Math.min(available, Math.ceil(textWidth(label, CHIP_SIZE)) + 2 * CHIP_PAD_X);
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
  // Reihen zentrieren.
  for (const row of rows) {
    const last = row[row.length - 1];
    if (!last) continue;
    const shift = (available - last.x - last.w) / 2;
    for (const chip of row) chip.x += shift;
  }
  return rows.flat();
}

function buildTile(komp: ExportKomponente, produktTitles: string[], w: number): Omit<TileBox, 'x' | 'y' | 'rowBottom'> {
  const inner = w - 2 * TILE_PAD_X;
  const { lines, cut } = wrapTitle(komp.title, inner, TITLE_LINES);
  const titleH = lines.length * TITLE_LINE_H;
  const chips = packChips(produktTitles, inner);
  const chipRows = chips.length ? Math.round(Math.max(...chips.map((c) => c.y)) / (CHIP_H + CHIP_GAP)) + 1 : 0;
  const contentH = titleH + (chipRows ? 8 + chipRows * CHIP_H + (chipRows - 1) * CHIP_GAP : 0);
  const h = Math.max(TILE_MIN_H, contentH + 32);
  return { komp, w, h, titleLines: lines, titleFull: cut ? komp.title : undefined, chips, chipsTop: titleH + 8, contentH };
}

type ProduktIndex = Map<string, string[]>;

/** Eine Ebene. Untergruppen stehen nebeneinander, solange höchstens `COLS` Kacheln in die Reihe passen. */
function buildLayer(layer: ExportLayer, komps: ExportKomponente[], produkte: ProduktIndex, x: number, y: number, w: number): LayerBox {
  // Gruppen in Reihenfolge des ersten Auftretens. Komponenten ohne Gruppe stehen zuerst.
  const names: (string | undefined)[] = [];
  for (const k of komps) if (!names.includes(k.gruppe)) names.push(k.gruppe);
  names.sort((a, b) => (a === undefined ? -1 : b === undefined ? 1 : 0));

  const rows: { name?: string; members: ExportKomponente[] }[][] = [];
  for (const name of names) {
    const all = komps.filter((k) => k.gruppe === name);
    for (let i = 0; i < all.length; i += COLS) {
      // Fortsetzung einer langen Gruppe: ohne erneute Überschrift.
      const block = { name: i === 0 ? name : undefined, members: all.slice(i, i + COLS) };
      const last = rows[rows.length - 1];
      const used = last?.reduce((sum, b) => sum + b.members.length, 0) ?? COLS;
      if (i === 0 && last && used + block.members.length <= COLS) last.push(block);
      else rows.push([block]);
    }
  }

  const box: LayerBox = { layer, x, y, w, h: 0, groups: [], tiles: [] };
  let cy = y + LAYER_HEAD;
  for (const row of rows) {
    const count = row.reduce((sum, b) => sum + b.members.length, 0);
    const tileW = (w - 2 * LAYER_PAD - (count - 1) * GAP) / count;
    const hasHead = row.some((b) => b.name);
    const tileY = cy + (hasHead ? GROUP_HEAD : 0);
    const built = row.map((b) => b.members.map((k) => buildTile(k, produkte.get(k.id) ?? [], tileW)));
    const rowH = Math.max(...built.flat().map((t) => t.h));
    let cx = x + LAYER_PAD;
    row.forEach((b, i) => {
      const blockW = b.members.length * tileW + (b.members.length - 1) * GAP;
      box.groups.push({ subtitle: b.name, subtitleY: cy, cx: cx + blockW / 2 });
      for (const t of built[i]) {
        box.tiles.push({ ...t, h: rowH, x: cx, y: tileY, rowBottom: tileY + rowH });
        cx += tileW + GAP;
      }
    });
    cy = tileY + rowH + GAP;
  }
  box.h = cy - GAP + LAYER_PAD - y;
  return box;
}

/** Pfeiler: Kacheln untereinander, auf die verfügbare Höhe gestreckt. */
function buildPillar(layer: ExportLayer, komps: ExportKomponente[], produkte: ProduktIndex, x: number, y: number, minH: number): LayerBox {
  const built = komps.map((k) => buildTile(k, produkte.get(k.id) ?? [], PILLAR_W - 2 * LAYER_PAD));
  const gaps = (built.length - 1) * GAP;
  const natural = Math.max(...built.map((t) => t.h));
  const tileH = Math.max(natural, (minH - LAYER_HEAD - LAYER_PAD - gaps) / built.length);
  const box: LayerBox = { layer, x, y, w: PILLAR_W, h: LAYER_HEAD + built.length * tileH + gaps + LAYER_PAD, groups: [], tiles: [] };
  built.forEach((t, i) => {
    const ty = y + LAYER_HEAD + i * (tileH + GAP);
    box.tiles.push({ ...t, h: tileH, x: x + LAYER_PAD, y: ty, rowBottom: ty + tileH });
  });
  return box;
}

function computeLayout(input: ExportInput): { layers: LayerBox[]; width: number; height: number; tiles: Map<string, TileBox>; pillarX?: number } {
  const { catalog, snapshot } = input;
  const selected = new Set(snapshot.selection);
  const produkte: ProduktIndex = new Map();
  for (const p of [...catalog.produkte].sort((a, b) => a.title.localeCompare(b.title, 'de'))) {
    if (!selected.has(p.id)) continue;
    for (const k of p.komponenten) produkte.set(k, [...(produkte.get(k) ?? []), p.title]);
  }

  const used = [...catalog.layers]
    .sort(byOrderThenTitle)
    .map((layer) => ({
      layer,
      komps: catalog.komponenten.filter((k) => k.kategorie === layer.id && produkte.has(k.id)).sort(byOrderThenTitle),
    }))
    .filter((l) => l.komps.length > 0);
  const pillar = used.length > 1 ? used.find((l) => l.layer.id === PILLAR_ID) : undefined;
  const mainW = pillar ? FULL_W - PILLAR_W - GAP : FULL_W;

  const top = FRAME_PAD + HEADER_H;
  const layers: LayerBox[] = [];
  let y = top;
  for (const { layer, komps } of used) {
    if (layer.id === pillar?.layer.id) continue;
    const box = buildLayer(layer, komps, produkte, FRAME_PAD, y, mainW);
    layers.push(box);
    y += box.h + GAP;
  }
  let bottom = layers.length ? y - GAP : top;

  let pillarX: number | undefined;
  if (pillar) {
    pillarX = FRAME_PAD + mainW + GAP;
    const box = buildPillar(pillar.layer, pillar.komps, produkte, pillarX, top, bottom - top);
    // Ist der Pfeiler höher, wächst die unterste Ebene mit.
    const last = layers[layers.length - 1];
    last.h += Math.max(0, top + box.h - bottom);
    bottom = Math.max(bottom, top + box.h);
    layers.push(box);
  }

  const tiles = new Map(layers.flatMap((l) => l.tiles).map((t) => [t.komp.id, t]));
  return { layers, width: EXPORT_WIDTH, height: bottom + BOTTOM_RESERVE + FRAME_PAD, tiles, pillarX };
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

function n(value: number): string {
  return String(Math.round(value * 100) / 100);
}

function renderRelation(a: TileBox, b: TileBox, pillarX?: number): string {
  let d: string;
  let p1: [number, number];
  let p2: [number, number];

  const inPillar = (t: TileBox) => pillarX !== undefined && t.x >= pillarX;
  if (inPillar(a) !== inPillar(b)) {
    // Zum Pfeiler: seitlich heraus und im linken Innenabstand des Pfeilers nach oben oder unten.
    const [l, r] = inPillar(a) ? [b, a] : [a, b];
    p1 = [l.x + l.w, l.y + l.h / 2];
    p2 = [r.x, r.y + r.h / 2];
    d = `M${n(p1[0])} ${n(p1[1])}H${n((pillarX as number) + LAYER_PAD / 2)}V${n(p2[1])}H${n(p2[0])}`;
  } else if (a.y === b.y) {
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

function renderRelations(tiles: Map<string, TileBox>, pillarX?: number): string {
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
      parts.push(renderRelation(a, b, pillarX));
    }
  }
  if (parts.length === 0) return '';
  return (
    `<g class="relations" fill="${COLORS.line}" stroke="${COLORS.line}" stroke-width="1.5" stroke-dasharray="5 4" opacity="0.7" stroke-linejoin="round">` +
    parts.join('').replace(/<path /g, '<path fill="none" ').replace(/<circle /g, '<circle stroke="none" ') +
    `</g>`
  );
}

function renderTile(t: TileBox): string {
  const cx = t.x + t.w / 2;
  const color = layerColor(t.komp.kategorie);
  const top = t.y + (t.h - t.contentH) / 2;
  const titleText = t.titleLines
    .map((line, i) => `<tspan x="${n(cx)}" y="${n(top + TITLE_SIZE - 1 + i * TITLE_LINE_H)}">${escapeXml(line)}</tspan>`)
    .join('');
  const chips = t.chips
    .map((c) => {
      const x = t.x + TILE_PAD_X + c.x;
      const y = top + t.chipsTop + c.y;
      return (
        `<g><title>${escapeXml(c.title)}</title>` +
        `<rect x="${n(x)}" y="${n(y)}" width="${n(c.w)}" height="${CHIP_H}" rx="${CHIP_H / 2}" fill="${COLORS.chipBg}" stroke="${color}" stroke-width="1"/>` +
        `<text x="${n(x + c.w / 2)}" y="${n(y + CHIP_H / 2 + 4.5)}" text-anchor="middle" font-size="${CHIP_SIZE}" fill="${COLORS.text}">${escapeXml(c.label)}</text></g>`
      );
    })
    .join('');
  return (
    `<g class="tile" data-id="${escapeXml(t.komp.id)}">` +
    (t.titleFull ? `<title>${escapeXml(t.titleFull)}</title>` : '') +
    `<rect x="${n(t.x)}" y="${n(t.y)}" width="${n(t.w)}" height="${n(t.h)}" rx="16" fill="${tint(color, 0.16)}" stroke="${color}" stroke-width="1.5"/>` +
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

const layerBg = (id: string) => tint(layerColor(id), 0.05);

function renderLayer(l: LayerBox): string {
  return (
    `<g class="layer" data-id="${escapeXml(l.layer.id)}">` +
    `<rect x="${n(l.x)}" y="${n(l.y)}" width="${n(l.w)}" height="${n(l.h)}" rx="24" fill="${layerBg(l.layer.id)}"/>` +
    `</g>`
  );
}

/** Überschriften liegen über den Linien, mit Rand in Ebenenfarbe, damit keine Linie den Text durchstreicht. */
function renderHeadings(l: LayerBox): string {
  const halo = `paint-order="stroke" stroke="${layerBg(l.layer.id)}" stroke-width="10" stroke-linejoin="round"`;
  const head = `<text x="${n(l.x + l.w / 2)}" y="${n(l.y + 36)}" text-anchor="middle" font-size="22" font-weight="700" fill="${layerColor(l.layer.id)}" ${halo}>${escapeXml(l.layer.title)}</text>`;
  const subs = l.groups
    .filter((g) => g.subtitle)
    .map(
      (g) =>
        `<text x="${n(g.cx)}" y="${n(g.subtitleY + 14)}" text-anchor="middle" font-size="14" font-weight="600" fill="${COLORS.subtitle}" ${halo}>${escapeXml(g.subtitle as string)}</text>`,
    )
    .join('');
  return head + subs;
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
    `<rect width="${width}" height="${n(height)}" fill="url(#${WATERMARK_PATTERN_ID})"/>` +
    `<text x="${n(width - FRAME_PAD - 8)}" y="${n(height - FRAME_PAD - 12)}" text-anchor="end" font-size="14" font-weight="700" fill="${COLORS.headerText}" fill-opacity="0.9">${escapeXml(WATERMARK_TEXT)}</text>` +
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
    renderRelations(layout.tiles, layout.pillarX) + // hinter den Kacheln
    layout.layers.map(renderHeadings).join('') +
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
    `<rect width="${width}" height="${n(height)}" fill="url(#export-frame)"/>` +
    header +
    body +
    (hooks.overlay ? hooks.overlay({ width, height }) : '') +
    watermarkOverlay(width, height) + // Wasserzeichen immer zuoberst (R3.3)
    `</svg>`
  );
}
