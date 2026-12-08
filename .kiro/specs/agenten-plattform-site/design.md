# Design: agenten-plattform.de

## Überblick

Statische Astro-Seite (Output `static`). Inhalte liegen als Markdown in Content Collections. Die Architekturzeichnung ist eine Astro-Komponente mit einem kleinen Client-Script für die Interaktion. Auslieferung über Cloudflare Pages.

```
Markdown (src/content) ──► Astro Build ──► dist/
   │                                        ├─ HTML-Seiten
   │                                        ├─ *.md (LLM-Variante)
   │                                        ├─ llms.txt / llms-full.txt
   │                                        ├─ sitemap.xml, robots.txt
   │                                        └─ _headers, _redirects
   └─ Frontmatter-Schema (zod) ──► Daten der Architekturzeichnung
```

## Technik-Entscheidungen

| Thema | Entscheidung | Begründung |
|---|---|---|
| Framework | Astro, TypeScript strict | Vorgabe, Content Collections mit Schema |
| Interaktion | Astro-Komponente + Vanilla-TS, kein UI-Framework | Wenig JS, funktioniert ohne JS als Linkliste |
| Zeichnung | HTML/SVG mit CSS Grid | Zugänglich, stilbar, von Crawlern lesbar |
| Styling | Plain CSS mit Custom Properties | Kein Overhead, Dark Mode einfach |
| Inhalte | `astro:content`, Markdown | Markdown-Export bleibt trivial |
| Markdown-Export | Endpoints `[slug].md.ts` | Erzeugt statische `.md`-Dateien |
| Analytics | GA4 via gtag, Consent Mode v2, eigener Banner | DSGVO-konform |
| Hosting | Cloudflare Pages | Vorgabe |
| Paketmanager | pnpm, Node LTS | Reproduzierbar |

## Projektstruktur

```
/
├─ astro.config.mjs
├─ package.json
├─ public/        _headers, _redirects, robots.txt, favicon.svg
└─ src/
   ├─ config/site.ts              # Name, URL, Social-Links, GA-ID
   ├─ content.config.ts           # Collections + Schemas
   ├─ content/
   │  ├─ kategorien/*.md
   │  ├─ komponenten/*.md
   │  └─ seiten/*.md              # warum, souveraenitaet, rohrpost, ueber-mich, impressum, datenschutz
   ├─ components/                 # Architecture, ArchitectureTile, RohrpostBanner, LinkedInCta, ConsentBanner, Header, Footer, SeoHead
   ├─ layouts/                    # BaseLayout, ContentLayout
   ├─ lib/markdown.ts             # Markdown-Rendering für .md und llms-Dateien
   ├─ scripts/                    # architecture.ts, consent.ts
   ├─ pages/
   │  ├─ index.astro
   │  ├─ kategorien/[slug].astro  + [slug].md.ts
   │  ├─ komponenten/[slug].astro + [slug].md.ts
   │  ├─ [slug].astro  + [slug].md.ts
   │  ├─ llms.txt.ts
   │  └─ llms-full.txt.ts
   └─ styles/global.css
```

## Datenmodell

```ts
const komponenten = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/komponenten' }),
  schema: z.object({
    title: z.string(),
    kategorie: reference('kategorien'),
    kurz: z.string().max(160),
    order: z.number(),
    verwandt: z.array(reference('komponenten')).default([]),
    standards: z.array(z.string()).default([]),   // MCP, A2A, OTel ...
    souveraenitaet: z.string(),                    // ein Satz
    highlight: z.enum(['rohrpost']).optional(),
    extern: z.object({ label: z.string(), url: z.string().url() }).optional(),
  }),
});

const kategorien = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/kategorien' }),
  schema: z.object({ title: z.string(), kurz: z.string(), order: z.number() }),
});

const seiten = defineCollection({ /* title, description, order, nav */ });
```

`reference()` bricht den Build bei unbekannten Verweisen (R3.5).

## Architekturzeichnung

- `Architecture.astro` lädt Kategorien (sortiert) und Komponenten. Pro Kategorie entsteht eine `<section>` mit linkender Überschrift und Kacheln als `<a>`.
- Beziehungen stammen aus `verwandt`. Das Script setzt bei Hover/Fokus `data-related` auf verbundene Kacheln und zeigt ein Detail-Panel (Kurzbeschreibung, Standards, Link).
- Klickverhalten (R1.3): Bei aktivem JS öffnet ein Klick oder die Tastaturaktivierung einer Kachel das Produkt-Panel des Architektur-Konfigurators (`preventDefault`). Die Unterseite ist über den Link im Panel erreichbar. Bei Modifikator-Klick (Strg/Cmd/Shift, Mittelklick) wird nicht abgefangen, der Browser navigiert zur Unterseite. Ebenenüberschriften navigieren direkt.
- Ohne JS bleibt es eine Linkstruktur (R1.4); die Kachel ist dann ein normaler Link.
- Mobil: Ebenen untereinander, Kacheln einspaltig, Detail als Inline-Akkordeon.
- Der Querschnitt „Souveränität“ ist ein vertikaler Balken neben den Ebenen.
- Die Rohrpost-Kachel erhält Akzentfarbe und Badge „Referenz: rohrpost.io“.
- A11y: `role="group"` pro Ebene mit `aria-labelledby`, sichtbarer Fokusring, `prefers-reduced-motion` wird beachtet.

