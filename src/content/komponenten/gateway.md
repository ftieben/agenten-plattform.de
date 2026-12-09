---
title: "Gateway"
kategorie: govern
kurz: "Zentraler Zugangspunkt für Modelle, Tools und Agenten mit Zugriffskontrolle, Limits und Protokollierung."
order: 1
gruppe: "Zugriff und Steuerung"
verwandt: [identitaet, policy, inferenz, tools-konnektoren]
standards: ["OAuth 2.1", "OpenTelemetry", "MCP"]
souveraenitaet: "Ein Gateway erzwingt zentral, welche Ziele und Anbieter Agenten erreichen dürfen."
seoTitel: "AI-Gateway: Zugriff auf LLMs und Tools steuern"
aktualisiert: 2026-12-08
---

## Was ist das

Das Gateway steht zwischen Agenten und den Diensten, die sie nutzen. Es authentifiziert Aufrufe, wendet Richtlinien an, begrenzt Raten und Budgets, leitet Anfragen weiter und zeichnet sie auf.

## Wozu braucht man es

Ohne zentrale Stelle spricht jeder Agent direkt mit Modellen und Systemen, was Kosten und Risiken unübersichtlich macht. Das Gateway schafft einen kontrollierbaren Engpass.

## Souveränitäts- und Compliance-Aspekte

Das Gateway kann Datenabflüsse an externe Anbieter verhindern und Protokolle für Nachweise liefern. Protokolle enthalten selbst oft sensible Inhalte und brauchen Zugriffsschutz und Löschfristen.

## Standards

- OAuth 2.1
- OpenTelemetry
- MCP

## Verwandte Komponenten

- [Identität](/komponenten/identitaet/)
- [Policy](/komponenten/policy/)
- [Modell-Inferenz](/komponenten/inferenz/)
- [Tools & Konnektoren (MCP)](/komponenten/tools-konnektoren/)
