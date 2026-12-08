# Requirements: agenten-plattform.de

## Einführung

agenten-plattform.de ist eine statische, interaktive Website über den Aufbau von Agenten-Plattformen. Sie dient zugleich als professionelles Portfolio des Autors und richtet sich an den deutschen Markt (Souveränität, DSGVO, EU AI Act, On-Prem). Die Startseite ist eine interaktive Architekturzeichnung. Jede Kategorie und jede Komponente erhält eine eigene Unterseite. rohrpost.io wird prominent platziert.

Quellen: `input.md`, `image.png` (Inspiration: Gemini Enterprise Agent Platform mit den Ebenen Build / Scale / Govern / Optimize), https://rohrpost.io/.

## Glossar

- **Kategorie**: Ebene der Architektur (Build, Run, Govern, Optimize, Souveränität).
- **Komponente**: Baustein innerhalb einer Kategorie (z. B. Agent Runtime, Memory & Wissen).
- **Architekturzeichnung**: Interaktive SVG/HTML-Darstellung auf der Startseite.

## Anforderungen

### R1: Interaktive Architekturzeichnung auf der Startseite
**User Story:** Als Besucher möchte ich auf einen Blick Komponenten und Zusammenspiel einer Agenten-Plattform sehen, um die Gesamtarchitektur zu verstehen.

Akzeptanzkriterien:
1. WHEN die Startseite geladen wird, THEN zeigt sie die Architekturzeichnung mit allen Kategorien als Ebenen und allen Komponenten als Kacheln.
2. WHEN ein Besucher eine Kachel mit der Maus oder per Tastatur fokussiert, THEN werden Kurzbeschreibung und die Beziehungen zu anderen Komponenten hervorgehoben.
3. WHEN ein Besucher eine Ebenenüberschrift aktiviert, THEN navigiert er zur zugehörigen Unterseite. WHEN ein Besucher bei aktivem JavaScript eine Kachel anklickt oder per Tastatur aktiviert, THEN öffnet sich das Produkt-Panel des Architektur-Konfigurators (siehe Spec `architektur-konfigurator`), und die Komponenten-Unterseite ist über den Link im Panel erreichbar. WHEN ein Besucher eine Kachel mit Modifikator (Strg/Cmd/Shift, Mittelklick) aktiviert, THEN navigiert der Browser wie bei einem normalen Link zur Unterseite. WHEN JavaScript deaktiviert ist, THEN bleibt die Kachel ein Link zur Unterseite.
4. WHEN JavaScript deaktiviert ist, THEN bleibt die Zeichnung als Linkstruktur nutzbar (Progressive Enhancement).
5. Die Zeichnung ist per Tastatur bedienbar, hat ARIA-Beschriftungen und ist auf Mobilgeräten nutzbar (Layout wechselt auf gestapelte Ebenen).
6. Die Daten der Zeichnung werden aus den Inhaltsdateien (R3) erzeugt und nicht doppelt gepflegt.

### R2: Prominente Platzierung von rohrpost.io
**User Story:** Als Autor möchte ich rohrpost.io als Referenzlösung für das Gedächtnis von Agenten sichtbar platzieren.

Akzeptanzkriterien:
1. Die Startseite enthält einen hervorgehobenen Bereich (Hero oder Banner) zu Rohrpost mit Kernaussage und Link auf https://rohrpost.io/.
2. In der Architekturzeichnung ist die Komponente „Memory & Wissen“ visuell hervorgehoben und trägt einen Rohrpost-Hinweis.
3. Es gibt eine Unterseite `/komponenten/memory` und eine Seite `/rohrpost` mit: Problem (Tokens verfallen ohne Gedächtnis), Lösung (Capture, Transport, Distill, Recall), Merkmale (Knowledge Graph, Hybrid Retrieval, MCP-nativ, On-Prem, Rust, Open Knowledge Format, Skills Registry), Zielgruppen (Solo, Teams, Enterprise) und Betriebsarten (Single VM, Kubernetes, Managed).
4. Externe Links auf rohrpost.io sind als extern erkennbar.
5. Aussagen über Rohrpost stimmen mit rohrpost.io überein und werden nicht übertrieben.

