---
title: "Observability"
kategorie: optimize
kurz: "Sichtbarkeit in Abläufe, Kosten und Qualität von Agenten durch Traces, Metriken und Logs."
order: 3
gruppe: "Beobachten und Verbessern"
verwandt: [runtime, evaluation, anomalieerkennung, compliance-audit]
standards: ["OpenTelemetry", "OpenInference"]
souveraenitaet: "Telemetrie sollte im eigenen Betrieb bleiben können, da Traces Prompts und Antworten enthalten."
seoTitel: "Observability für KI-Agenten: Traces, Kosten, Logs"
aktualisiert: 2026-12-08
---

## Was ist das

Observability erfasst, was ein Agent Schritt für Schritt getan hat: Modellaufrufe, Werkzeugaufrufe, Dauer, Tokenverbrauch und Fehler. Offene Standards wie OpenTelemetry erlauben, Daten in vorhandene Werkzeuge zu leiten.

## Wozu braucht man es

Agentenverhalten ist nicht deterministisch. Nur mit Traces lassen sich Fehler erklären, Kosten zuordnen und Verbesserungen belegen.

## Souveränitäts- und Compliance-Aspekte

Traces enthalten oft personenbezogene oder vertrauliche Inhalte. Legen Sie fest, was erfasst, wie lange gespeichert und wer zugreifen darf. Ein selbst betriebener Telemetrie-Stack kann Abflüsse vermeiden.

## Standards

- OpenTelemetry
- OpenInference

## Verwandte Komponenten

- [Agent Runtime](/komponenten/runtime/)
- [Evaluation](/komponenten/evaluation/)
- [Anomalieerkennung](/komponenten/anomalieerkennung/)
- [Compliance & Audit](/komponenten/compliance-audit/)
