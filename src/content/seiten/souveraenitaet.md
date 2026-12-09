---
title: "Souveränität und Compliance"
description: "Datensouveränität, DSGVO, EU AI Act, NIS2, Datenresidenz, Vendor-Lock-in, Open Weights, On-Prem und EU-Hosting im Überblick."
order: 20
nav: true
seoTitel: "Souveräne KI-Agenten: DSGVO, EU AI Act und NIS2"
aktualisiert: 2026-12-08
---

> **Hinweis:** Diese Seite ist eine allgemeine Information und keine Rechtsberatung. Sie ersetzt nicht die Prüfung Ihres Einzelfalls durch qualifizierte Fachleute. Stand: 2026-12-04. Rechtslage und Fristen ändern sich, bitte prüfen Sie die verlinkten Primärquellen.

Souveränität bedeutet hier: Sie entscheiden selbst, wo Ihre Daten liegen, welche Modelle und Anbieter Sie nutzen und wie Sie wechseln können. Eine Agenten-Plattform macht diese Entscheidungen an klar benennbaren Stellen sichtbar. Jede [Komponente](/) weist ihren eigenen Souveränitätsaspekt aus. Die Querschnittsthemen sind [Hosting & Datenresidenz](/komponenten/hosting-datenresidenz/), [Betriebsmodelle](/komponenten/betriebsmodelle/) und [Offenheit & Portabilität](/komponenten/offenheit-portabilitaet/).

## Datensouveränität und Datenresidenz

Datensouveränität heißt, über Speicherort, Zugriff und Löschung der eigenen Daten selbst zu bestimmen. Datenresidenz beschreibt den Ort der Verarbeitung, etwa Deutschland oder die EU. Bei Agenten fallen Daten an mehreren Stellen an: in Prompts, in Werkzeugaufrufen, im Gedächtnis, in Logs und bei Modellanbietern. Prüfen Sie jede dieser Stellen. Auch ein Zugriff aus einem Drittland kann eine Übermittlung darstellen, selbst wenn die Daten in der EU liegen.

## DSGVO

Die Datenschutz-Grundverordnung gilt, sobald personenbezogene Daten verarbeitet werden. Für Agenten sind besonders relevant: Rechtsgrundlage und Zweckbindung, Datenminimierung, Auftragsverarbeitung mit Modell- und Hosting-Anbietern, Drittlandübermittlung, Betroffenenrechte (Auskunft, Löschung) und die Datenschutz-Folgenabschätzung bei hohem Risiko. Ein Gedächtnis für Agenten muss Löschung ermöglichen. Quelle: [Verordnung (EU) 2016/679 auf EUR-Lex](https://eur-lex.europa.eu/eli/reg/2016/679/oj).

## EU AI Act

Die KI-Verordnung ordnet KI-Systeme nach Risiko ein: verbotene Praktiken, Hochrisiko-Systeme, Systeme mit Transparenzpflichten und KI-Modelle mit allgemeinem Verwendungszweck. Sie ist 2024 in Kraft getreten und wird stufenweise anwendbar. Verbote und Pflichten zur KI-Kompetenz gelten bereits, weitere Pflichten folgen gestaffelt. Gesetzgeberische Änderungen an den Fristen wurden diskutiert, deshalb sollten Sie den aktuellen Stand prüfen. Für Betreiber von Agenten sind Einstufung, Transparenz, menschliche Aufsicht und Protokollierung zentral. Quelle: [Verordnung (EU) 2024/1689 auf EUR-Lex](https://eur-lex.europa.eu/eli/reg/2024/1689/oj).

## NIS2

Die NIS-2-Richtlinie verlangt von wichtigen und besonders wichtigen Einrichtungen Risikomanagement, Meldepflichten bei Sicherheitsvorfällen und Maßnahmen für die Lieferkette. Sie wird in Deutschland durch nationales Recht umgesetzt. Prüfen Sie, ob Ihr Unternehmen betroffen ist. Für Agenten-Plattformen heißt das: abgesicherter Zugriff, Protokollierung, Notfallprozesse und die Bewertung von Modell- und Plattformanbietern als Teil der Lieferkette. Quelle: [Richtlinie (EU) 2022/2555 auf EUR-Lex](https://eur-lex.europa.eu/eli/dir/2022/2555/oj), nationale Umsetzung beim [BSI](https://www.bsi.bund.de/).

## Vendor-Lock-in

Lock-in entsteht durch proprietäre Schnittstellen, nicht exportierbare Daten und Abhängigkeit von einem Modellanbieter. Gegenmittel sind offene Protokolle wie MCP und A2A, eine Abstraktionsschicht für Modelle (etwa ein [Gateway](/komponenten/gateway/)), exportierbare Formate für Wissen und Prompts sowie Verträge mit Ausstiegsregeln.

## Open Weights

Modelle mit offenen Gewichten lassen sich auf eigener Infrastruktur betreiben, prüfen und anpassen. Das schafft Kontrolle über Daten und Kosten. „Open Weights“ ist nicht gleich „Open Source“: Lizenzbedingungen unterscheiden sich und müssen geprüft werden. Siehe [Modelle](/komponenten/modelle/) und [Modell-Inferenz](/komponenten/inferenz/).

## On-Prem

Der Betrieb im eigenen Rechenzentrum oder auf eigener Hardware hält Daten vollständig im eigenen Netz. Der Preis sind Betriebsaufwand, Kapazitätsplanung und Sicherheitsverantwortung. Für sensible Daten, Behörden und Umgebungen ohne Internetzugang ist On-Prem oft der einfachste Weg zur Kontrolle.

## EU-Hosting

Anbieter mit Rechenzentren in der EU und europäischer Rechtsträgerschaft vereinfachen die Einhaltung von Datenresidenz-Vorgaben. Achten Sie auf Vertragsform (Auftragsverarbeitung), Standorte aller Unterauftragnehmer und darauf, ob Support- oder Administrationszugriffe aus Drittländern möglich sind.

Wer auf [STACKIT](https://stackit.com/de) setzt, findet Praxisanleitungen zu CLI, Kubernetes, Object Storage und Datenbanken auf [stackit.guru](https://stackit.guru/). Das ist ein inoffizielles, eigenes Angebot des Autors dieser Seite und kein Angebot von STACKIT.

## Quellen

- [DSGVO, Verordnung (EU) 2016/679](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- [KI-Verordnung, Verordnung (EU) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj)
- [NIS-2-Richtlinie, Richtlinie (EU) 2022/2555](https://eur-lex.europa.eu/eli/dir/2022/2555/oj)
- [Bundesamt für Sicherheit in der Informationstechnik (BSI)](https://www.bsi.bund.de/)

Stand der Quellenprüfung: 2026-12-04.