### R3: Eigene Unterseiten für Kategorien und Komponenten
**User Story:** Als Besucher möchte ich zu jeder Kategorie und Komponente vertiefende Inhalte lesen.

Akzeptanzkriterien:
1. Jede Kategorie hat eine Seite unter `/kategorien/<slug>`, jede Komponente unter `/komponenten/<slug>`.
2. Inhalte liegen als Markdown mit Frontmatter in Astro Content Collections (Felder: Titel, Kategorie, Kurzbeschreibung, Reihenfolge, verwandte Komponenten, Standards/Protokolle, Souveränitätsaspekt).
3. Jede Komponentenseite enthält: Was ist das, Wozu braucht man es (Nutzen), Souveränitäts- und Compliance-Aspekte, typische Standards (z. B. MCP, A2A, OpenTelemetry), Verwandte Komponenten.
4. Jede Kategorieseite listet ihre Komponenten und erklärt ihren Zweck.
5. Ein Build schlägt fehl, wenn Frontmatter ungültig ist oder ein Verweis auf eine unbekannte Komponente existiert (Schema-Validierung).

### R4: Ausgangs-Taxonomie
Die erste Fassung deckt herstellerneutral folgende Ebenen ab, inspiriert von `image.png`:

| Kategorie | Komponenten |
|---|---|
| Build | Agent-Framework & SDK, Low-Code-Studio, Modelle (proprietär & Open Weights), Modell-Inferenz, Tools & Konnektoren (MCP), Agent-zu-Agent-Kommunikation (A2A), Wissen & RAG, Prompt- & Skill-Registry |
| Run (Scale) | Agent Runtime, Sessions, Sandbox, Memory & Wissen (Rohrpost) |
| Govern | Gateway, Identität, Registry, Policy, Sicherheit & Guardrails, Anomalieerkennung, Compliance & Audit |
| Optimize | Evaluation, Simulation, Observability, Optimierung |
| Souveränität (Querschnitt) | Hosting & Datenresidenz, Betriebsmodelle (On-Prem, EU-Cloud), Offenheit & Portabilität |

Akzeptanzkriterien:
1. Alle Komponenten existieren als Inhaltsdatei mit dem Mindestinhalt aus R3.3.
2. Die Taxonomie ist allein durch Hinzufügen oder Ändern von Inhaltsdateien erweiterbar.
3. Es werden keine Herstellerlogos oder Texte aus der Inspirationsquelle übernommen.

### R5: Nutzen und Einordnung („Wozu das Ganze?“)
Akzeptanzkriterien:
1. Eine Seite `/warum` und ein Abschnitt auf der Startseite erklären, was eine Agenten-Plattform ist, welche Probleme sie löst (Wildwuchs, fehlende Kontrolle, Kosten, wiederholter Kontext, Compliance) und wann man sie braucht.
2. Die Seite enthält konkrete Szenarien (z. B. Mittelstand, Verwaltung, regulierte Branchen).
3. Ein kurzer Einstieg „Wo fange ich an?“ verlinkt auf relevante Komponenten.

### R6: Fokus Deutscher Markt und Souveränität
Akzeptanzkriterien:
1. Die Sprache der Website ist Deutsch. Fachbegriffe dürfen englisch bleiben.
2. Eine Seite `/souveraenitaet` behandelt Datensouveränität, DSGVO, EU AI Act, NIS2, Datenresidenz, Vendor-Lock-in, Open Weights, On-Prem und EU-Hosting.
3. Jede Komponentenseite weist ihren Souveränitätsaspekt aus (R3.2).
4. Rechtliche Aussagen sind als allgemeine Information gekennzeichnet (keine Rechtsberatung), mit Quellen und Stand-Datum belegt.

### R7: Portfolio-Wirkung und rechtliche Seiten
Akzeptanzkriterien:
1. Header und Footer enthalten Links zu GitHub, LinkedIn, Medium und tieben.biz (URLs in zentraler Konfiguration).
2. Eine „Über mich“-Seite enthält ein Kurzprofil und Verweise auf Artikel.
3. Impressum und Datenschutzerklärung existieren und nennen Google Analytics.
4. Das Design ist professionell und konsistent, unterstützt Hell/Dunkel (`prefers-color-scheme`) und erfüllt WCAG 2.1 AA.

