# Tasks: agenten-plattform.de

- [x] 1. Projekt aufsetzen
  - [x] 1.1 Astro-Projekt (TypeScript strict, pnpm) mit `output: 'static'`, `site: https://agenten-plattform.de` und Sitemap-Integration anlegen (R10.1)
  - [x] 1.2 `src/config/site.ts` mit Name, URL, Social-Links (GitHub, LinkedIn, Medium, tieben.biz) und GA-ID aus `PUBLIC_GA_ID` (R7.1, R8.2)
  - [x] 1.3 Globales CSS mit Design-Tokens, Hell/Dunkel und Fokusstilen (R7.4)

- [x] 2. Content-Modell
  - [x] 2.1 `content.config.ts` mit Collections `kategorien`, `komponenten`, `seiten` und `reference()`-Verweisen (R3.2, R3.5)
  - [x] 2.2 Kategorie-Dateien: build, run, govern, optimize, souveraenitaet (R4)
  - [x] 2.3 Komponentendateien gemäß Taxonomie in R4 mit Mindestinhalt (R3.3, R4.1)
  - [x] 2.4 Seitendateien: warum, souveraenitaet, rohrpost, ueber-mich, impressum, datenschutz (R5, R6, R7)

- [x] 3. Layouts und Seiten
  - [x] 3.1 `BaseLayout` und `SeoHead` (Title, Description, Canonical, OG, JSON-LD, `lang="de"`, alternate-Link auf `.md`) (R9.3, R11.1, R11.2)
  - [x] 3.2 Header und Footer mit Social-Links und Cookie-Einstellungen (R7.1, R8.3)
  - [x] 3.3 Seiten `kategorien/[slug]`, `komponenten/[slug]`, `[slug]` mit Liste verwandter Komponenten (R3.1, R3.4)

- [x] 4. Architekturzeichnung
  - [x] 4.1 `Architecture.astro` und `ArchitectureTile.astro` mit Daten aus den Collections, Linkstruktur ohne JS (R1.1, R1.4, R1.6)
  - [x] 4.2 `architecture.ts`: Hervorhebung verwandter Kacheln bei Hover/Fokus, Detail-Panel, Tastaturbedienung (R1.2, R1.5)
  - [x] 4.3 Responsives Layout (Mobil gestapelt, Akkordeon) und `prefers-reduced-motion` (R1.5)
  - [x] 4.4 Querschnitt „Souveränität“ in der Zeichnung (R6)

- [x] 5. Rohrpost und Startseite
  - [x] 5.1 `RohrpostBanner.astro` mit Problem/Lösung und externem Link (R2.1, R2.4)
  - [x] 5.2 Hervorhebung der Memory-Kachel mit Rohrpost-Badge (R2.2)
  - [x] 5.3 Inhalte `/rohrpost` und `/komponenten/memory` aus den rohrpost.io-Quellen schreiben (R2.3, R2.5)
  - [x] 5.4 `index.astro` zusammensetzen: Hero, Zeichnung, Rohrpost, Nutzen, Souveränität, Portfolio-Zeile, Call-to-Action (R1, R5, R12)
  - [x] 5.5 `LinkedInCta.astro` mit Text „Für Fragen schreiben Sie mich gerne auf LinkedIn an“ und Button, Link aus `site.ts`; Sekundär-Button im Hero (R12.1 bis R12.4)
  - [x] 5.6 CTA in der Markdown-Variante der Startseite ausgeben (R12.5)

- [x] 6. Markdown für LLMs
  - [x] 6.1 `.md`-Endpoints für Kategorien, Komponenten und Seiten (R9.1)
  - [x] 6.2 `llms.txt` und `llms-full.txt` (R9.2)
  - [x] 6.3 `robots.txt` (KI-Crawler erlaubt) und Sitemap (R9.5)

- [x] 7. Analytics und Datenschutz
  - [x] 7.1 `ConsentBanner.astro` und `consent.ts` mit Consent Mode v2 und nachgeladenem GA4 (R8.1, R8.2)
  - [x] 7.2 Widerruf über Footer-Link (R8.3)
  - [x] 7.3 Datenschutzerklärung und Impressum mit markierten Platzhaltern für persönliche Angaben (R7.3, R8.4)

- [x] 8. Cloudflare
  - [x] 8.1 `public/_headers` (Sicherheits-Header, CSP, `.md`-Content-Type) und `_redirects` (R10.3)
  - [x] 8.2 Deployment-Doku: Pages-Projekt, Build-Befehl, Env-Variablen, Domain, www-Redirect (R10.2, R10.4)

- [ ] 9. Qualitätssicherung
  - [x] 9.1 GitHub Actions: `astro check`, Build, Linkprüfung (R11.4)
  - [x] 9.2 Test: Jede Inhaltsseite hat ein `.md`, `llms.txt` ist vollständig (R9.1, R9.2)
  - [ ] 9.3 Playwright-Smoketests und axe-Prüfung (R1, R7.4, R8.1)
  - [ ] 9.4 Lighthouse CI mit Zielwerten (R11.3)

- [ ] 10. Inhaltsfreigabe
  - [ ] 10.1 Offene Punkte aus requirements.md klären (URLs, GA-ID, Impressum, Branding)
  - [ ] 10.2 Inhalte gegen Quellen prüfen (Rohrpost, rechtliche Aussagen mit Stand-Datum)
