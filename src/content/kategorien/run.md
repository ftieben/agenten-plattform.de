---
title: Run
kurz: Agenten zuverlässig ausführen, skalieren und mit Gedächtnis versorgen.
order: 2
seoTitel: "KI-Agenten betreiben: Runtime, Sandbox, Memory"
aktualisiert: 2026-12-04
---

Die Ebene **Run** (auch Scale) betreibt Agenten im Alltag. Sie stellt die Laufzeitumgebung bereit, verwaltet Sitzungen, isoliert die Ausführung von Code und Aktionen in einer Sandbox und gibt Agenten ein langfristiges Gedächtnis.

## Wozu dient diese Ebene?

Ein Prototyp läuft auf einem Laptop. Ein produktiver Agent muss dagegen Last aushalten, Zustände über viele Schritte halten, Fehler abfangen und sicher mit Systemen interagieren. Run schafft diese Betriebsgrundlage einmal zentral, damit nicht jedes Agentenprojekt sie neu baut.

## Worauf es ankommt

- **Zustand:** Sessions und Memory sorgen dafür, dass Kontext nicht bei jedem Aufruf neu aufgebaut werden muss.
- **Isolation:** Eine Sandbox begrenzt, was ein Agent ausführen und erreichen darf.
- **Betrieb:** Skalierung, Wiederanlauf und Ressourcenkontrolle gehören zur Laufzeit.

Die Komponenten dieser Ebene sind unten aufgelistet.
