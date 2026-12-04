# Agenten-Plattform.de

Statische, interaktive Webseite über den Aufbau von Agenten-Plattformen, zugeschnitten auf den deutschen Markt (Souveränität, Datenschutz, Compliance). Die Startseite zeigt eine interaktive Architekturzeichnung. Jede Komponente und Kategorie erhält eine eigene Unterseite. Die Seite dient zugleich als Portfolio.

## Technik

- [Astro](https://astro.build) mit statischem Output (`output: 'static'`)
- Sitemap über `@astrojs/sitemap`
- Hosting auf Cloudflare
- Inhalte sollen zusätzlich als Markdown für LLMs bereitstehen

## Voraussetzungen

- Node.js ab Version 20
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
src/pages/    Seiten und Routen
src/config/   Seitenweite Konfiguration (site.ts)
public/       Statische Dateien
input.md      Ursprüngliche Projektidee
```

## Status

Frühe Phase. Die Startseite und die Unterseiten sind noch nicht umgesetzt.
