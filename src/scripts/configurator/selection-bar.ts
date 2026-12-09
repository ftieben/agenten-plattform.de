/**
 * Auswahlleiste (R2.1, R2.5): Zähler, Link kopieren, Zurücksetzen mit Rückgängig.
 * Export und Prompt senden nur Ereignisse; die Handler folgen in den Tasks 3.x und 4.x.
 */
import type { Snapshot, Store } from './state';

export const UNDO_MS = 10_000;
export const EVENT_EXPORT = 'configurator:export';
export const EVENT_PROMPT = 'configurator:prompt';

export function initSelectionBar(bar: HTMLElement, store: Store): void {
  const q = <T extends HTMLElement>(sel: string) => bar.querySelector<T>(sel);
  const count = q('[data-sel-count]');
  const message = q('[data-sel-message]');
  const hint = q('[data-sel-hint]');
  const exportBtn = q<HTMLButtonElement>('[data-sel-export]');
  const promptBtn = q<HTMLButtonElement>('[data-sel-prompt]');
  const copyBtn = q<HTMLButtonElement>('[data-sel-copy]');
  const resetBtn = q<HTMLButtonElement>('[data-sel-reset]');
  const undoBtn = q<HTMLButtonElement>('[data-sel-undo]');
  if (!count || !message || !exportBtn || !promptBtn || !copyBtn || !resetBtn || !undoBtn) return;

  let undoSnapshot: Snapshot | null = null;
  let undoTimer: ReturnType<typeof setTimeout> | undefined;
  let messageTimer: ReturnType<typeof setTimeout> | undefined;

  const say = (text: string) => {
    // Leeren und neu setzen, damit gleiche Meldungen erneut vorgelesen werden.
    message.textContent = '';
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => {
      message.textContent = text;
    }, 50);
  };

  const hideUndo = () => {
    clearTimeout(undoTimer);
    undoSnapshot = null;
    undoBtn.hidden = true;
  };

  /** Frist abgelaufen: auch die Meldung dazu entfernen. */
  const expireUndo = () => {
    hideUndo();
    message.textContent = '';
  };

  const render = () => {
    const n = store.getSelection().length;
    count.textContent = n === 0 ? 'Keine Produkte gewählt' : n === 1 ? '1 Produkt gewählt' : `${n} Produkte gewählt`;
    const empty = n === 0;
    exportBtn.disabled = empty;
    promptBtn.disabled = empty;
    resetBtn.disabled = empty;
    if (hint) hint.hidden = !empty;
    // Beschreibung nur bei leerer Auswahl verknüpfen.
    for (const b of [exportBtn, promptBtn]) {
      if (empty) b.setAttribute('aria-describedby', 'sel-empty-hint');
      else b.removeAttribute('aria-describedby');
    }
    // Neue Änderung nach dem Zurücksetzen macht „Rückgängig“ ungültig.
    if (!empty && undoSnapshot) hideUndo();
  };

  exportBtn.addEventListener('click', () => {
    if (!exportBtn.disabled) bar.dispatchEvent(new CustomEvent(EVENT_EXPORT, { bubbles: true }));
  });
  promptBtn.addEventListener('click', () => {
    if (!promptBtn.disabled) bar.dispatchEvent(new CustomEvent(EVENT_PROMPT, { bubbles: true }));
  });

  copyBtn.addEventListener('click', async () => {
    const hash = store.toHash();
    const url = location.origin + location.pathname + location.search + (hash ? `#${hash}` : '');
    try {
      await navigator.clipboard.writeText(url);
      say('Link kopiert');
    } catch {
      say('Kopieren nicht möglich. Die Adresse in der Adresszeile enthält Ihre Auswahl.');
    }
  });

  resetBtn.addEventListener('click', () => {
    const snap = store.getSnapshot();
    if (snap.selection.length === 0) return;
    store.clear();
    undoSnapshot = snap;
    undoBtn.hidden = false;
    say('Auswahl zurückgesetzt. Rückgängig ist 10 Sekunden verfügbar.');
    clearTimeout(undoTimer);
    undoTimer = setTimeout(expireUndo, UNDO_MS);
    // Der fokussierte Button ist jetzt deaktiviert; Fokus auf „Rückgängig“ verschieben.
    undoBtn.focus();
  });

  undoBtn.addEventListener('click', () => {
    const snap = undoSnapshot;
    hideUndo();
    if (!snap) return;
    store.restore(snap);
    say('Auswahl wiederhergestellt');
    resetBtn.focus();
  });

  const beispiele = document.querySelector<HTMLElement>('[data-beispiele]');
  if (beispiele) {
    for (const btn of beispiele.querySelectorAll<HTMLButtonElement>('[data-beispiel]')) {
      btn.addEventListener('click', () => {
        const { titel, ...snapshot } = JSON.parse(btn.dataset.beispiel as string) as Snapshot & { titel: string };
        const vorher = store.getSnapshot();
        hideUndo();
        store.restore(snapshot);
        const ersetzt = vorher.selection.length > 0 && vorher.selection.join() !== store.getSelection().join();
        if (ersetzt) {
          // Eine eigene Auswahl darf nicht verloren gehen.
          undoSnapshot = vorher;
          undoBtn.hidden = false;
          undoTimer = setTimeout(expireUndo, UNDO_MS);
        }
        say(`Beispiel „${titel}“ geladen.${ersetzt ? ' Rückgängig ist 10 Sekunden verfügbar.' : ''}`);
      });
    }
    beispiele.hidden = false;
  }

  store.addEventListener('selectionchange', render);
  render();
  bar.hidden = false;
}
