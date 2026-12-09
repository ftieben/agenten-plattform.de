/** Lazy-Einstieg: lädt das Panel-Modul erst bei Sichtkontakt oder erster Interaktion (R8.4). */
const root = document.querySelector<HTMLElement>('[data-architecture]');

if (root) {
  let started = false;
  let pendingTile: HTMLAnchorElement | null = null;

  // Klick vor dem Laden: Panel nach dem Laden öffnen. Schlägt das Laden fehl, folgt die Navigation zur Unterseite (R1.6).
  const earlyClick = (e: MouseEvent) => {
    const tile = (e.target as Element).closest<HTMLAnchorElement>('a.tile[data-slug]');
    if (!tile || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    pendingTile = tile;
    start();
  };

  const start = () => {
    if (started) return;
    started = true;
    observer?.disconnect();
    import('./panel')
      .then((m) => {
        root.removeEventListener('click', earlyClick);
        const handle = m.initPanel(root);
        if (pendingTile) {
          if (handle) handle.open(pendingTile);
          else location.assign(pendingTile.href);
        }
      })
      .catch(() => {
        root.removeEventListener('click', earlyClick);
        if (pendingTile) location.assign(pendingTile.href);
      });
  };

  root.addEventListener('click', earlyClick);

  const observer =
    'IntersectionObserver' in window
      ? new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && start(), {
          // Großzügig, damit Auswahl und Leiste bereitstehen, bevor die Zeichnung unter dem Hero sichtbar wird.
          rootMargin: '1000px',
        })
      : undefined;

  if (observer) observer.observe(root);
  else start();

  for (const type of ['pointerover', 'focusin', 'touchstart'] as const) {
    root.addEventListener(type, start, { once: true, passive: true });
  }
}
