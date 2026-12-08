---
title: "Rohrpost"
komponenten: [memory, prompt-skill-registry]
anbieter: "rohrpost.io"
lizenz: managed
herkunft: [on-prem]
url: "https://rohrpost.io/"
geprueft: 2026-12-04
standards: ["MCP", "Open Knowledge Format"]
souveraenitaet: "Laut Projekt läuft Rohrpost auf eigener Infrastruktur, sodass Wissen die eigene Umgebung nicht verlassen muss."
eigeninteresse: true
highlight: rohrpost
deploy:
  kubernetes:
    hinweis: "Laut rohrpost.io: Docker Compose für eine einzelne VM, Helm-Chart für Kubernetes. Eine Helm-Chart-URL wurde nicht ermittelt."
---
Langzeitgedächtnis für KI-Assistenten und Agenten. Laut rohrpost.io wird Wissen in vier Schritten verarbeitet: Capture, Transport, Distill und Recall. Anbindung über MCP, dazu Knowledge Graph, Hybrid Retrieval, Skills Registry und Export im Open Knowledge Format. Betrieb laut Projekt als Single VM (Docker Compose), per Helm-Chart auf Kubernetes oder als Managed-Variante unter app.rohrpost.io.

## Lizenz und Herkunft

Nicht geprüft. Auf rohrpost.io wurde keine Lizenzangabe gefunden, der Quelltext ist laut Dokumentation auf Codeberg abrufbar. Im Schema deshalb vorläufig als „managed“ geführt (gehostete Variante vorhanden).

## Hinweis zum Eigeninteresse

Rohrpost ist ein Angebot des Autors dieser Seite. Die Angaben entsprechen der Darstellung auf rohrpost.io und sind keine unabhängige Bewertung. Die übrigen Memory-Produkte sind gleichwertig aufgeführt.

## Offene Punkte der Prüfung

- Lizenz unklar. Vor Veröffentlichung klären und `lizenz` anpassen.
- Herkunft des Managed-Angebots (app.rohrpost.io) nicht angegeben, daher nur „on-prem“ geführt.
- Das Plugin setzt laut rohrpost.io Claude Code voraus, MCP-Anbindung ist laut Projekt auch für Cursor und VS Code möglich.

Stand: 2026-12-04, ohne Gewähr. Quelle: [https://rohrpost.io/](https://rohrpost.io/)
