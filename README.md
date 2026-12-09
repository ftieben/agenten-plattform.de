# Agenten-Plattform.de

Statische, interaktive Webseite über den Aufbau von Agenten-Plattformen, zugeschnitten auf den deutschen Markt (Souveränität, Datenschutz, Compliance). Die Startseite zeigt eine interaktive Architekturzeichnung. Jede Komponente und Kategorie hat eine eigene Unterseite, jede Seite zusätzlich eine Markdown-Variante (`.md`, `llms.txt`) für LLMs. Die Seite dient zugleich als Portfolio.

## Technik

- [Astro](https://astro.build) mit statischem Output, Content Collections, Sitemap (`@astrojs/sitemap`)
- Hosting auf Cloudflare Pages, siehe [docs/deployment.md](docs/deployment.md)

## Voraussetzungen

- Node.js `>=22.23.4` (von Astro 7 verlangt)
- pnpm

## Entwicklung

```sh
pnpm install
pnpm dev        # Entwicklungsserver
pnpm build      # statische Seite nach dist/
pnpm preview    # Build lokal ansehen
pnpm check      # Typen und Astro-Prüfung
```

## Projektstruktur

```text
src/content/kategorien/   Kategorien (build, run, govern, optimize, souveraenitaet)
src/content/komponenten/  Komponenten der Architektur, je eine Datei
src/content/seiten/       Freie Seiten (warum, rohrpost, impressum, datenschutz, ...)
src/content.config.ts     Schema der Collections
src/pages/                Routen, .md-Endpoints, llms.txt
src/components/           Astro-Komponenten (Architekturzeichnung, Banner, CTA)
src/layouts/              Layouts
src/scripts/              Client-Skripte (Architektur-Interaktion, Konfigurator)
src/config/site.ts        Seitenweite Konfiguration (Name, URL, Social-Links)
public/                   robots.txt, _headers, _redirects, Favicon
docs/deployment.md        Deployment auf Cloudflare
```

## Inhalte hinzufügen

`aktualisiert` (Pflicht) ist das Datum der letzten inhaltlichen Änderung und erscheint in Sitemap und strukturierten Daten. `seoTitel` (optional, höchstens 60 Zeichen) ist der Titel für Suchergebnisse. Interne Links enden auf `/`.

- **Komponente:** Datei in `src/content/komponenten/` anlegen. Frontmatter gemäß `src/content.config.ts`, mit `kategorie` als Verweis auf eine Kategorie und optional `verwandt` auf andere Komponenten. Seite, Kachel in der Zeichnung, `.md`-Variante und Eintrag in `llms.txt` entstehen automatisch.
- **Kategorie:** Datei in `src/content/kategorien/`.
- **Freie Seite:** Datei in `src/content/seiten/`. Sie ist unter `/<dateiname>` erreichbar.

Danach `pnpm check` und `pnpm build` ausführen. Der Build bricht bei ungültigem Frontmatter oder fehlenden Verweisen ab.

## Deployment

Siehe [docs/deployment.md](docs/deployment.md): Cloudflare Pages, Umgebungsvariablen, Domain, www-Redirect, Checkliste vor Go-live.
