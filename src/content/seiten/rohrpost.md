---
title: "Rohrpost: Langzeitgedächtnis für KI"
description: "Rohrpost von rohrpost.io ist ein Langzeitgedächtnis für KI-Assistenten und Agenten, das auf eigener Hardware läuft."
order: 30
nav: true
seoTitel: "Rohrpost: Langzeitgedächtnis für KI auf eigener Hardware"
aktualisiert: 2026-12-09
---

[Rohrpost](https://rohrpost.io/) ↗ (externe Seite) ist ein Langzeitgedächtnis für KI-Assistenten und Agenten. Das Leitmotiv des Projekts lautet sinngemäß: Wer Tokens ausgibt, soll das Wissen behalten. In der Architektur dieser Seite gehört Rohrpost zur Komponente [Memory & Wissen](/komponenten/memory/) in der Ebene Run.

> **Eigeninteresse:** Rohrpost ist ein Projekt des Autors von agenten-plattform.de. Diese Seite ist keine unabhängige Bewertung.
>
> Die Angaben auf dieser Seite sind eine Zusammenfassung der Darstellung auf rohrpost.io. Maßgeblich ist die dortige Beschreibung.

## Das Problem

Ohne Gedächtnis beginnt jede Sitzung bei null. Architektur, Randbedingungen und frühere Entscheidungen müssen erneut erklärt werden, dieselben Dateien und Informationen werden wieder und wieder gesendet. Erkenntnisse wie Ursachen von Fehlern, verworfene Ansätze und das „Warum“ hinter Entscheidungen gehen verloren, sobald das Kontextfenster schließt.

## Die Lösung: Capture, Transport, Distill, Recall

1. **Capture:** Jede Interaktion mit der KI (Prompts, Antworten, Diffs, Fehler) wird als Kapsel erfasst.
2. **Transport:** Die Kapseln werden zuverlässig zugestellt und bleiben wiederabspielbar. Das ergibt eine nachvollziehbare Spur dessen, was Agenten gelernt haben.
3. **Distill:** Aus Rohdaten wird Wissen. Kernaussagen werden für die Suche indexiert, Personen, Dateien und Entscheidungen zu einem Graphen verknüpft.
4. **Recall:** Bei der nächsten Anfrage kommt das Relevante als kompakte Zusammenfassung zurück, passend zum Token-Budget.

## Merkmale

- **MCP-nativ:** Anbindung über das Model Context Protocol. Ein Plugin gibt etwa Claude, Cursor oder VS Code ein persistentes Gedächtnis, ohne eigenen Integrationscode. Die Installationsanleitung auf rohrpost.io nennt Claude Code als Voraussetzung für das Plugin.
- **Knowledge Graph:** Personen, Dateien, Entscheidungen und Werkzeuge werden automatisch verknüpft.
- **Hybrid Retrieval:** Mehrere Suchstrategien arbeiten zusammen, etwa per natürlicher Sprache, exakter Fehlermeldung oder verwandtem Konzept.
- **Replaybarer Stream:** Interaktionen werden dauerhaft aufgezeichnet und lassen sich erneut abspielen.
- **Rust:** Laut Projekt läuft Rohrpost auch auf einem kleinen VPS oder einem Raspberry Pi.
- **Graph Explorer:** Der Wissensbestand lässt sich visuell durchsuchen.
- **Skills Registry:** Bewährte Prompts und Arbeitsanweisungen werden als benannte Skills abgelegt und von Agenten abgerufen. Siehe [Prompt- & Skill-Registry](/komponenten/prompt-skill-registry/).
- **Open Knowledge Format:** Export als lesbare Dokumente, um Wissen mitzunehmen oder zu archivieren, ohne Lock-in.
- **OpenAI-kompatibler Proxy:** Bestehende Anwendungen lassen sich ohne Codeänderung anbinden.
- **On-Prem zuerst:** Rohrpost läuft auf eigenem Server, sensible Gespräche verlassen laut Projekt das eigene Netz nicht. Eine nutzungsabhängige Cloud-Gebühr pro Arbeitsplatz entfällt.

## Für wen

- **Einzelentwickler:** Kontext nicht jedes Mal neu erklären müssen.
- **Teams:** Gemeinsamer Wissensgraph statt Wissen in einzelnen Chatverläufen. Das erleichtert auch das Onboarding.
- **Unternehmen:** Selbst betriebener Einsatz mit Audit-Spur für Compliance. Siehe [Compliance & Audit](/komponenten/compliance-audit/).

## Betriebsarten

| Betriebsart | Beschreibung |
|---|---|
| Single VM | Docker Compose auf einem beliebigen Linux-Rechner |
| Kubernetes | Helm-Chart für Produktionscluster |
| Managed | Gehostete Variante unter app.rohrpost.io |

## Einordnung in die Plattform

Rohrpost deckt vor allem [Memory & Wissen](/komponenten/memory/) ab. Die Audit-Spur berührt [Compliance & Audit](/komponenten/compliance-audit/), die Skills Registry die [Prompt- & Skill-Registry](/komponenten/prompt-skill-registry/). Der Betrieb auf eigener Hardware passt zu den Anforderungen an [Souveränität](/souveraenitaet/).

[Zu rohrpost.io ↗](https://rohrpost.io/)
