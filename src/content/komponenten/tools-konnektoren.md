---
title: "Tools & Konnektoren (MCP)"
kategorie: build
kurz: "Standardisierte Anbindung von Agenten an Systeme, Daten und Aktionen, etwa über das Model Context Protocol."
order: 5
gruppe: "Tools, Wissen und andere Agenten"
verwandt: [agent-framework, gateway, sandbox, registry]
standards: ["MCP", "OpenAPI", "OAuth 2.1"]
souveraenitaet: "Offene Protokolle wie MCP verhindern, dass Anbindungen an einen Anbieter gebunden sind."
seoTitel: "MCP-Tools & Konnektoren: KI-Agenten anbinden"
aktualisiert: 2026-12-08
---

## Was ist das

Tools sind Funktionen, die ein Agent aufrufen kann, etwa Suche, Datenbankabfrage oder Ticket anlegen. Konnektoren binden Fachsysteme an. Das Model Context Protocol (MCP) beschreibt, wie Agenten solche Werkzeuge einheitlich entdecken und nutzen.

## Wozu braucht man es

Agenten werden erst nützlich, wenn sie auf Systeme zugreifen und Aktionen auslösen. Ein Standardprotokoll spart individuelle Integrationen und macht Werkzeuge wiederverwendbar.

## Souveränitäts- und Compliance-Aspekte

Jedes Werkzeug erweitert die Angriffsfläche und den Zugriff auf Daten. Berechtigungen sollten minimal sein, Aufrufe protokolliert und über ein Gateway kontrolliert werden. Prüfen Sie, welche Daten ein Konnektor an Dritte übermittelt.

## Standards

- MCP
- OpenAPI
- OAuth 2.1

## Verwandte Komponenten

- [Agent-Framework & SDK](/komponenten/agent-framework/)
- [Gateway](/komponenten/gateway/)
- [Sandbox](/komponenten/sandbox/)
- [Registry](/komponenten/registry/)
