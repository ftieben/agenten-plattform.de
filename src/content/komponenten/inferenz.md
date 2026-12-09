---
title: "Modell-Inferenz"
kategorie: build
kurz: "Infrastruktur, die Modelle ausführt und über eine einheitliche Schnittstelle bereitstellt."
order: 4
gruppe: "Modelle und Inferenz"
verwandt: [modelle, gateway, hosting-datenresidenz]
standards: ["OpenAI-kompatible API", "OpenTelemetry"]
souveraenitaet: "Eigener Inferenzbetrieb in der EU oder On-Prem hält Prompts und Antworten unter eigener Kontrolle."
seoTitel: "LLM-Inferenz: Sprachmodelle selbst betreiben"
aktualisiert: 2026-12-08
---

## Was ist das

Inferenz bezeichnet das Ausführen eines Modells für konkrete Anfragen. Dazu gehören Serving-Software, GPU- oder CPU-Ressourcen, Warteschlangen, Batching und eine API.

## Wozu braucht man es

Die Inferenz bestimmt Kosten, Antwortzeit und Verfügbarkeit der Agenten. Eine gemeinsame Inferenzschicht vermeidet, dass jedes Team eigene Hardware und Zugänge verwaltet.

## Souveränitäts- und Compliance-Aspekte

Der Standort der Inferenz entscheidet, wo personenbezogene Daten verarbeitet werden. Bei externen Anbietern sind Auftragsverarbeitung und Drittlandübermittlung zu prüfen. Selbst betriebene Inferenz erhöht die Kontrolle, verlangt aber eigenen Betriebsaufwand.

## Standards

- OpenAI-kompatible API
- OpenTelemetry

## Verwandte Komponenten

- [Modelle (proprietär & Open Weights)](/komponenten/modelle/)
- [Gateway](/komponenten/gateway/)
- [Hosting & Datenresidenz](/komponenten/hosting-datenresidenz/)
