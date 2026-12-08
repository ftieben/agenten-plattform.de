/**
 * Export-Dialog und Download (R3.2, R3.6, R3.7). Wird erst bei `configurator:export` geladen.
 *
 * - Katalog kommt aus dem Inline-JSON (`[data-export-catalog]`), keine externen Aufrufe.
 * - SVG: Blob + `a[download]`. PNG: SVG → Blob-URL → Image → Canvas (≥ 2000 px, mindestens 2×) → toBlob.
 * - Nur Systemschriften und keine externen Ressourcen, daher wird das Canvas nicht „tainted“.
 */
import { buildExportSvg, EXPORT_WIDTH, type ExportCatalog } from './export-svg';
import type { Store } from './state';
import { trackExport } from './analytics';

export type ExportFormat = 'png' | 'svg';

export const MIN_PNG_WIDTH = 2000;
export const MIN_PNG_SCALE = 2;

/** Skalierung: mindestens 2×, und so groß, dass die Breite mindestens 2000 px beträgt. */
export function pngScale(svgWidth: number): number {
  return Math.max(MIN_PNG_SCALE, Math.ceil(MIN_PNG_WIDTH / svgWidth));
}

export function isoDate(now = new Date()): string {
  const p = (v: number) => String(v).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

export function exportFileName(format: ExportFormat, now = new Date()): string {
  return `agenten-plattform-${isoDate(now)}.${format}`;
}

export function readCatalog(doc: Document = document): ExportCatalog | null {
  const el = doc.querySelector('script[data-export-catalog]');
  if (!el?.textContent) return null;
  try {
    return JSON.parse(el.textContent) as ExportCatalog;
  } catch {
    return null;
  }
}

function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.hidden = true;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Download hat begonnen; URL danach freigeben.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function svgToPng(svg: string, width: number, height: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const svgUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(svgUrl);
      try {
        const scale = pngScale(width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas nicht verfügbar');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG konnte nicht erzeugt werden'))), 'image/png');
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(svgUrl);
      reject(new Error('Zeichnung konnte nicht gerendert werden'));
    };
    img.src = svgUrl;
  });
}

function svgSize(svg: string): { width: number; height: number } {
  const m = /<svg[^>]*\swidth="([\d.]+)"[^>]*\sheight="([\d.]+)"/.exec(svg);
  return m ? { width: Number(m[1]), height: Number(m[2]) } : { width: EXPORT_WIDTH, height: EXPORT_WIDTH };
}

export async function runExport(store: Store, format: ExportFormat): Promise<void> {
  const catalog = readCatalog();
  if (!catalog) throw new Error('Katalogdaten nicht gefunden');
  const snapshot = store.getSnapshot();
  if (snapshot.selection.length === 0) throw new Error('Keine Produkte gewählt');
  const now = new Date();
  const svg = buildExportSvg({ snapshot, catalog, date: isoDate(now) });
  if (format === 'svg') {
    download(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), exportFileName('svg', now));
  } else {
    const { width, height } = svgSize(svg);
    download(await svgToPng(svg, width, height), exportFileName('png', now));
  }
  trackExport(format, snapshot.selection.length);
}

/** Öffnet den Auswahldialog (PNG vorgewählt). Fokus kehrt beim Schließen zum Auslöser zurück. */
export function openExportDialog(store: Store, opener?: HTMLElement | null): void {
  const prev = opener ?? (document.activeElement as HTMLElement | null);
  document.querySelector('dialog[data-export-dialog]')?.remove();

  const dlg = document.createElement('dialog');
  dlg.className = 'export-dialog';
  dlg.setAttribute('data-export-dialog', '');
  dlg.setAttribute('aria-labelledby', 'export-dialog-title');

  const form = document.createElement('form');
  form.method = 'dialog';

  const h = document.createElement('h2');
  h.id = 'export-dialog-title';
  h.textContent = 'Zeichnung exportieren';

  const fs = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.textContent = 'Format';
  fs.appendChild(legend);
  const options: [ExportFormat, string][] = [
    ['png', 'PNG (empfohlen, Bild mit Wasserzeichen)'],
    ['svg', 'SVG (Vektorgrafik, bearbeitbar)'],
  ];
  for (const [value, text] of options) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'format';
    input.value = value;
    input.checked = value === 'png';
    label.append(input, ' ', text);
    fs.appendChild(label);
  }

  const status = document.createElement('p');
  status.className = 'export-dialog__status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  const actions = document.createElement('div');
  actions.className = 'export-dialog__actions';
  const go = document.createElement('button');
  go.type = 'submit';
  go.className = 'button';
  go.textContent = 'Herunterladen';
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'button button--secondary';
  cancel.textContent = 'Abbrechen';
  cancel.addEventListener('click', () => dlg.close());
  actions.append(go, cancel);

  form.append(h, fs, status, actions);
  dlg.appendChild(form);
  document.body.appendChild(dlg);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const format = (form.querySelector<HTMLInputElement>('input[name="format"]:checked')?.value ?? 'png') as ExportFormat;
    go.disabled = true;
    status.textContent = 'Zeichnung wird erstellt …';
    try {
      await runExport(store, format);
      dlg.close();
    } catch (err) {
      status.textContent = `Export fehlgeschlagen: ${err instanceof Error ? err.message : 'unbekannter Fehler'}. Bitte versuchen Sie SVG oder laden Sie die Seite neu.`;
      go.disabled = false;
    }
  });

  dlg.addEventListener('close', () => {
    dlg.remove();
    prev?.focus?.();
  });

  dlg.showModal();
  form.querySelector<HTMLInputElement>('input[name="format"]:checked')?.focus();
}
