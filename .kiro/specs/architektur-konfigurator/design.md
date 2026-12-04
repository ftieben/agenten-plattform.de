# Design: Architektur-Konfigurator

## Überblick

Erweiterung der bestehenden `Architecture.astro`. Produkte kommen aus einer neuen Content Collection. Zustand, SVG-Export und Prompt-Erzeugung laufen als kleine TypeScript-Module im Browser. Kein Backend.

```
src/content/produkte/*.md ─┐
src/content/komponenten ───┼─► Astro Build ─► JSON-Katalog (inline, pro Seite)
src/content/prompt-vorlagen┘                         │
                                                     ▼
                        Browser: state.ts ─► export-svg.ts ─► SVG / PNG (Wasserzeichen)
                                         └─► prompt.ts     ─► Prompt (Markdown)
```

## Technik-Entscheidungen

| Thema | Entscheidung | Begründung |
|---|---|---|
| UI | Astro-Komponenten + Vanilla-TS, kein Framework | Konsistent mit Haupt-Spec, wenig JS |
| Zustand | Einfacher Store (`Set<string>` aus `komponente:produkt`), Events | Reicht für Checkboxen |
| Persistenz | URL-Hash (Vorrang) + `localStorage` | Teilbar, ohne Server |
| Export | SVG als String selbst erzeugen, PNG per `<canvas>` aus der SVG | Keine Abhängigkeit, volle Kontrolle über das Wasserzeichen |
| Prompt | Markdown-Vorlagen mit Platzhaltern, Renderer in TS | Deterministisch, snapshot-testbar, Vorlagen lesbar für LLMs |
| Laden | Konfigurator-Modul per dynamischem `import()` bei erster Interaktion/`IntersectionObserver` | JS-Budget |

## Datenmodell

```ts
const produkte = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/produkte' }),
  schema: z.object({
    title: z.string(),
    komponenten: z.array(reference('komponenten')).min(1),
    anbieter: z.string(),
    lizenz: z.enum(['open-source', 'kommerziell', 'managed']),
    herkunft: z.array(z.enum(['eu', 'on-prem', 'hyperscaler', 'us', 'sonstige'])).min(1),
    url: z.string().url(),
    geprueft: z.coerce.date(),                     // Stand-Datum
    standards: z.array(z.string()).default([]),
    souveraenitaet: z.string().optional(),
    eigeninteresse: z.boolean().default(false),   // z. B. Rohrpost
    highlight: z.enum(['rohrpost']).optional(),
    deploy: z.object({
      kubernetes: z.object({ helm: z.string().url().optional(), image: z.string().optional(), hinweis: z.string().optional() }).optional(),
      gcp: z.object({ dienst: z.string().optional(), hinweis: z.string().optional() }).optional(),
      aws: z.object({ dienst: z.string().optional(), hinweis: z.string().optional() }).optional(),
      stackit: z.object({ dienst: z.string().optional(), hinweis: z.string().optional() }).optional(),
    }).default({}),
  }),
});

const promptVorlagen = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/prompt-vorlagen' }),
  schema: z.object({
    typ: z.enum(['basis', 'plattform', 'iac', 'anforderung']),
    ziel: z.enum(['kubernetes', 'gcp', 'aws', 'stackit']).optional(),
    iac: z.enum(['terraform', 'helm-kustomize', 'pulumi']).optional(),
    order: z.number().default(0),
  }),
});
```

Die Produkt-ID ist der Dateiname (Slug). Hash-Format: `#sel=<produkt>,<produkt>&ziel=gcp&iac=terraform`. Da ein Produkt mehrere Komponenten bedienen kann, wird es global über seine ID ausgewählt und in jeder zugehörigen Komponente als angehakt angezeigt.

## Projektstruktur (neu und geändert)

