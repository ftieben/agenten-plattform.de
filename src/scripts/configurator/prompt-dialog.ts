/**
 * Prompt-Dialog (R4.1, R4.3). Wird erst bei `configurator:prompt` geladen.
 *
 * - Markup steht in PromptDialog.astro, Katalog und Vorlagen im Inline-JSON (`[data-prompt-catalog]`).
 * - Nutzereingaben werden nur über `value` gelesen und als `value` bzw. `textContent` geschrieben.
 * - Es werden keine Daten gesendet.
 * - Das Textfeld ist bearbeitbar (R4.6). Manuelle Änderungen werden nie überschrieben: Solange sie bestehen,
 *   ändern Optionen den Text nicht, bis der Nutzer „Zurücksetzen auf generierten Text“ wählt.
 * - Kopieren und Markdown-Download (R4.6). Die Quellenzeile mit Link steht in der Basisvorlage (R4.7).
 * - Der Prompt wird nirgends gespeichert (R4.13). Der stackit.guru-Hinweis und die Option erscheinen nur bei Ziel STACKIT (R4.10 bis R4.12).
 */
import type { Store, Ziel, Iac } from './state';
import { ZIELE } from './state';
import type { ExportCatalog } from './export-svg';
import {
  buildPrompt,
  defaultIac,
  DEFAULT_REGION,
  DEFAULT_ZIEL,
  findKonflikte,
  findNichtEu,
  suggestZiel,
  ZIEL_LABEL,
  IAC_LABEL,
  iacOptions,
  normalizeIac,
  type Betriebsmodell,
  type PromptCatalog,
  type StackitGuru,
  type Umgebung,
} from './prompt';

function readJson<T>(selector: string): T | null {
  const el = document.querySelector(selector);
  if (!el?.textContent) return null;
  try {
    return JSON.parse(el.textContent) as T;
  } catch {
    return null;
  }
}

function readCatalog(): { catalog: PromptCatalog; stackitGuru?: StackitGuru } | null {
  const base = readJson<ExportCatalog>('script[data-export-catalog]');
  const extra = readJson<Pick<PromptCatalog, 'produkte' | 'templates'> & { stackitGuru?: StackitGuru }>(
    'script[data-prompt-catalog]',
  );
  if (!base || !extra) return null;
  return {
    catalog: { layers: base.layers, komponenten: base.komponenten, produkte: extra.produkte, templates: extra.templates },
    stackitGuru: extra.stackitGuru,
  };
}

function isoDate(now = new Date()): string {
  const p = (v: number) => String(v).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

/** Kopiert Text. Clipboard API, sonst Fallback über markierte Textarea. */
async function copyText(text: string, source: HTMLTextAreaElement): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* Fallback unten */
  }
  try {
    const start = source.selectionStart;
    const end = source.selectionEnd;
    source.focus();
    source.select();
    const ok = document.execCommand('copy');
    source.setSelectionRange(start, end);
    return ok;
  } catch {
    return false;
  }
}

