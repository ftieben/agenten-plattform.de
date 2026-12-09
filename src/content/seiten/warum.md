---
title: "Wozu eine Agenten-Plattform?"
description: "Was eine Agenten-Plattform ist, welche Probleme sie löst, wann man sie braucht und wo der Einstieg gelingt."
order: 10
nav: true
seoTitel: "Was ist eine Agenten-Plattform? Nutzen und Einstieg"
aktualisiert: 2026-12-04
---

Eine Agenten-Plattform ist die gemeinsame Grundlage, auf der KI-Agenten entwickelt, betrieben, kontrolliert und verbessert werden. Sie bündelt Bausteine wie Laufzeit, Gedächtnis, Zugriffskontrolle und Überwachung, damit nicht jedes Team sie neu baut.

## Welche Probleme sie löst

- **Wildwuchs:** Ohne gemeinsame Basis entstehen in jeder Abteilung eigene Agenten mit eigenen Schlüsseln, Prompts und Werkzeugen. Niemand überblickt, was läuft.
- **Fehlende Kontrolle:** Wer darf welchen Agenten starten, auf welche Daten zugreifen und welche Aktionen auslösen? Das klären [Identität](/komponenten/identitaet/), [Policy](/komponenten/policy/) und [Gateway](/komponenten/gateway/) an einer Stelle.
- **Kosten:** Modellaufrufe summieren sich. Ohne Messung und Limits bleibt unklar, welcher Agent was kostet. [Observability](/komponenten/observability/) und ein Gateway machen das sichtbar.
- **Wiederholter Kontext:** Agenten starten jede Sitzung ohne Wissen über frühere Arbeit, und dieselben Informationen werden immer wieder neu gesendet. Ein [Gedächtnis](/komponenten/memory/) hält Erkenntnisse fest.
- **Compliance:** DSGVO, EU AI Act und NIS2 verlangen Nachvollziehbarkeit, Datenkontrolle und Risikomanagement. Dazu braucht es [Audit-Spuren](/komponenten/compliance-audit/) und klare Betriebsentscheidungen, siehe [Souveränität](/souveraenitaet/).

## Wann man sie braucht

Ein einzelner Agent für einen klar umrissenen Zweck kommt oft ohne Plattform aus. Eine Plattform lohnt sich, wenn mehrere Agenten oder Teams im Spiel sind, wenn Agenten auf interne Systeme zugreifen oder wenn Auditierbarkeit gefordert ist. Dann wird gemeinsame Infrastruktur günstiger als Einzellösungen.

## Szenarien

### Mittelstand

Ein Maschinenbauer setzt Agenten für Angebotserstellung, Dokumentensuche und Service-Anfragen ein. Das IT-Team ist klein. Es braucht wenige, gut gewählte Bausteine: eine [Agent Runtime](/komponenten/runtime/), ein [Gateway](/komponenten/gateway/) für Modellzugriff und Kosten, Wissensanbindung per [RAG](/komponenten/wissen-rag/). Wichtig sind Betrieb auf eigener Hardware oder in einer EU-Cloud und die Möglichkeit, Modelle später zu wechseln.

### Verwaltung

Eine Behörde möchte Bürgeranfragen vorsortieren und Akten zusammenfassen. Daten dürfen die eigene Infrastruktur oder den deutschen bzw. europäischen Rechtsraum nicht verlassen. Im Vordergrund stehen [Open-Weights-Modelle](/komponenten/modelle/) auf eigener [Inferenz](/komponenten/inferenz/), [Identität und Rollen](/komponenten/identitaet/), Nachvollziehbarkeit von Entscheidungen und ein menschlicher Freigabeschritt.

### Regulierte Branchen

Banken, Versicherer, Gesundheitswesen und kritische Infrastruktur müssen Risiken dokumentieren und Vorfälle melden. Hier zählen [Compliance & Audit](/komponenten/compliance-audit/), [Guardrails](/komponenten/guardrails/), eine isolierte [Sandbox](/komponenten/sandbox/) für Werkzeugaufrufe und [Evaluation](/komponenten/evaluation/) vor jeder Änderung. Je nach Einsatzzweck kann ein Agent unter die Hochrisiko-Regeln des EU AI Act fallen. Das ist im Einzelfall zu prüfen.

## Wo fange ich an?

Beginnen Sie klein und erweitern Sie nach Bedarf:

1. **Zweck und Daten klären.** Welche Aufgabe soll der Agent übernehmen, und welche Daten sind beteiligt? Daraus folgen die Anforderungen an [Hosting & Datenresidenz](/komponenten/hosting-datenresidenz/).
2. **Ein Framework und ein Modell wählen.** Starten Sie mit einem [Agent-Framework](/komponenten/agent-framework/) und einem [Modell](/komponenten/modelle/). Offene Standards wie MCP halten den Wechsel später günstig.
3. **Zugriff über ein Gateway führen.** Ein [Gateway](/komponenten/gateway/) bringt Schlüsselverwaltung, Limits und Protokollierung von Beginn an mit.
4. **Gedächtnis und Wissen ergänzen.** Mit [Memory & Wissen](/komponenten/memory/) und [RAG](/komponenten/wissen-rag/) bauen Agenten auf früherer Arbeit auf. [Rohrpost](/rohrpost/) ist dafür eine Referenzlösung.
5. **Messen und absichern.** [Observability](/komponenten/observability/), [Evaluation](/komponenten/evaluation/) und [Policy](/komponenten/policy/) machen den Betrieb steuerbar.

Eine Übersicht aller Bausteine bietet die Architekturzeichnung auf der [Startseite](/).