```
src/
├─ content/
│  ├─ produkte/*.md
│  └─ prompt-vorlagen/{basis,kubernetes,gcp,aws,stackit,terraform,helm-kustomize,pulumi}.md
│     └─ anforderungen/{datenresidenz,verschluesselung,mandanten,ha}.md
├─ components/
│  ├─ Architecture.astro          # geändert: Klick öffnet Panel
│  ├─ ProductPanel.astro          # Server-gerenderte Produktlisten je Komponente (hidden)
│  ├─ SelectionBar.astro          # Auswahlleiste
│  ├─ PromptDialog.astro          # Zielplattform, Optionen, Textfeld
│  └─ ProductList.astro           # Produkte auf der Komponenten-Unterseite
├─ scripts/configurator/
│  ├─ state.ts                    # Store, Hash- und localStorage-Sync
│  ├─ panel.ts                    # Panel, Checkboxen, Kachelmarkierung
│  ├─ export-svg.ts               # SVG-Erzeugung inkl. Wasserzeichen, PNG-Konvertierung
│  ├─ prompt.ts                   # Vorlagen zusammensetzen
│  └─ index.ts                    # Lazy-Einstieg
├─ lib/templates.ts               # Platzhalter-Renderer, gemeinsam für Build-Validierung und Browser
└─ pages/
   ├─ produkte.md.ts              # Katalog als Markdown
   └─ konfigurator/vorlagen.astro (+ .md)
tests/
├─ prompt.test.ts                 # Snapshots
├─ state.test.ts
└─ export-svg.test.ts
```

## Visuelle Gestaltung der Zeichnung

Ziel ist ein Diagramm im Stil von `image.png`, kein Textlayout. Das gilt für die Startseite (HTML/CSS plus SVG-Overlay) und für den Export (reines SVG).

Startseite:
- Äußerer Rahmen: `.architecture` mit `padding`, `border-radius: 2rem` und `background: linear-gradient(135deg, var(--arch-blue), var(--arch-violet))`. Die Ebenen sitzen darin als weiße (Dark Mode: dunkle) Container mit `border-radius: 1.5rem` und kleinem Abstand, sodass der Verlauf als Rahmen sichtbar bleibt.
- Ebenenkopf: zentrierte Überschrift (Link auf Kategorieseite), keine Kurzbeschreibung in der Zeichnung. Die Kurzbeschreibung steht im Panel und auf der Kategorieseite.
- Kacheln: CSS Grid (4 Spalten Desktop, 2 Tablet, 1 Mobil), `min-height` einheitlich, `border-radius: 1rem`, hellblauer Hintergrund, Titel zentriert in 1 bis 2 Zeilen. Kein Fließtext.
- Untergruppen: Zwischenüberschrift in Akzentfarbe, darunter Raster. Datenfeld `gruppe` (optional) an der Komponente, daraus entstehen die Untergruppen innerhalb einer Ebene. Damit das nicht doppelt gepflegt wird, kommt das Feld in das bestehende Frontmatter (`gruppe: z.string().optional()`).
- Badges: kleine runde Pille oben rechts an der Kachel (absolut positioniert, überlappt den Rand), Farbe nach Typ (`referenz`, `eu`, später `neu`). Datenfeld `badge` im Frontmatter. Legende unter der Zeichnung.
- Querschnitt Souveränität: senkrechter Balken links oder rechts über die volle Höhe der Ebenen (Desktop). Er enthält die Komponenten der Kategorie `souveraenitaet` als gestapelte Kacheln. Mobil wird daraus eine Ebene am Ende.
- Beziehungen: ein absolut positioniertes SVG-Overlay (`pointer-events: none`) zeichnet bei aktiver Kachel Verbindungslinien zu den verwandten Kacheln. Die Koordinaten kommen aus `getBoundingClientRect()` und werden bei `resize` neu berechnet. Ohne JS entfällt das Overlay, die Zeichnung bleibt als Raster vollständig.
- Ausgewählte Produkte: Chips im unteren Bereich der Kachel. Die Kachelhöhe wächst moderat, Überlauf wird als „+N“ gekürzt.

Export (SVG):
- Gleiche Formensprache: Rahmen mit `<linearGradient>`, abgerundete `<rect>`-Container je Ebene, Kacheln als `<rect rx>`, Überschriften als zentrierter `<text>`, Badges als `<circle>`/`<rect>` mit Text, Chips als kleine `<rect>`.
- Wasserzeichen wie in R3.3.
- Nur gewählte Komponenten erscheinen. Ebenen ohne Auswahl werden ausgeblendet, damit die Zeichnung kompakt bleibt. Der Rahmen umschließt die verbleibenden Ebenen.

Abnahme:
- Playwright-Screenshots von Startseite (Desktop 1440 px, Mobil 390 px) und einem exportierten PNG als Baseline. Ein Review gegen `image.png` ist manuell Teil der Freigabe.

