# Tasks: Architektur-Konfigurator

- [ ] 1. Datenmodell
  - [ ] 1.1 Collections `produkte` und `prompt-vorlagen` in `content.config.ts` mit Schema und `reference()` (R5.1, R5.2, R6.1)
  - [ ] 1.2 Build-Warnung für Stand-Datum älter als 12 Monate (R5.7)
  - [ ] 1.3 Produktdateien für alle Komponenten recherchieren, prüfen und anlegen, inklusive Rohrpost (R5.4, R5.5, R5.6)

- [ ] 2. Zustand und Panel
  - [ ] 2.1 `state.ts` mit Store, Hash- und localStorage-Sync, Validierung der IDs (R2.2 bis R2.4)
  - [ ] 2.2 `ProductPanel.astro` und `ProductList.astro` (serverseitig gerendert, auch auf Komponentenseiten) (R1.2, R1.3, R1.6)
  - [ ] 2.3 `Architecture.astro` und `panel.ts`: Klick öffnet Panel, Modifier-Klick navigiert, Kachelzähler, Escape, Fokusführung (R1.1, R1.4, R1.5, R1.7)
  - [ ] 2.4 Mobiles Akkordeon-Layout (R1.8)
  - [ ] 2.5 `SelectionBar.astro` mit Zähler, Teilen-Link, Zurücksetzen und Rückgängig (R2.1, R2.5)
  - [ ] 2.6 Haupt-Spec R1.3 anpassen (Klickverhalten)

- [ ] 2b. Visuelle Gestaltung (R10)
  - [ ] 2b.1 Frontmatter um `gruppe` und `badge` erweitern, Inhalte der Komponenten ergänzen (R10.3, R10.4)
  - [ ] 2b.2 `Architecture.astro` und CSS: Gradient-Rahmen, Ebenencontainer, Kachelraster, Untergruppen, Badges, Legende (R10.1 bis R10.4, R10.7)
  - [ ] 2b.3 Querschnitt Souveränität als Balken (R10.5)
  - [ ] 2b.4 SVG-Overlay für Beziehungslinien (R10.6)
  - [ ] 2b.5 Chips für gewählte Produkte in den Kacheln, farbliche Markierung (R10.9)
  - [ ] 2b.6 Responsives Verhalten: Desktop als Diagramm, Mobil gestapelt mit Containern (R10.8)
  - [ ] 2b.7 Screenshot-Baselines (Desktop, Mobil) und manueller Abgleich mit `image.png` (R10.10, R10.11)

- [ ] 3. Export
  - [ ] 3.1 `export-svg.ts`: Gradient-Rahmen, Ebenencontainer, Kacheln, Badges, Produkt-Chips, Beziehungslinien, Kopfzeile (R3.1, R3.4, R3.5, R10.9)
  - [ ] 3.2 Wasserzeichen als Signatur und Muster, `escapeXml`, `<title>`/`<desc>` (R3.3, R3.8, R7.3)
  - [ ] 3.3 PNG-Konvertierung (2×, ≥ 2000 px), Download, deaktivierter Zustand bei leerer Auswahl (R3.2, R3.6, R3.7)

- [ ] 4. Prompt-Generator
  - [ ] 4.1 `lib/templates.ts` mit Platzhalter-Renderer und Fehlerbehandlung (R6.2)
  - [ ] 4.2 Vorlagen: Basis, Kubernetes, GCP, AWS, STACKIT, Terraform/OpenTofu, Helm+Kustomize, Pulumi, Anforderungsbausteine (R4.2, R4.4, R4.8, R4.9)
  - [ ] 4.3 `prompt.ts` und `PromptDialog.astro`: Zielplattform, Werkzeug, Region, Umgebung, Anforderungen, Freitext (R4.1, R4.3)
  - [ ] 4.4 Textfeld, Kopieren, Markdown-Download, Quellenzeile mit Link (R4.6, R4.7)
  - [ ] 4.5 STACKIT: Hinweisblock mit Link auf stackit.guru, Option „Verweis einfügen“, Eintrag in `site.ts`, Link auf `/souveraenitaet` (R4.10 bis R4.12)
  - [ ] 4.6 Seite `/konfigurator/vorlagen` und `.md` (R6.3)

- [ ] 5. Einbindung
  - [ ] 5.1 Lazy-Laden des Konfigurators in `index.astro` (R8.4)
  - [ ] 5.2 `/produkte.md`, Ergänzung von `llms-full.txt` und Komponenten-`.md` (R9)
  - [ ] 5.3 CSP um `blob:` ergänzen, Datenschutzerklärung um localStorage und URL-Hash erweitern (R7.1, R7.4)
  - [ ] 5.4 Analytics-Ereignisse hinter Consent (R7.2)

- [ ] 5b. Footer
  - [ ] 5b.1 `externe.stackitGuru` in `site.ts`, Link im `Footer.astro`, in `index.md.ts` und `llms.txt.ts` (R11)

- [ ] 6. Qualitätssicherung
  - [ ] 6.1 Vitest einrichten, Unit-Tests für `state`, `templates`, `prompt`-Snapshots, `export-svg` (R6.4, R3.3)
  - [ ] 6.2 Playwright-E2E (R8.3)
  - [ ] 6.3 axe-Prüfung mit geöffnetem Panel und Dialog (R8.2)
  - [ ] 6.4 Bundle-Größe und Lighthouse in CI (R8.4)

- [ ] 7. Freigabe
  - [ ] 7.0 STACKIT-Dienste und Provider-Ressourcen gegen die aktuelle STACKIT-Dokumentation prüfen (R4.10, R5.5)
  - [ ] 7.1 Produktangaben gegen Quellen prüfen (Lizenz, Herkunft, Stand)
  - [ ] 7.2 Erzeugte Prompts für alle vier Zielplattformen mit einem LLM gegenprüfen (Ergebnis plausibel, Validierung läuft durch)
  - [ ] 7.3 Hinweise zu Eigeninteresse (Rohrpost) und „ohne Gewähr“ prüfen
