---
title: "Memory & Wissen"
kategorie: run
kurz: "Langzeitgedächtnis für Agenten: Wissen erfassen, verdichten und bei Bedarf wieder abrufen. Referenz: Rohrpost."
order: 4
badge: referenz
gruppe: "Zustand und Gedächtnis"
verwandt: [sessions, wissen-rag, prompt-skill-registry]
standards: ["MCP", "Open Knowledge Format"]
souveraenitaet: "Gedächtnis kann On-Prem betrieben werden, sodass Wissen die eigene Umgebung nicht verlassen muss."
highlight: rohrpost
extern:
  label: "Rohrpost auf rohrpost.io"
  url: "https://rohrpost.io/"
seoTitel: "Agent Memory: Langzeitgedächtnis für KI-Agenten"
aktualisiert: 2026-12-08
---

## Was ist das

Ohne Gedächtnis beginnt jeder Agent bei null, und der Kontext muss in jeder Sitzung neu bezahlt werden. Memory & Wissen erfasst Erkenntnisse aus der Arbeit, verdichtet sie und stellt sie später wieder bereit. Rohrpost ist eine Lösung dafür, die auf den Schritten Capture, Transport, Distill und Recall beruht und über MCP angebunden wird. Rohrpost bildet Wissen zusätzlich als Knowledge Graph ab und kombiniert mehrere Suchstrategien (Hybrid Retrieval). Details stehen auf der Seite [Rohrpost](/rohrpost/).

## Wozu braucht man es

Wiederholter Kontext kostet Tokens und Zeit, und Erkenntnisse wie Fehlerursachen oder Entscheidungsgründe gehen verloren, sobald das Kontextfenster schließt. Ein gemeinsames Gedächtnis lässt Agenten und Teams auf vorhandenem Wissen aufbauen, statt Antworten immer neu zu erarbeiten. Das hilft Einzelentwicklern, Teams (etwa beim Onboarding) und Unternehmen. Mehr dazu unter [Rohrpost](/rohrpost/).

## Souveränitäts- und Compliance-Aspekte

Gedächtnisinhalte können personenbezogene oder vertrauliche Daten enthalten. Betriebsort, Zugriffsrechte, Aufbewahrung und Löschbarkeit sind daher zu regeln. Rohrpost wird laut Projekt auf eigener Infrastruktur betrieben (Single VM, Kubernetes) und bietet daneben eine gehostete Variante. Für Unternehmen nennt das Projekt eine Audit-Spur. Die konkreten Angaben prüfen Sie bitte auf rohrpost.io und in [Rohrpost](/rohrpost/).

## Standards

- MCP
- Open Knowledge Format

## Verwandte Komponenten

- [Sessions](/komponenten/sessions/)
- [Wissen & RAG](/komponenten/wissen-rag/)
- [Prompt- & Skill-Registry](/komponenten/prompt-skill-registry/)