### R8: Google Analytics mit Einwilligung
Akzeptanzkriterien:
1. Google Analytics 4 wird nur nach ausdrücklicher Einwilligung über einen Consent-Banner geladen (Consent Mode v2, Default: denied).
2. Die Messung-ID kommt aus der Umgebungsvariable `PUBLIC_GA_ID`. Ohne ID wird nichts geladen.
3. Der Nutzer kann die Einwilligung jederzeit widerrufen (Link im Footer).
4. Datenschutzhinweise zu Google Analytics sind in der Datenschutzerklärung dokumentiert.

### R9: LLM-freundliche Markdown-Ausgabe
**User Story:** Als LLM oder Agent-Entwickler möchte ich Inhalte als sauberes Markdown abrufen.

Akzeptanzkriterien:
1. Zu jeder Inhaltsseite existiert unter derselben URL mit Endung `.md` (z. B. `/komponenten/memory.md`) das Markdown mit Titel und Metadaten.
2. `/llms.txt` listet alle Seiten mit Kurzbeschreibung und Link auf das `.md`. `/llms-full.txt` enthält den gesamten Inhalt.
3. Jede HTML-Seite verweist per `<link rel="alternate" type="text/markdown">` auf ihre Markdown-Variante.
4. Die Markdown-Dateien entstehen beim Build und werden mit `Content-Type: text/markdown; charset=utf-8` ausgeliefert.
5. `robots.txt` erlaubt KI-Crawler ausdrücklich, `sitemap.xml` wird erzeugt.

### R10: Statischer Build und Betrieb auf Cloudflare
Akzeptanzkriterien:
1. Das Projekt nutzt Astro im statischen Output-Modus (`output: 'static'`) ohne Server-Laufzeit.
2. Das Deployment erfolgt auf Cloudflare Pages (oder Workers Static Assets) über Git-Integration oder GitHub Actions.
3. `_headers` setzt Sicherheits-Header (CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) und den Content-Type für `.md`.
4. Die Domain `agenten-plattform.de` ist dokumentiert (DNS, www-Weiterleitung).

### R11: SEO und Qualität
Akzeptanzkriterien:
1. Jede Seite hat Title, Description, Canonical, Open-Graph-Daten und `lang="de"`.
2. Strukturierte Daten (JSON-LD: WebSite, Person, TechArticle) sind vorhanden.
3. Lighthouse-Werte ≥ 95 für Performance, Accessibility, Best Practices und SEO auf der Startseite.
4. CI führt Build, Typprüfung (`astro check`), Linkprüfung und Content-Schema-Validierung aus.

### R12: Call-to-Action „Kontakt über LinkedIn“
**User Story:** Als Besucher mit Fragen möchte ich den Autor direkt und ohne Umweg kontaktieren können.

Akzeptanzkriterien:
1. Die Startseite enthält einen klar erkennbaren Call-to-Action mit dem Text „Für Fragen schreiben Sie mich gerne auf LinkedIn an“ und einem Button, der auf das LinkedIn-Profil verlinkt.
2. Der Link stammt aus der zentralen Konfiguration (R7.1), öffnet in einem neuen Tab und trägt `rel="noopener noreferrer"`.
3. Der Call-to-Action ist als eigener, visuell abgesetzter Abschnitt direkt vor dem Footer platziert und steht zusätzlich kompakt im Hero (Sekundär-Button).
4. Der Button erfüllt WCAG 2.1 AA (Kontrast, Fokus, aussagekräftiger Linktext).
5. Der Call-to-Action wird in der Markdown-Ausgabe der Startseite (R9) als Text mit Link wiedergegeben.

## Nicht-Ziele
- Kein Backend, keine Datenbank, keine Nutzerkonten.
- Kein Blog-CMS. Artikel liegen auf Medium und werden verlinkt.
- Keine Mehrsprachigkeit in der ersten Version.

## Offene Punkte
1. URLs für GitHub, LinkedIn, Medium (tieben.biz ist vorgegeben).
2. GA4-Messung-ID.
3. Angaben für Impressum und „Über mich“.
4. Branding (Logo, Farben). Ohne Vorgabe wird ein neutrales, professionelles Design umgesetzt.
5. Bestätigung der Taxonomie aus R4.
