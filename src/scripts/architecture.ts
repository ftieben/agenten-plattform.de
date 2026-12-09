/**
 * Progressive Enhancement für die Architekturzeichnung (R1.2, R1.5).
 * Ohne JS bleibt die Zeichnung eine reine Linkstruktur (R1.4).
 * Aktivierung (Enter/Klick) wird nicht abgefangen, der Link navigiert nativ (R1.3).
 */
export function initArchitecture(root: HTMLElement): void {
  const tiles = Array.from(root.querySelectorAll<HTMLAnchorElement>('a.tile[data-slug]'));
  if (tiles.length === 0) return;

  const bySlug = new Map(tiles.map((t) => [t.dataset.slug as string, t]));
  const titleOf = (t: HTMLElement) => t.querySelector('.tile__title')?.textContent?.trim() ?? '';

  // Detail-Panel per JS erzeugen
  const panel = document.createElement('div');
  panel.className = 'arch-panel';
  panel.setAttribute('aria-live', 'polite');
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Komponentendetails');
  root.appendChild(panel);

  const showHint = () => {
    panel.replaceChildren();
    const p = document.createElement('p');
    p.className = 'arch-panel__hint';
    p.textContent = 'Kachel anwählen oder fokussieren, um Details und Beziehungen zu sehen.';
    panel.appendChild(p);
  };

  const clear = () => {
    panel.style.left = panel.style.top = '';
    root.removeAttribute('data-has-active');
    for (const t of tiles) {
      t.removeAttribute('data-active');
      t.removeAttribute('data-related-active');
    }
    showHint();
  };

  // Tooltip unter (bei Platzmangel über) der Kachel. Auf Mobil ist das Panel statisch, left/top wirken dann nicht.
  const place = (tile: HTMLElement) => {
    const r = root.getBoundingClientRect();
    const t = tile.getBoundingClientRect();
    const gap = 10;
    const x = t.left - r.left + (t.width - panel.offsetWidth) / 2;
    // Sichtbarer Bereich: Kopfzeile, Aktionsleiste und geöffnete Seitenleiste verdecken nichts.
    const header = document.querySelector<HTMLElement>('.site-header');
    const oben = header && getComputedStyle(header).position === 'sticky' ? header.getBoundingClientRect().bottom : 0;
    const bar = document.querySelector<HTMLElement>('.selection-bar');
    const unten = Math.min(window.innerHeight, bar?.offsetHeight ? bar.getBoundingClientRect().top : Infinity);
    const drawer = document.getElementById('product-panel');
    const rechts =
      drawer && !drawer.hidden && getComputedStyle(drawer).position === 'fixed'
        ? drawer.getBoundingClientRect().left - gap
        : r.right;
    const platzUnten = unten - t.bottom - gap;
    const platzOben = t.top - gap - oben;
    const below = platzUnten >= panel.offsetHeight || platzUnten >= platzOben;
    const y = below ? t.bottom + gap : t.top - gap - panel.offsetHeight;
    panel.style.left = `${Math.max(0, Math.min(x, rechts - r.left - panel.offsetWidth))}px`;
    panel.style.top = `${y - r.top}px`;
  };

  const activate = (tile: HTMLAnchorElement) => {
    const related = (tile.dataset.related ?? '').split(/\s+/).filter(Boolean);
    root.setAttribute('data-has-active', '');
    for (const t of tiles) {
      t.toggleAttribute('data-active', t === tile);
      t.toggleAttribute('data-related-active', related.includes(t.dataset.slug ?? ''));
    }

    panel.replaceChildren();
    const h = document.createElement('h3');
    h.className = 'arch-panel__title';
    h.textContent = titleOf(tile);
    const kurz = document.createElement('p');
    kurz.textContent = tile.dataset.kurz ?? '';
    panel.append(h, kurz);

    const standards = (tile.dataset.standards ?? '').split(',').map((s) => s.trim()).filter(Boolean);
    if (standards.length) {
      const p = document.createElement('p');
      p.className = 'arch-panel__meta';
      p.textContent = `Standards: ${standards.join(', ')}`;
      panel.appendChild(p);
    }

    const rel = related.map((s) => bySlug.get(s)).filter((t): t is HTMLAnchorElement => !!t);
    if (rel.length) {
      const p = document.createElement('p');
      p.className = 'arch-panel__meta';
      p.textContent = `Verwandt: ${rel.map(titleOf).join(', ')}`;
      panel.appendChild(p);
    }

    if (tile.dataset.highlight === 'rohrpost') {
      const p = document.createElement('p');
      p.className = 'arch-panel__meta';
      p.textContent = 'Referenz: rohrpost.io';
      panel.appendChild(p);
    }

    const a = document.createElement('a');
    a.href = tile.getAttribute('href') ?? '#';
    a.className = 'arch-panel__link';
    a.textContent = `Zur Seite „${titleOf(tile)}“`;
    panel.appendChild(a);
    place(tile);
  };

  const restoreFocused = () => {
    const focused = tiles.find((t) => t === document.activeElement);
    if (focused) activate(focused);
    else clear();
  };

  for (const tile of tiles) {
    tile.addEventListener('mouseenter', () => activate(tile));
    tile.addEventListener('mouseleave', restoreFocused);
    tile.addEventListener('focus', () => activate(tile));
    tile.addEventListener('blur', () => {
      // Fokus wechselt auf andere Kachel -> deren focus-Handler übernimmt
      queueMicrotask(() => {
        if (!tiles.includes(document.activeElement as HTMLAnchorElement) && !tile.matches(':hover')) clear();
      });
    });
    tile.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const i = tiles.indexOf(tile);
      let next: HTMLAnchorElement | undefined;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tiles[i + 1];
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = tiles[i - 1];
      else if (e.key === 'Home') next = tiles[0];
      else if (e.key === 'End') next = tiles[tiles.length - 1];
      if (next) {
        e.preventDefault();
        next.focus();
      }
    });
  }

  root.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape') clear();
  });

  showHint();
}

const root = document.querySelector<HTMLElement>('[data-architecture]');
if (root) initArchitecture(root);
