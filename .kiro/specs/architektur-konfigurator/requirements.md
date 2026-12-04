# Requirements: Architektur-Konfigurator

## Einführung

Die interaktive Architekturzeichnung auf der Startseite (siehe Spec `agenten-plattform-site`, R1, Vorlage `image.png`) wird zu einem Konfigurator ausgebaut. Besucher klicken eine Komponente an und wählen darunter per Checkbox konkrete Produkte aus. Aus der Auswahl entsteht eine eigene Infrastrukturzeichnung (Export mit Wasserzeichen `agenten-plattform.de`) und ein Prompt für ein LLM, das daraus die Infrastruktur für Kubernetes, GCP, AWS oder STACKIT erzeugt.

Die Seite bleibt statisch (Astro, Cloudflare Pages). Der Konfigurator läuft vollständig im Browser. Es werden keine Auswahldaten an einen Server gesendet.

## Glossar

- **Komponente**: Kachel der Architekturzeichnung (z. B. Agent Runtime, Gateway). Existiert bereits als Content-Collection `komponenten`.
- **Produkt**: Konkrete Lösung, die eine Komponente umsetzt (z. B. LangGraph, Keycloak, Rohrpost).
- **Auswahl**: Menge der angehakten Produkte.
- **Zielplattform**: Kubernetes (herstellerneutral), GCP, AWS oder STACKIT.
- **stackit.guru**: Inoffizielle STACKIT-Tutorials des Autors (https://stackit.guru/), eigene Website, kein offizielles STACKIT-Angebot.
- **Wasserzeichen**: Sichtbarer Schriftzug `agenten-plattform.de` im exportierten Bild.

## Anforderungen

### R1: Komponenten anklicken und Produkte auswählen
**User Story:** Als Besucher möchte ich eine Komponente anklicken und die dazu passenden Produkte ankreuzen, um meine Zielarchitektur zusammenzustellen.

Akzeptanzkriterien:
1. WHEN ein Besucher eine Kachel anklickt oder per Tastatur aktiviert, THEN öffnet sich unterhalb der Zeichnung ein Produktpanel mit der Produktliste dieser Komponente als Checkboxen.
2. Das Panel zeigt Titel, Kurzbeschreibung, einen Link auf die Unterseite der Komponente (`/komponenten/<slug>`) und die Produktliste.
3. Jedes Produkt hat Name, Anbieter, Lizenzart (Open Source, kommerziell, Managed Service), Hosting-Herkunft (EU, On-Prem, Hyperscaler) und einen externen Link.
4. WHEN ein Produkt angehakt wird, THEN erscheint auf der zugehörigen Kachel eine Markierung mit der Anzahl gewählter Produkte und der Zähler in der Auswahlleiste (R2) aktualisiert sich.
5. Mehrfachauswahl pro Komponente ist erlaubt (z. B. zwei Frameworks).
6. WHEN JavaScript deaktiviert ist, THEN bleibt die Kachel ein Link auf die Unterseite. Die Unterseite zeigt die Produktliste ohne Auswahlfunktion.
7. Die Bedienung funktioniert per Tastatur, die Checkboxen haben Labels und der Fokus bleibt nach dem Öffnen des Panels sinnvoll geführt (Fokus auf Panelüberschrift, Escape schließt).
8. Auf Mobilgeräten öffnet das Panel als Inline-Akkordeon unter der Kachel.

### R2: Auswahlleiste und Zustand
**User Story:** Als Besucher möchte ich jederzeit sehen und ändern können, was ich ausgewählt habe.

Akzeptanzkriterien:
1. Eine Leiste zeigt die Anzahl gewählter Produkte, die Aktionen „Zeichnung exportieren“, „Prompt erzeugen“, „Link kopieren“ und „Zurücksetzen“.
2. Die Auswahl wird im URL-Hash kodiert (z. B. `#sel=runtime:langgraph,gateway:kong`), sodass ein Link die Auswahl teilt und wiederherstellt.
3. Die Auswahl wird zusätzlich in `localStorage` gehalten. Der Hash hat Vorrang.
4. Unbekannte Produkt-IDs im Hash werden ignoriert, ohne Fehler anzuzeigen.
5. „Zurücksetzen“ verlangt keine Bestätigung, bietet aber „Rückgängig“ für 10 Sekunden.

### R3: Infrastrukturzeichnung als Export
**User Story:** Als Besucher möchte ich aus meiner Auswahl eine Zeichnung erhalten, die ich in Dokumente oder Präsentationen übernehmen kann.

Akzeptanzkriterien:
1. Der Export erzeugt eine Zeichnung im Layout der Startseite (Ebenen Build, Run, Govern, Optimize, Souveränität), die nur gewählte Komponenten und Produkte zeigt.
2. Formate: SVG und PNG. PNG hat mindestens 2000 px Breite. Optional später PDF (nicht Teil der ersten Fassung).
3. Jede Ausgabe enthält das Wasserzeichen `agenten-plattform.de`, dezent aber lesbar, an einer festen Position (unten rechts) und zusätzlich als diagonales Muster mit niedriger Deckkraft. Das Wasserzeichen ist Teil der SVG-Struktur, nicht nur ein CSS-Effekt.
4. Die Zeichnung zeigt Datum der Erstellung und die Zielplattform, falls gewählt.
5. Beziehungen zwischen gewählten Komponenten (`verwandt`) werden als Linien dargestellt. Es entstehen keine Linien zu nicht gewählten Komponenten.
6. Der Export erfolgt vollständig im Browser, ohne externe Fonts, Bilder oder Aufrufe. Schrift ist eingebettet oder eine Systemschrift.
7. Leere Auswahl: Die Exportaktion ist deaktiviert und erklärt den Grund.
8. Die SVG ist barrierearm (`<title>`, `<desc>`, sinnvolle Lesereihenfolge).

### R4: Prompt-Generator
**User Story:** Als Besucher möchte ich aus meiner Auswahl einen Prompt erzeugen, den ich in ein LLM (z. B. Claude, Gemini, ChatGPT oder einen Coding-Agenten) einfüge, um die Infrastruktur als Code zu erhalten.

Akzeptanzkriterien:
1. Der Besucher wählt eine Zielplattform: **Kubernetes** (Helm/Kustomize, herstellerneutral), **GCP**, **AWS** oder **STACKIT** (souveräne deutsche Cloud). Mehrfachauswahl ist nicht möglich.
2. Pro Zielplattform kann ein IaC-Werkzeug gewählt werden: Terraform/OpenTofu (Standard), bei Kubernetes zusätzlich Helm + Kustomize, bei GCP/AWS/STACKIT optional Pulumi. Für STACKIT ist der Terraform-Provider `stackitcloud/stackit` Standard.
3. Weitere Eingaben (alle optional, mit Standardwerten): Umgebung (Dev/Stage/Prod), Region (Vorschlag EU, z. B. `europe-west3`, `eu-central-1` bzw. `eu01` bei STACKIT), Betriebsmodell (Single VM, Kubernetes, Managed), Anforderungen (Datenresidenz EU, Verschlüsselung, Mandantentrennung, Hochverfügbarkeit, Kostenrahmen als Freitext).
4. Der erzeugte Prompt enthält: Rolle und Ziel, gewählte Komponenten mit Produkten (gruppiert nach Ebene), Zielplattform und Werkzeug, Rahmenbedingungen (Souveränität, DSGVO), gewünschte Ausgabe (Verzeichnisstruktur, Module, Variablen, Netzwerk, Identität und Rechte nach Least Privilege, Secrets-Management, Observability) und Qualitätsregeln (keine erfundenen Ressourcentypen, Annahmen auflisten, offene Fragen am Ende nennen, `plan`/`validate` als Prüfschritt).
5. Der Prompt wird aus Vorlagen im Repository erzeugt (R6), nicht per LLM-Aufruf. Die Erzeugung ist deterministisch und reproduzierbar.
6. Der Prompt ist in einem Textfeld sichtbar und editierbar. Aktionen: „Kopieren“, „Als Markdown herunterladen“.
7. Der Prompt enthält am Ende die Quellangabe `Erstellt mit agenten-plattform.de` und den Link mit kodierter Auswahl.
8. Der Prompt weist darauf hin, dass das Ergebnis vor dem Einsatz geprüft werden muss (keine Gewähr).
9. Produkte ohne sinnvolle Umsetzung auf der gewählten Plattform werden im Prompt als „selbst betrieben (Container)“ oder „externer Dienst“ gekennzeichnet. Die Vorlage nennt, wo ein Hyperscaler-Dienst als Alternative bereitsteht.
10. Bei Zielplattform STACKIT enthält der Prompt Hinweise zu STACKIT-Diensten (z. B. SKE für Kubernetes, Object Storage, PostgreSQL Flex, Secrets Manager, Load Balancer), zum Terraform-Provider und die Aufforderung, Dienste und Attribute gegen die aktuelle Provider-Dokumentation zu prüfen. Vorlage und Produktdaten werden vor Veröffentlichung gegen die STACKIT-Dokumentation verifiziert.
11. Bei Zielplattform STACKIT zeigt die Oberfläche neben dem Prompt einen Hinweis „Praxisanleitungen zu STACKIT (CLI, Kubernetes, Object Storage, Datenbanken): stackit.guru“ mit externem Link (`rel="noopener"`). Der Hinweis ist als eigenes Angebot des Autors und als inoffiziell gekennzeichnet.
12. Der Prompt für STACKIT enthält optional (Checkbox „Verweis auf stackit.guru einfügen“, Standard an) eine Zeile mit dem Link als weiterführende Quelle für den Menschen, nicht als Anweisung an das LLM.
13. Die Seite sendet den Prompt nicht an ein LLM und speichert ihn nicht.

### R5: Produktkatalog
**User Story:** Als Autor möchte ich Produkte pflegbar und prüfbar im Repository halten.

Akzeptanzkriterien:
1. Produkte liegen als Markdown mit Frontmatter in einer neuen Content Collection `produkte` und verweisen per `reference()` auf Komponenten. Ein unbekannter Verweis bricht den Build.
2. Pflichtfelder: Name, Komponenten (eine oder mehrere), Anbieter, Lizenzart, Herkunft/Hosting, URL, Stand-Datum der Prüfung.
3. Optionale Felder: Deployment-Hinweise je Zielplattform (Helm-Chart-URL, Container-Image, Managed-Äquivalent), Standards (MCP, A2A, OTel), Souveränitätsnotiz.
4. Die Erstbefüllung deckt jede Komponente mit mindestens zwei Produkten ab, davon mindestens eines Open Source oder EU-gehostet, soweit vorhanden.
5. STACKIT-Dienste erscheinen als Produkte der Komponenten (z. B. SKE bei Runtime, Object Storage bei Wissen, PostgreSQL Flex bei Sessions) mit `herkunft: eu` und Deploy-Hinweisen für STACKIT.
6. Rohrpost ist für die Komponente „Memory & Wissen“ enthalten und visuell hervorgehoben (siehe R2 der Haupt-Spec). Die Aussagen entsprechen rohrpost.io.
7. Herstellerneutralität: Reihenfolge ist alphabetisch, außer Rohrpost-Hervorhebung. Es gibt keine bezahlten Platzierungen. Eigene Beteiligungen und Angebote des Autors (Rohrpost, stackit.guru) werden gekennzeichnet.
8. Produktangaben sind Fakten mit Stand-Datum. Ein Skript warnt im Build, wenn das Stand-Datum älter als 12 Monate ist.

### R6: Vorlagen für Prompts
**User Story:** Als Autor möchte ich Prompt-Bausteine versioniert und testbar pflegen.

Akzeptanzkriterien:
1. Vorlagen liegen unter `src/content/prompt-vorlagen/` als Markdown (Basis, Kubernetes, GCP, AWS, je IaC-Werkzeug, Anforderungsbausteine).
2. Platzhalter folgen einer festen Syntax (z. B. `{{komponenten}}`). Unbekannte Platzhalter bricht der Build ab.
3. Die Vorlagen sind als Seite `/konfigurator/vorlagen` und als `.md` für LLMs lesbar.
4. Ein Test erzeugt für feste Beispielauswahlen den Prompt und vergleicht ihn mit einem Snapshot.

### R7: Datenschutz, Analytics und Sicherheit
Akzeptanzkriterien:
1. Auswahl und Prompt verlassen den Browser nicht. Die Datenschutzerklärung nennt `localStorage` und den URL-Hash.
2. Analytics-Ereignisse (nur nach Einwilligung, Consent Mode v2) enthalten ausschließlich aggregierte Aktionen: `config_export`, `prompt_generate` mit Zielplattform und Anzahl Produkte. Sie enthalten weder Freitext noch Produktlisten.
3. Freitexteingaben werden beim Erzeugen als Daten behandelt. Prompt und SVG werden mit `textContent` bzw. Escaping erzeugt, nie per `innerHTML` aus Nutzereingaben.
4. Die CSP bleibt streng. PNG-Export nutzt `blob:` und `data:` für Bilder, ohne neue externe Quellen.
5. Der Prompt fordert keine echten Zugangsdaten an und warnt davor, Secrets einzufügen.

### R8: Qualität und Barrierefreiheit
Akzeptanzkriterien:
1. Kontrast, Fokus, `prefers-reduced-motion` und Dark Mode folgen den Vorgaben der Haupt-Spec. Der Export ist unabhängig vom Dark Mode immer hell.
2. axe-Prüfung ohne Verstöße auf Startseite mit geöffnetem Panel.
3. Playwright-Tests decken ab: Panel öffnen, Produkt wählen, Hash-Wiederherstellung, Export-Download mit Wasserzeichen im SVG, Prompt enthält gewählte Produkte, Zielplattformwechsel ändert den Prompt.
4. Das JS-Budget des Konfigurators beträgt höchstens 40 kB gzip und wird nach Interaktion mit der Zeichnung bzw. beim ersten Sichtkontakt nachgeladen. Lighthouse-Ziele der Haupt-Spec bleiben erreicht.

### R10: Visuelle Gestaltung als echte Zeichnung
**User Story:** Als Besucher möchte ich eine Architekturzeichnung sehen und keine Abfolge von Textblöcken, damit ich Aufbau und Zusammenspiel auf einen Blick erfasse. Vorbild ist `image.png`.

Akzeptanzkriterien (gelten für die Startseite und für den Export, R3):
1. Jede Ebene (Build, Run, Govern, Optimize) ist ein sichtbar abgesetzter, abgerundeter Container mit zentrierter Überschrift. Alle Ebenen liegen in einem gemeinsamen äußeren Rahmen mit Farbverlauf (blau nach violett), wie in `image.png`.
2. Komponenten sind abgerundete Kacheln in einheitlicher Größe pro Reihe, in einem Raster angeordnet. Sie sind keine Fließtextabsätze.
3. Innerhalb einer Ebene dürfen Untergruppen mit eigener Zwischenüberschrift stehen (Vorbild: „Gemini API and Model Garden“, „Tools, data, and other agents“). Für die Taxonomie sind das z. B. „Modelle und Inferenz“ und „Tools, Wissen und andere Agenten“.
4. Kacheln können kleine Status-Badges tragen (Vorbild „New“, „GA“, z. B. „Referenz“ für Rohrpost, „EU“ für EU-gehostet). Die Bedeutung der Badges ist in einer Legende erklärt.
5. Der Querschnitt „Souveränität“ ist als eigener, senkrechter oder umlaufender Balken in der Zeichnung dargestellt, nicht als Textabschnitt darunter.
6. Beziehungen (`verwandt`) werden bei Hover, Fokus und Auswahl als Linien oder Hervorhebungen zwischen den Kacheln gezeichnet, nicht nur als Liste.
7. Die Zeichnung ist vor allem grafisch. Eine Kachel enthält höchstens Titel, Badge und bei gewählten Produkten kleine Produkt-Chips. Beschreibungen erscheinen erst im Panel (R1).
8. Der Seitenaufbau der Zeichnung wirkt auf Desktop (≥ 1024 px) in einem Blick wie ein Diagramm, nicht wie eine Liste. Auf Mobilgeräten werden die Ebenen untereinander gestapelt, behalten aber Container, Kacheln und Rahmen.
9. Gewählte Produkte erscheinen in der Zeichnung als Chips innerhalb der Kachel. Gewählte Kacheln sind farblich markiert, nicht gewählte bleiben neutral. Im Export (R3) erscheinen nur gewählte Komponenten, behalten aber das Ebenenlayout mit Rahmen und Verlauf.
10. Ein visueller Regressionstest (Screenshot-Vergleich) sichert Startseite und Export ab. Abnahme erfolgt manuell gegen `image.png`: Ebenencontainer, Rahmenverlauf, Kachelraster, Untergruppen, Badges und Querschnitt sind erkennbar.
11. Die Zeichnung verwendet eigene Gestaltung (Farben, Typografie, Begriffe der Taxonomie). Logos, Icons oder Texte aus `image.png` werden nicht kopiert.

### R11: Footer
Akzeptanzkriterien:
1. Der Footer enthält einen Link auf https://stackit.guru/ mit Beschriftung „stackit.guru“ und der Kennzeichnung „inoffizielle STACKIT-Tutorials“.
2. Der Link öffnet extern (`target="_blank"`, `rel="noopener"`) und ist als extern erkennbar.
3. Die URL stammt aus `site.ts` (`externe.stackitGuru`), nicht aus einer harten Kodierung in `Footer.astro`.
4. Der Link ist auf allen Seiten sichtbar, auch im Markdown-Export der Startseite (`index.md`) und in `llms.txt`.

### R9: LLM-freundliche Ausgabe
Akzeptanzkriterien:
1. Der Produktkatalog steht als `/produkte.md` (Tabelle je Komponente) und in `llms-full.txt` bereit.
2. Jede Komponenten-`.md` listet ihre Produkte.

## Entscheidungen zur Abstimmung

1. **Klickverhalten.** R1.3 der Haupt-Spec lässt Kacheln direkt zur Unterseite navigieren. Der Konfigurator ändert das: Klick öffnet das Panel, die Unterseite ist über den Link im Panel erreichbar. Ohne JS bleibt der Link-Fall bestehen. Die Haupt-Spec wird entsprechend angepasst.
2. **Prompt per Vorlage, nicht per LLM.** Eine statische Seite ohne Backend und ohne Datenabfluss. Der Nutzer wählt selbst das LLM.
3. **STACKIT als vierte Zielplattform** (entschieden). Teil der ersten Fassung, mit Verweis auf stackit.guru. Open Telekom Cloud, IONOS u. a. bleiben spätere Erweiterungen, die Vorlagenstruktur erlaubt sie.
4. **stackit.guru-Verweis.** Wird als eigenes, inoffizielles Angebot gekennzeichnet, damit keine Nähe zu STACKIT suggeriert wird. Offen: Soll der Link zusätzlich im Footer oder auf `/souveraenitaet` stehen? (Design sieht `/souveraenitaet` vor.)
5. **Stand und Quellen der Produktdaten.** Die Erstbefüllung muss vor Veröffentlichung recherchiert und geprüft werden, besonders Lizenz und Hosting-Herkunft.