## Footer

- `site.ts`: `externe.stackitGuru`.
- `Footer.astro` liest den Eintrag und rendert den Link mit Zusatz „inoffizielle STACKIT-Tutorials“.
- `index.md.ts` und `llms.txt.ts` geben den Link ebenfalls aus.

## Interaktion

1. `Architecture.astro` rendert die Kacheln weiter als `<a>` (Fallback ohne JS). `ProductPanel` rendert serverseitig pro Komponente ein verstecktes `<template>` mit Checkboxen, damit Inhalte im HTML stehen und der Build keine Client-Datenabfrage braucht.
2. `panel.ts` fängt den Klick auf `a.tile` ab (`preventDefault`), schaltet das Panel um und setzt `aria-expanded` und `aria-controls`. Modifier-Klicks (Strg/Cmd, mittlere Maustaste) navigieren weiter zur Unterseite.
3. Checkbox `change` → `state.toggle(id)` → Event `selectionchange` → Kachelzähler, Leiste und Hash werden aktualisiert (`history.replaceState`).
4. Panel-Layout Desktop: unter der Zeichnung, volle Breite, Produkte als Raster. Mobil: Akkordeon direkt unter der Kachel.
5. A11y: Panel ist `role="region"` mit `aria-labelledby`, Escape schließt, Fokusring bleibt sichtbar, Zähler als `aria-live="polite"`.

## SVG-Export

- Layout wird berechnet, nicht aus dem DOM abgefotografiert (`foreignObject` ist in Canvas-Konvertierung unzuverlässig). Es gibt feste Spaltenbreiten, Zeilenumbruch von Text über gemessene Zeichenbreiten (Näherung per Systemschrift, Kürzung mit `…` plus `<title>` mit Volltext).
- Aufbau:
  - Hintergrund weiß, Ebenen als Rahmen mit Überschrift, Komponenten als Karten, Produkte als Chips in der Karte.
  - Linien für `verwandt` zwischen sichtbaren Karten (orthogonal, hinter den Karten gezeichnet).
  - Kopfzeile: Titel „Meine Agenten-Plattform“, Zielplattform, Datum.
  - Wasserzeichen: `<text>` unten rechts (`fill-opacity .6`) und ein `<pattern>` mit diagonalem, wiederholtem Schriftzug bei ca. 6 % Deckkraft über der gesamten Fläche. Beides liegt in der obersten Ebene, damit es sich nicht ohne Weiteres entfernen lässt (nach oben begrenzt: Wer die SVG bearbeitet, kann es entfernen. Das PNG ist der robustere Weg).
- Alle Texte werden mit einer `escapeXml`-Funktion eingefügt.
- PNG: SVG → `Blob` → `Image` → `canvas` (Skalierung 2×, mindestens 2000 px) → `toBlob`. Systemschrift, damit das Canvas nicht „tainted“ wird.
- Download über `a[download]` mit Dateiname `agenten-plattform-<datum>.svg|png`.

## Prompt-Generator

Aufbau des Prompts (Reihenfolge):

1. Basis: Rolle („Senior Platform Engineer“), Ziel, Sprache der Antwort.
2. Zielplattform + IaC-Werkzeug (Plattform- und Werkzeugvorlage).
3. Komponentenliste nach Ebene mit Produkt, Lizenz, Herkunft und Deploy-Hinweis für die Zielplattform.
4. Rahmenbedingungen aus den gewählten Anforderungsbausteinen und Freitext (Region, Umgebung, Budget).
5. Ausgabeformat: Verzeichnisbaum, Module, Variablen, Outputs, Netzwerk, IAM (Least Privilege), Secrets, Observability (OpenTelemetry), Backup.
6. Qualitätsregeln: nur existierende Ressourcentypen und Provider, Annahmen explizit, offene Fragen am Ende, Prüfschritte (`tofu validate`, `tofu plan`, `helm lint`, `kubeconform`), keine Zugangsdaten.
7. Fußzeile: Quelle, Link mit Auswahl, Hinweis zur Prüfpflicht.

Zielplattform-Zuordnung (Beispiele für die Vorlagen):