function downloadMarkdown(text: string, date: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `agenten-plattform-prompt-${date}.md`;
  a.hidden = true;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

const wired = new WeakSet<HTMLDialogElement>();
let returnFocus: HTMLElement | null = null;

export function openPromptDialog(store: Store, opener?: HTMLElement | null): void {
  const dlg = document.querySelector<HTMLDialogElement>('dialog[data-prompt-dialog]');
  if (!dlg) return;
  const prev = opener ?? (document.activeElement as HTMLElement | null);
  const form = dlg.querySelector<HTMLFormElement>('form');
  const output = dlg.querySelector<HTMLTextAreaElement>('[data-prompt-output]');
  const status = dlg.querySelector<HTMLElement>('[data-prompt-status]');
  const notice = dlg.querySelector<HTMLElement>('[data-prompt-notice]');
  const copyBtn = dlg.querySelector<HTMLButtonElement>('[data-prompt-copy]');
  const dlBtn = dlg.querySelector<HTMLButtonElement>('[data-prompt-download]');
  const resetBtn = dlg.querySelector<HTMLButtonElement>('[data-prompt-reset]');
  const iacSet = dlg.querySelector<HTMLFieldSetElement>('[data-iac-fieldset]');
  const region = dlg.querySelector<HTMLInputElement>('input[name="region"]');
  if (!form || !output || !status || !notice || !copyBtn || !dlBtn || !resetBtn || !iacSet || !region) return;

  const loaded = readCatalog();
  const catalog = loaded?.catalog;
  const stackitGuru = loaded?.stackitGuru;
  const guruOption = dlg.querySelector<HTMLElement>('[data-guru-option]');
  const konflikt = dlg.querySelector<HTMLElement>('[data-prompt-konflikt]');
  const guruHint = dlg.querySelector<HTMLElement>('[data-guru-hint]');
  if (!catalog) {
    status.textContent = 'Katalogdaten nicht gefunden. Bitte laden Sie die Seite neu.';
    dlg.showModal();
    return;
  }

  const currentZiel = (): Ziel => {
    const v = form.querySelector<HTMLInputElement>('input[name="ziel"]:checked')?.value;
    return (ZIELE as readonly string[]).includes(v as string) ? (v as Ziel) : DEFAULT_ZIEL;
  };

  /** Werkzeug-Optionen passend zur Zielplattform neu aufbauen. */
  const renderIac = (ziel: Ziel, selected: Iac | undefined) => {
    const chosen = normalizeIac(ziel, selected);
    const legend = iacSet.querySelector('legend');
    const labels = iacOptions(ziel).map((value) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'iac';
      input.value = value;
      input.checked = value === chosen;
      label.append(input, ` ${IAC_LABEL[value]}${value === defaultIac(ziel) ? ' (Standard)' : ''}`);
      return label;
    });
    iacSet.replaceChildren(...(legend ? [legend] : []), ...labels);
  };

  const currentIac = (ziel: Ziel): Iac =>
    normalizeIac(ziel, form.querySelector<HTMLInputElement>('input[name="iac"]:checked')?.value as Iac | undefined);

  let dirty = false;
  const setDirty = (v: boolean) => {
    dirty = v;
    resetBtn.hidden = !v;
    notice.textContent = v
      ? 'Der Text wurde von Ihnen bearbeitet. Änderungen an den Optionen werden erst nach „Zurücksetzen auf generierten Text“ übernommen.'
      : '';
  };

  /** Widersprüche zwischen Auswahl und Optionen anzeigen. */
  const renderKonflikt = () => {
    if (!konflikt) return;
    const { selection } = store.getSnapshot();
    const ziel = currentZiel();
    const titel = (ps: { title: string }[]) => ps.map((p) => p.title).join(', ');
    const fremd = findKonflikte(selection, catalog.produkte, ziel);
    const datenresidenz = !!form.querySelector('input[name="anforderung"][value="datenresidenz"]:checked');
    const nichtEu = datenresidenz ? findNichtEu(selection, catalog.produkte) : [];
    const absatz = (text: string) => {
      const p = document.createElement('p');
      p.textContent = text;
      return p;
    };
    const teile: HTMLElement[] = [];
    if (fremd.length) {
      teile.push(absatz(`Passt nicht zu ${ZIEL_LABEL[ziel]}: ${titel(fremd)}. Wählen Sie eine andere Zielplattform oder andere Produkte.`));
      const besser = suggestZiel(selection, catalog.produkte);
      const ohneKonflikt = besser && findKonflikte(selection, catalog.produkte, besser).length === 0;
      if (besser && besser !== ziel && ohneKonflikt) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'button button--secondary';
        btn.textContent = `Zu ${ZIEL_LABEL[besser]} wechseln`;
        btn.addEventListener('click', () => {
          const r = form.querySelector<HTMLInputElement>(`input[name="ziel"][value="${besser}"]`);
          if (!r) return;
          r.checked = true;
          r.dispatchEvent(new Event('change', { bubbles: true }));
          r.focus();
        });
        teile.push(btn);
      }
    }
    if (nichtEu.length) {
      teile.push(absatz(`Datenresidenz in der EU ist gefordert, aber kein Betrieb in der EU oder on-prem hinterlegt für: ${titel(nichtEu)}.`));
    }
    konflikt.replaceChildren(...teile);
  };

  const update = (force = false) => {
    const zeigeGuru = currentZiel() === 'stackit' && !!stackitGuru;
    if (guruOption) guruOption.hidden = !zeigeGuru;
    if (guruHint) guruHint.hidden = !zeigeGuru;
    renderKonflikt();
    if (dirty && !force) return;
    if (force) setDirty(false);
    const ziel = currentZiel();
    region.placeholder = DEFAULT_REGION[ziel];
    try {
      const anforderungen = Array.from(
        form.querySelectorAll<HTMLInputElement>('input[name="anforderung"]:checked'),
        (i) => i.value,
      );
      const get = (name: string) => form.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`[name="${name}"]`)?.value ?? '';
      const snapshot = { ...store.getSnapshot(), ziel, iac: currentIac(ziel) };
      output.value = buildPrompt({
        snapshot,
        catalog,
        date: isoDate(),
        link: location.origin + location.pathname + location.search + (store.toHash() ? `#${store.toHash()}` : ''),
        options: {
          umgebung: get('umgebung') as Umgebung,
          region: get('region'),
          betriebsmodell: get('betriebsmodell') as Betriebsmodell,
          anforderungen,
          freitext: get('freitext'),
          includeStackitGuru: form.querySelector<HTMLInputElement>('input[name="stackit-guru"]')?.checked ?? true,
          stackitGuru,
        },
      });
      status.textContent = '';
    } catch (err) {
      output.value = '';
      status.textContent = `Prompt konnte nicht erzeugt werden: ${err instanceof Error ? err.message : 'unbekannter Fehler'}`;
    }
  };

  // Ausgangszustand aus dem Store. Eingaben bleiben beim erneuten Öffnen erhalten.
  const snap = store.getSnapshot();
  const vorschlag = snap.ziel ? undefined : suggestZiel(snap.selection, catalog.produkte);
  const ziel = snap.ziel ?? vorschlag ?? DEFAULT_ZIEL;
  // Vorschlag übernehmen, damit Link und Zeichnung dieselbe Zielplattform zeigen.
  if (vorschlag) store.setZiel(vorschlag);
  const radio = form.querySelector<HTMLInputElement>(`input[name="ziel"][value="${ziel}"]`);
  if (radio) radio.checked = true;
  renderIac(ziel, snap.iac);
  update(true);

  if (!wired.has(dlg)) {
    wired.add(dlg);
    output.addEventListener('input', () => {
      if (!dirty) setDirty(true);
    });
    resetBtn.addEventListener('click', () => {
      update(true);
      output.focus();
    });
    copyBtn.addEventListener('click', async () => {
      const ok = await copyText(output.value, output);
      notice.textContent = ok
        ? 'In die Zwischenablage kopiert.'
        : 'Kopieren nicht möglich. Bitte markieren Sie den Text und kopieren Sie ihn manuell.';
    });
    dlBtn.addEventListener('click', () => {
      downloadMarkdown(output.value, isoDate());
      notice.textContent = 'Markdown-Datei wird heruntergeladen.';
    });
    form.addEventListener('change', (e) => {
      const t = e.target as HTMLInputElement;
      if (t.name === 'ziel') {
        const z = currentZiel();
        const iac = normalizeIac(z, store.getSnapshot().iac);
        renderIac(z, iac);
        store.setZiel(z);
        store.setIac(currentIac(z));
      } else if (t.name === 'iac') {
        store.setIac(currentIac(currentZiel()));
      }
      update();
    });
    form.addEventListener('input', (e) => {
      const t = e.target as HTMLInputElement;
      if (t.name === 'region' || t.name === 'freitext') update();
    });
    dlg.addEventListener('close', () => returnFocus?.focus?.());
  }
  returnFocus = prev;

  dlg.showModal();
  form.querySelector<HTMLInputElement>('input[name="ziel"]:checked')?.focus();
}
