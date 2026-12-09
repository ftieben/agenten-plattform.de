/**
 * SVG-Overlay für Beziehungslinien (R10.6).
 * Zeichnet Linien von der aktiven Kachel (Hover/Fokus, sonst Kachel mit geöffnetem Panel)
 * zu ihren `verwandt`-Kacheln (data-related). Ohne JS gibt es kein Overlay.
 */
const NS = 'http://www.w3.org/2000/svg';

export function initRelations(root: HTMLElement): void {
  const tiles = Array.from(root.querySelectorAll<HTMLAnchorElement>('a.tile[data-slug]'));
  if (tiles.length === 0) return;
  const bySlug = new Map(tiles.map((t) => [t.dataset.slug as string, t]));
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'arch-relations');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  root.appendChild(svg);

  let raf = 0;
  const draw = () => {
    raf = 0;
    svg.replaceChildren();
    const active =
      tiles.find((t) => t.hasAttribute('data-active')) ??
      tiles.find((t) => t.getAttribute('aria-expanded') === 'true');
    if (!active) return;
    const base = root.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${base.width} ${base.height}`);
    const center = (t: HTMLElement) => {
      const r = t.getBoundingClientRect();
      return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2, w: r.width / 2, h: r.height / 2 };
    };
    const from = center(active);
    for (const slug of (active.dataset.related ?? '').split(/\s+/).filter(Boolean)) {
      const target = bySlug.get(slug);
      if (!target || target === active) continue;
      const to = center(target);
      // An den Kachelrändern andocken, damit die Linien keine Beschriftung durchkreuzen.
      const side = Math.abs(to.y - from.y) < from.h + to.h;
      const dx = Math.sign(to.x - from.x);
      const dy = Math.sign(to.y - from.y);
      // Liegt in derselben Zeile eine Kachel dazwischen, läuft die Linie unter der Zeile entlang.
      const umweg =
        side &&
        tiles.some((t) => {
          if (t === active || t === target) return false;
          const c = center(t);
          return Math.abs(c.y - from.y) < c.h && (c.x - from.x) * dx > 0 && (to.x - c.x) * dx > 0;
        });
      const path = document.createElementNS(NS, 'path');
      let b: { x: number; y: number };
      if (umweg) {
        const start = { x: from.x, y: from.y + from.h };
        b = { x: to.x, y: to.y + to.h };
        const y = Math.max(start.y, b.y) + 14;
        const q = Math.min(10, Math.abs(b.x - start.x) / 2);
        path.setAttribute(
          'd',
          `M${start.x} ${start.y} V${y - q} Q${start.x} ${y} ${start.x + dx * q} ${y} H${b.x - dx * q} Q${b.x} ${y} ${b.x} ${y - q} V${b.y}`,
        );
      } else {
        const a = side ? { x: from.x + dx * from.w, y: from.y } : { x: from.x, y: from.y + dy * from.h };
        b = side ? { x: to.x - dx * to.w, y: to.y } : { x: to.x, y: to.y - dy * to.h };
        const bend = (b.y - a.y) / 4;
        path.setAttribute('d', `M${a.x} ${a.y} C${a.x} ${a.y + bend} ${b.x} ${b.y - bend} ${b.x} ${b.y}`);
      }
      svg.appendChild(path);
      const dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('cx', String(b.x));
      dot.setAttribute('cy', String(b.y));
      dot.setAttribute('r', '4');
      svg.appendChild(dot);
    }
  };
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(draw);
  };

  const mo = new MutationObserver(schedule);
  for (const t of tiles) mo.observe(t, { attributes: true, attributeFilter: ['data-active', 'aria-expanded'] });
  const ro = new ResizeObserver(schedule);
  ro.observe(root);
  // Kachelgröße ändert sich, wenn Produkt-Chips erscheinen (R10.9).
  for (const t of tiles) ro.observe(t);
  window.addEventListener('resize', schedule);
  window.addEventListener('scroll', schedule, { passive: true });
  const panel = document.getElementById('product-panel');
  if (panel) {
    // Das Panel verschiebt das Layout beim Öffnen/Schließen.
    new MutationObserver(schedule).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
    new ResizeObserver(schedule).observe(panel);
  }
  schedule();
}

const root = document.querySelector<HTMLElement>('[data-architecture]');
if (root) initRelations(root);