| Ziel | Kern | Typische Dienste |
|---|---|---|
| Kubernetes | Helm/Kustomize, Namespaces je Ebene, NetworkPolicies, Ingress/Gateway API, External Secrets, cert-manager | Cluster wird vorausgesetzt (Version als Variable) |
| GCP | Terraform `google`/`google-beta`, GKE oder Cloud Run, VPC, Workload Identity, Secret Manager, Cloud SQL/AlloyDB, Artifact Registry, Cloud Logging/Trace | Region Standard `europe-west3` |
| AWS | Terraform `aws`, EKS oder ECS Fargate, VPC, IAM Roles for Service Accounts, Secrets Manager, RDS, ECR, CloudWatch/X-Ray | Region Standard `eu-central-1` |
| STACKIT | Terraform/OpenTofu mit Provider `stackitcloud/stackit`, SKE (Kubernetes Engine), Netzwerk, Object Storage, PostgreSQL Flex, Secrets Manager, Load Balancer | Region `eu01`. Dienstumfang und Attribute vor Veröffentlichung gegen die STACKIT-Dokumentation prüfen |

### STACKIT und stackit.guru

- `src/config/site.ts` erhält `externe.stackitGuru = { url: 'https://stackit.guru/', label: 'stackit.guru', beschreibung: 'Inoffizielle STACKIT-Tutorials und Anleitungen' }`. Keine harte Kodierung in Komponenten.
- `PromptDialog` zeigt bei `ziel === 'stackit'` einen Hinweisblock mit Link (`target="_blank"`, `rel="noopener"`) und der Kennzeichnung „inoffiziell, eigenes Angebot“.
- Die Vorlage `stackit.md` enthält den Platzhalter `{{stackit_guru_zeile}}`. Der Renderer setzt ihn, wenn die Option „Verweis einfügen“ aktiv ist, sonst leer. Die Zeile steht im Fußbereich des Prompts („Weiterführend für Menschen: …“).
- Der Verweis steht zusätzlich auf `/souveraenitaet` und beim STACKIT-Eintrag in `/produkte.md`. `stackit.guru` ist kein Produkt der Auswahl, nur ein Verweis.
- Die Vorlage nennt die Terraform-Registry-Dokumentation des Providers als Prüfquelle und fordert das LLM auf, nur dokumentierte Ressourcen zu verwenden.

Der Renderer ersetzt Platzhalter (`{{ziel}}`, `{{iac}}`, `{{stackit_guru_zeile}}`, `{{komponenten}}`, `{{anforderungen}}`, `{{region}}`, `{{umgebung}}`, `{{freitext}}`, `{{link}}`, `{{datum}}`). Er schlägt bei unbekannten oder unaufgelösten Platzhaltern fehl (Build-Test und Laufzeit-Fallback mit sichtbarer Fehlermeldung).

Freitext wird im Prompt als abgegrenzter Block (`<anforderungen_nutzer>…</anforderungen_nutzer>`) eingefügt, damit er vom Rest getrennt bleibt.

## Produktkatalog (Erstbefüllung, Vorschlag)

Zu prüfen vor Veröffentlichung (Stand, Lizenz, Herkunft). Die Liste ist ein Startpunkt, keine Empfehlung.

| Komponente | Kandidaten |
|---|---|
| Agent-Framework | LangGraph, CrewAI, Google ADK, Microsoft Agent Framework, Pydantic AI |
| Low-Code-Studio | n8n, Langflow, Flowise, Dify |
| Modelle | Mistral, Llama, Qwen, Aleph Alpha, Gemini, Claude |
| Inferenz | vLLM, Ollama, llama.cpp, KServe, Vertex AI, Amazon Bedrock |
| Tools & Konnektoren | MCP-Server (offiziell), Composio |
| A2A | A2A-SDK |
| Wissen & RAG | pgvector, Qdrant, Weaviate, OpenSearch |
| Prompt- & Skill-Registry | Langfuse Prompt Management, Rohrpost Skills Registry |
| Runtime | Kubernetes, Temporal, Ray Serve, Cloud Run, ECS |
| Sessions | Redis/Valkey, PostgreSQL |
| Sandbox | gVisor, Firecracker, Kata Containers, E2B |
| Memory & Wissen | **Rohrpost**, Mem0, Zep, Letta |
| Gateway | Envoy AI Gateway, Kong, LiteLLM, Apache APISIX |
| Identität | Keycloak, Authentik, Zitadel, SPIFFE/SPIRE |
| Registry | Harbor (Artefakte), A2A Agent Cards |
| Policy | Open Policy Agent, Kyverno, Cedar |
| Guardrails | NeMo Guardrails, Llama Guard, Guardrails AI |
| Anomalieerkennung | Falco, Prometheus + Alertmanager |
| Compliance & Audit | Falco, Trivy, OpenSCAP, Grafana Loki |
| Evaluation | Ragas, DeepEval, promptfoo |
| Simulation | eigene Szenario-Harnesses, promptfoo |
| Observability | OpenTelemetry, Langfuse, Grafana, Arize Phoenix |
| Optimierung | DSPy |
| Souveränität | STACKIT, Open Telekom Cloud, IONOS, OVHcloud |
| STACKIT-Dienste (Produkte der jeweiligen Komponente) | SKE, Object Storage, PostgreSQL Flex, Secrets Manager, Load Balancer, KI-Modellbetrieb (Verfügbarkeit prüfen) |

