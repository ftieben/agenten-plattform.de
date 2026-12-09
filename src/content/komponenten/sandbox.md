---
title: "Sandbox"
kategorie: run
kurz: "Isolierte Ausführungsumgebung für Code, Browser und Aktionen von Agenten."
order: 3
gruppe: "Ausführung"
verwandt: [runtime, guardrails, tools-konnektoren]
standards: ["OCI-Container", "seccomp", "MCP"]
souveraenitaet: "Isolation begrenzt, welche Daten und Netze ein Agent erreichen kann, unabhängig vom Hosting."
seoTitel: "Sandbox für KI-Agenten: Code isoliert ausführen"
aktualisiert: 2026-12-08
---

## Was ist das

Eine Sandbox führt von Agenten erzeugten Code oder riskante Aktionen in einer abgeschotteten Umgebung aus, etwa in einem Container oder einer leichtgewichtigen virtuellen Maschine, mit begrenzten Rechten, Netzzugriffen und Ressourcen.

## Wozu braucht man es

Agenten, die Code schreiben oder im Web handeln, können Fehler machen oder manipuliert werden. Die Sandbox begrenzt den Schaden und schützt interne Systeme.

## Souveränitäts- und Compliance-Aspekte

Sandboxen sind eine technische Schutzmaßnahme im Sinne von Sicherheit der Verarbeitung. Dokumentieren Sie erlaubte Netzziele und Dateizugriffe, und prüfen Sie, welche Daten in die Sandbox gelangen.

## Standards

- OCI-Container
- seccomp
- MCP

## Verwandte Komponenten

- [Agent Runtime](/komponenten/runtime/)
- [Sicherheit & Guardrails](/komponenten/guardrails/)
- [Tools & Konnektoren (MCP)](/komponenten/tools-konnektoren/)
