/**
 * Produktpanel der Architekturzeichnung (R1.1, R1.4, R1.5, R1.7).
 * Ohne dieses Modul bleiben die Kacheln normale Links (R1.6).
 *
 * Der Produktkatalog kommt aus den serverseitig gerenderten Templates von ProductPanel.astro.
 */
import { createStore, type Store } from './state';
import { initSelectionBar, EVENT_EXPORT, EVENT_PROMPT } from './selection-bar';

const PANEL_ID = 'product-panel';

export interface PanelHandle {
  store: Store;
  open(tile: HTMLAnchorElement): void;
  close(restoreFocus?: boolean): void;
}

export function initPanel(root: HTMLElement): PanelHandle | null {
  const panel = document.getElementById(PANEL_ID);
  const templates = Array.from(
    document.querySelectorAll<HTMLTemplateElement>('[data-product-panels] template[data-panel-for]'),
  );
  const tiles = Array.from(root.querySelectorAll<HTMLAnchorElement>('a.tile[data-slug]'));
  if (!panel || templates.length === 0 || tiles.length === 0) return null;

  // Komponente -> Produkt-IDs, gelesen aus dem DOM-Katalog.
  const idsBySlug = new Map<string, string[]>();
  const validIds = new Set<string>();
  for (const t of templates) {
    const ids = Array.from(t.content.querySelectorAll<HTMLInputElement>('input[data-product]')).map(
      (i) => i.dataset.product as string,
    );
    idsBySlug.set(t.dataset.panelFor as string, ids);
    for (const id of ids) validIds.add(id);
  }
  const templateBySlug = new Map(templates.map((t) => [t.dataset.panelFor as string, t]));

  // Produkt-ID -> Anzeigename, aus den Templates (Label-Titel).
  const nameById = new Map<string, string>();
  for (const t of templates) {
    for (const i of Array.from(t.content.querySelectorAll<HTMLInputElement>('input[data-product]'))) {
      const id = i.dataset.product as string;
      const name = i.closest('li')?.querySelector('label strong')?.textContent?.trim();
      nameById.set(id, name || id);
    }
  }
  const MAX_CHIPS = 2;

  const store = createStore({ validIds });
  let activeTile: HTMLAnchorElement | null = null;

  const titleOf = (t: HTMLElement) => t.querySelector('.tile__title')?.textContent?.trim() ?? '';

  const updateCounts = () => {
    for (const tile of tiles) {
      const ids = idsBySlug.get(tile.dataset.slug as string) ?? [];
      const selected = ids.filter((id) => store.has(id));
      const n = selected.length;
      let badge = tile.querySelector<HTMLElement>('.tile__count');
      let chips = tile.querySelector<HTMLElement>('.tile__chips');
      if (n === 0) {
        badge?.remove();
        chips?.remove();
        tile.removeAttribute('data-selected');
        continue;
      }
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'tile__count';
        badge.setAttribute('aria-hidden', 'true');
        tile.appendChild(badge);
      }
      badge.textContent = String(n);
      if (!chips) {
        chips = document.createElement('span');
        chips.className = 'tile__chips';
        // Dekorativ: Auswahl wird über Auswahlleiste und Panel angesagt.
        chips.setAttribute('aria-hidden', 'true');
        tile.appendChild(chips);
      }
      const els = selected.slice(0, MAX_CHIPS).map((id) => {
        const chip = document.createElement('span');
        chip.className = 'tile__chip';
        chip.textContent = nameById.get(id) ?? id;
        return chip;
      });
      if (n > MAX_CHIPS) {
        const more = document.createElement('span');
        more.className = 'tile__chip tile__chip--more';
        more.textContent = `+${n - MAX_CHIPS}`;
        els.push(more);
      }
      chips.replaceChildren(...els);
      tile.setAttribute('data-selected', '');
    }
  };

  const syncCheckboxes = () => {
    for (const input of panel.querySelectorAll<HTMLInputElement>('input[data-product]')) {
      input.checked = store.has(input.dataset.product as string);
    }
  };

  // R1.8: Mobil steht das Panel inline unter der Kachel (bzw. unter deren Kachelzeile), sonst unter der Zeichnung.
  const home = { parent: panel.parentNode as Node, next: panel.nextSibling };
  const mobile = window.matchMedia('(max-width: 47.99rem)');

  const placeHome = () => {
    if (panel.parentNode !== home.parent) home.parent.insertBefore(panel, home.next);
    panel.removeAttribute('data-inline');
  };

  const placePanel = (tile: HTMLAnchorElement) => {
    placeHome();
    if (!mobile.matches) return;
    const siblings = Array.from(tile.parentElement?.querySelectorAll<HTMLAnchorElement>(':scope > a.tile') ?? []);
    const top = tile.getBoundingClientRect().top;
    let last = tile;
    for (const s of siblings) {
      if (Math.abs(s.getBoundingClientRect().top - top) < 2) last = s;
    }
    last.after(panel);
    panel.setAttribute('data-inline', '');
  };

  const close = (restoreFocus = true) => {
    const tile = activeTile;
    activeTile = null;
    placeHome();
    panel.hidden = true;
    panel.replaceChildren();
    panel.removeAttribute('aria-labelledby');
    for (const t of tiles) t.setAttribute('aria-expanded', 'false');
    if (restoreFocus && tile) tile.focus();
  };

  const open = (tile: HTMLAnchorElement) => {
    const tpl = templateBySlug.get(tile.dataset.slug as string);
    if (!tpl) return;
    panel.replaceChildren(tpl.content.cloneNode(true));
    const heading = panel.querySelector<HTMLElement>('[data-panel-heading]');
    if (heading) {
      heading.id = `${PANEL_ID}-heading`;
      panel.setAttribute('aria-labelledby', heading.id);
    }
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'product-panel__close';
    closeBtn.setAttribute('aria-label', 'Produktauswahl schließen');
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', () => close());
    if (heading) heading.after(closeBtn);
    else panel.prepend(closeBtn);
    syncCheckboxes();
    panel.hidden = false;
    panel.scrollTop = 0;
    placePanel(tile);
    activeTile = tile;
    for (const t of tiles) t.setAttribute('aria-expanded', String(t === tile));
    heading?.focus();
  };

  for (const tile of tiles) {
    tile.setAttribute('aria-controls', PANEL_ID);
    tile.setAttribute('aria-expanded', 'false');
  }

  root.addEventListener('click', (e) => {
    const tile = (e.target as Element).closest<HTMLAnchorElement>('a.tile[data-slug]');
    if (!tile) return;
    // Modifier-Klick und Nicht-Primärtaste navigieren nativ zur Unterseite.
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (activeTile === tile) close();
    else open(tile);
  });

  // Viewport-Wechsel: Panel an die passende Stelle verschieben, Fokus bleibt erhalten.
  mobile.addEventListener('change', () => {
    if (!activeTile) return;
    const focused = document.activeElement as HTMLElement | null;
    placePanel(activeTile);
    if (focused && panel.contains(focused)) focused.focus();
  });

  const onKeydown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !activeTile) return;
    if (!panel.contains(e.target as Node) && !root.contains(e.target as Node)) return;
    close();
  };
  panel.addEventListener('keydown', onKeydown);
  root.addEventListener('keydown', onKeydown);

  panel.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    if (input.matches?.('input[data-product]')) store.set(input.dataset.product as string, input.checked);
  });

  store.addEventListener('selectionchange', () => {
    updateCounts();
    syncCheckboxes();
  });
  window.addEventListener('hashchange', () => store.reload());

  updateCounts();
  const bar = document.querySelector<HTMLElement>('[data-selection-bar]');
  if (bar) {
    initSelectionBar(bar, store);
    // Export-Modul wird erst bei Bedarf geladen (R8.4).
    bar.addEventListener(EVENT_EXPORT, () => {
      const opener = bar.querySelector<HTMLElement>('[data-sel-export]');
      void import('./export').then((m) => m.openExportDialog(store, opener));
    });
  }
  if (bar) {
    // Prompt-Dialog wird erst bei Bedarf geladen (R8.4).
    bar.addEventListener(EVENT_PROMPT, () => {
      const opener = bar.querySelector<HTMLElement>('[data-sel-prompt]');
      void import('./prompt-dialog').then((m) => m.openPromptDialog(store, opener));
    });
  }
  return { store, open, close };
}
