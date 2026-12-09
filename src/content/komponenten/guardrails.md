---
title: "Sicherheit & Guardrails"
kategorie: govern
kurz: "Schutzmaßnahmen gegen Prompt Injection, Datenabfluss und unerwünschte Ausgaben."
order: 5
gruppe: "Schutz und Nachweis"
verwandt: [policy, sandbox, anomalieerkennung]
standards: ["OWASP Top 10 für LLM-Anwendungen", "MCP"]
souveraenitaet: "Filter für sensible Daten verringern das Risiko, dass Inhalte an externe Dienste gelangen."
seoTitel: "Guardrails für KI-Agenten: Schutz vor Prompt Injection"
aktualisiert: 2026-12-08
---

## Was ist das

Guardrails prüfen Ein- und Ausgaben und Aktionen von Agenten, etwa auf Prompt Injection, vertrauliche Daten, unzulässige Inhalte oder gefährliche Werkzeugaufrufe, und blockieren oder markieren sie.

## Wozu braucht man es

Agenten verarbeiten fremde Inhalte und können manipuliert werden. Schutzmaßnahmen in mehreren Schichten begrenzen Schäden, die aus solchen Angriffen entstehen.

## Souveränitäts- und Compliance-Aspekte

Sicherheitsmaßnahmen gehören zu den technischen und organisatorischen Maßnahmen der DSGVO und sind für NIS2-pflichtige Organisationen relevant. Kein Filter bietet vollständigen Schutz, daher sind mehrere Schichten und menschliche Freigaben sinnvoll.

## Standards

- OWASP Top 10 für LLM-Anwendungen
- MCP

## Verwandte Komponenten

- [Policy](/komponenten/policy/)
- [Sandbox](/komponenten/sandbox/)
- [Anomalieerkennung](/komponenten/anomalieerkennung/)
