---
title: "Agent Runtime"
kategorie: run
kurz: "Laufzeitumgebung, die Agenten zuverlässig ausführt, skaliert und überwacht."
order: 1
gruppe: "Ausführung"
verwandt: [sessions, sandbox, observability, agent-framework]
standards: ["OpenTelemetry", "OCI-Container", "Kubernetes"]
souveraenitaet: "Die Runtime bestimmt, wo Agenten und ihre Daten laufen, und lässt sich in der EU oder On-Prem betreiben."
seoTitel: "Agent Runtime: Laufzeitumgebung für KI-Agenten"
aktualisiert: 2026-12-08
---

## Was ist das

Die Agent Runtime führt Agenten aus. Sie übernimmt Start, Skalierung, Wiederholung bei Fehlern, Zeitlimits und die Verwaltung langlaufender Aufgaben.

## Wozu braucht man es

Ein Prototyp auf dem Laptop ist kein Betrieb. Eine Runtime sorgt für Verfügbarkeit, Ressourcenbegrenzung und einheitliche Telemetrie, damit viele Agenten sicher nebeneinander laufen.

## Souveränitäts- und Compliance-Aspekte

Wählen Sie Betriebsort und Betriebsmodell passend zur Datenklassifizierung. Container- und Kubernetes-basierte Runtimes sind weitgehend portabel. Mandantentrennung und Ressourcenlimits gehören zu den Sicherheitsanforderungen.

## Standards

- OpenTelemetry
- OCI-Container
- Kubernetes

## Verwandte Komponenten

- [Sessions](/komponenten/sessions/)
- [Sandbox](/komponenten/sandbox/)
- [Observability](/komponenten/observability/)
- [Agent-Framework & SDK](/komponenten/agent-framework/)