## Startseite

1. Hero: Claim, Untertitel zur Souveränität, Button „Architektur erkunden“.
2. Architekturzeichnung.
3. Rohrpost-Banner (Problem, Lösung, externer Link, Link auf `/rohrpost`).
4. „Wozu das Ganze?“ mit drei Nutzenkarten und Link auf `/warum`.
5. Teaser Souveränität.
6. Portfolio-Zeile: GitHub, LinkedIn, Medium, tieben.biz.
7. Call-to-Action (`LinkedInCta.astro`): abgesetzter Abschnitt vor dem Footer mit dem Text „Für Fragen schreiben Sie mich gerne auf LinkedIn an“ und einem Primär-Button zum LinkedIn-Profil (`site.social.linkedin`, `target="_blank"`, `rel="noopener noreferrer"`). Der Hero enthält zusätzlich einen kompakten Sekundär-Button mit demselben Ziel.

## Rohrpost-Inhalt (Quelle: rohrpost.io)

- Kernaussage: „Don't spend tokens without keeping the knowledge“. Langzeitgedächtnis für KI auf eigener Hardware.
- Pipeline: Capture, Transport, Distill, Recall.
- Merkmale: MCP-nativ, Knowledge Graph, Hybrid Retrieval, replaybarer Stream, Rust (läuft auf kleinem VPS oder Raspberry Pi), Graph Explorer, Skills Registry, Open Knowledge Format (Export, kein Lock-in), OpenAI-kompatibler Proxy.
- Betrieb: Single VM (Docker Compose), Kubernetes (Helm), Managed (app.rohrpost.io).
- Einordnung: Run → Memory & Wissen. Bezüge zu Govern → Compliance & Audit (Audit-Trail) und Build → Prompt- & Skill-Registry.
- Texte werden paraphrasiert und nur mit Aussagen von rohrpost.io belegt.

## Markdown-Ausgabe für LLMs

- `[slug].md.ts` nutzt `getStaticPaths` und liefert `# Titel`, Kurzbeschreibung, Metadaten (Kategorie, Standards, Souveränität, Verwandte mit Links auf `.md`) und den Originaltext.
- `llms.txt` folgt llmstxt.org: H1, Blockquote-Zusammenfassung, Abschnitte je Kategorie mit `- [Titel](url.md): Kurz`.
- `llms-full.txt` konkateniert alle Seiten.
- `SeoHead` setzt `<link rel="alternate" type="text/markdown" href="...md">`.
- `_headers`: `/*.md` → `Content-Type: text/markdown; charset=utf-8`.

## Analytics und Consent

- `consent.ts` ruft zuerst `gtag('consent','default', {analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'})` auf.
- Das GA-Skript wird erst nach Zustimmung nachgeladen. Die Entscheidung liegt in `localStorage`.
- Der Footer-Link „Cookie-Einstellungen“ öffnet den Banner erneut.
- `PUBLIC_GA_ID` wird zur Build-Zeit gelesen. Fehlt sie, entfallen Banner und Skript.
- Die CSP erlaubt `googletagmanager.com` und `google-analytics.com`.

## Header (Auszug `_headers`)

```
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; img-src 'self' data: https://*.google-analytics.com; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'
/*.md
  Content-Type: text/markdown; charset=utf-8
```

Inline-Skripte lassen sich später durch Hashes ersetzen, um `'unsafe-inline'` zu entfernen.

## Deployment

- Cloudflare Pages: Build `pnpm build`, Output `dist`, Env `PUBLIC_GA_ID`, `NODE_VERSION`.
- CI (GitHub Actions): `pnpm install --frozen-lockfile`, `astro check`, `astro build`, Linkprüfung auf `dist`, Lighthouse CI auf der Startseite.
- Custom Domain `agenten-plattform.de`, `www` leitet um.

## Teststrategie

- Build-Zeit: Schema- und Referenzprüfung.
- Skripttest: Jede Inhaltsseite hat ein `.md`, `llms.txt` enthält alle Seiten.
- Playwright-Smoketests: Alle Kacheln sichtbar, Tastaturnavigation, Navigation zur Unterseite, GA lädt nicht vor Einwilligung.
- axe-Prüfung auf Startseite und einer Komponentenseite.
- Lighthouse CI mit den Zielen aus R11.3.

## Risiken

| Risiko | Gegenmaßnahme |
|---|---|
| Rechtliche Aussagen veralten | Quellen und Stand-Datum je Seite, Hinweis „keine Rechtsberatung“ |
| GA und DSGVO | Consent Mode v2 mit Default denied, Datenschutzerklärung |
| Zeichnung auf Mobil überladen | Mobile-First-Layout mit Akkordeon |
| Rohrpost-Aussagen weichen von der Quelle ab | Nur Aussagen von rohrpost.io, Review vor Veröffentlichung |