## Barrierefreiheit der Zeichnung und des Exports

- Checkboxen sind native `<input type="checkbox">`. Gruppen als `<fieldset>` mit `<legend>`.
- Zähler und Aktionen sind Buttons, nicht Links. Statusmeldungen („Kopiert“) über `aria-live`.
- SVG mit `role="img"`, `<title>` und `<desc>` (Textliste der Auswahl).

## Sicherheit

- Alle nutzergesteuerten Strings (Freitext) werden escaped (`escapeXml`) bzw. als `textContent` geschrieben.
- Hash-Parsing: nur erlaubte Zeichen (`[a-z0-9-,:=&]`), IDs gegen den Katalog geprüft, Länge begrenzt (z. B. 2 kB).
- CSP: Ergänzung `img-src 'self' data: blob:` (bestehend plus `blob:`). Keine neuen Skriptquellen.
- Keine externen Aufrufe aus dem Konfigurator.

## Teststrategie

- Unit (Vitest): `state` (Hash Roundtrip, ungültige IDs), `templates` (Platzhalter), `prompt` (Snapshots für drei Beispielauswahlen × vier Zielplattformen), `export-svg` (enthält Wasserzeichen, escaped Freitext, keine Linien zu nicht gewählten Karten).
- E2E (Playwright): Panel öffnen, Produkt wählen, Seite neu laden mit Hash, SVG-Download enthält `agenten-plattform.de`, Prompt-Wechsel zwischen Zielplattformen, Tastaturbedienung.
- axe-Check mit geöffnetem Panel und geöffnetem Prompt-Dialog.
- Bundle-Größe in CI prüfen (≤ 40 kB gzip).
- Build-Check: Stand-Datum älter als 12 Monate erzeugt Warnung.

## Risiken

| Risiko | Gegenmaßnahme |
|---|---|
| Produktdaten veralten oder sind falsch | Stand-Datum je Produkt, Build-Warnung, Quellenlink, Hinweis „ohne Gewähr“ |
| Erzeugter Prompt liefert unbrauchbare IaC | Qualitätsregeln im Prompt, Prüfschritte, klarer Hinweis zur Prüfpflicht, Snapshot-Tests der Vorlagen |
| Wahrgenommene Befangenheit durch Rohrpost | Kennzeichnung `eigeninteresse`, neutrale Sortierung, andere Memory-Produkte gleichwertig beschrieben |
| Wasserzeichen in SVG leicht entfernbar | PNG als Standardformat im Download-Dialog, Wasserzeichen als Muster plus Signatur |
| Textumbruch im selbst erzeugten SVG ungenau | Feste Kartengrößen, Kürzung mit Volltext im `<title>`, visuelle Snapshot-Tests |
| JS-Budget | Lazy Loading, Katalog nur als schlankes JSON, keine Bibliotheken |
| STACKIT-Angaben veralten oder sind unvollständig | Vorlage fordert Prüfung gegen Provider-Doku, Stand-Datum, Review vor Veröffentlichung |
| Verweis auf stackit.guru wirkt wie offizielles Angebot | Kennzeichnung „inoffiziell, eigenes Angebot“ |
| Hohe Pflege des Katalogs | Frontmatter-Schema, Linkprüfung in CI |
