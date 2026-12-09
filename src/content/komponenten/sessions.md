---
title: "Sessions"
kategorie: run
kurz: "Verwaltung von Gesprächs- und Arbeitssitzungen mit Zustand und Kontext."
order: 2
gruppe: "Zustand und Gedächtnis"
verwandt: [runtime, memory, identitaet]
standards: ["OpenTelemetry", "OAuth 2.1"]
souveraenitaet: "Sitzungsdaten enthalten oft personenbezogene Inhalte, ihr Speicherort sollte bewusst gewählt werden."
seoTitel: "Sessions für KI-Agenten: Zustand und Kontext verwalten"
aktualisiert: 2026-12-08
---

## Was ist das

Eine Session fasst zusammen, was in einer Interaktion geschieht: Nachrichten, Zwischenergebnisse, Werkzeugaufrufe und Zustand. Sie kann pausiert, fortgesetzt und beendet werden.

## Wozu braucht man es

Agenten arbeiten über mehrere Schritte und oft über Stunden. Sessions halten den Zusammenhang, trennen Nutzer voneinander und machen Abläufe nachvollziehbar.

## Souveränitäts- und Compliance-Aspekte

Legen Sie Aufbewahrungsfristen und Löschkonzepte fest, denn Sitzungen können personenbezogene Daten enthalten. Eine saubere Zuordnung von Sitzung zu Nutzer ist Grundlage für Zugriffskontrolle und Auskunftsrechte.

## Standards

- OpenTelemetry
- OAuth 2.1

## Verwandte Komponenten

- [Agent Runtime](/komponenten/runtime/)
- [Memory & Wissen](/komponenten/memory/)
- [Identität](/komponenten/identitaet/)
