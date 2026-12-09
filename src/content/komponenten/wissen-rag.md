---
title: "Wissen & RAG"
kategorie: build
kurz: "Anreicherung von Antworten mit Unternehmenswissen durch Suche in Dokumenten und Datenquellen."
order: 7
gruppe: "Tools, Wissen und andere Agenten"
verwandt: [memory, modelle, tools-konnektoren]
standards: ["MCP", "OpenAPI"]
souveraenitaet: "Unternehmenswissen verlässt die eigene Umgebung nur, wenn Index und Modell extern betrieben werden."
seoTitel: "RAG für KI-Agenten: Unternehmenswissen nutzen"
aktualisiert: 2026-12-08
---

## Was ist das

Retrieval-Augmented Generation (RAG) holt vor der Antwort passende Textstellen aus Dokumenten, Wikis oder Datenbanken und gibt sie dem Modell als Kontext mit. Dazu dienen Indexierung, Vektor- und Volltextsuche.

## Wozu braucht man es

Modelle kennen interne Informationen nicht. RAG liefert aktuelle, belegbare Antworten, ohne das Modell neu zu trainieren, und erlaubt Quellenangaben.

## Souveränitäts- und Compliance-Aspekte

Zugriffsrechte der Quellen müssen im Index erhalten bleiben, sonst sehen Nutzer Inhalte, die sie nicht sehen dürfen. Personenbezogene Daten im Index unterliegen der DSGVO, einschließlich Löschpflichten.

## Standards

- MCP
- OpenAPI

## Verwandte Komponenten

- [Memory & Wissen](/komponenten/memory/)
- [Modelle (proprietär & Open Weights)](/komponenten/modelle/)
- [Tools & Konnektoren (MCP)](/komponenten/tools-konnektoren/)
