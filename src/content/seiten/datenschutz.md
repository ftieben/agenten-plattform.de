---
title: "Datenschutzerklärung"
description: "Informationen zur Verarbeitung personenbezogener Daten auf agenten-plattform.de, einschließlich Google Analytics 4 mit Einwilligung und lokaler Speicherung im Architektur-Konfigurator."
order: 91
nav: false
---

> **[PLATZHALTER: Diese Datenschutzerklärung ist eine Vorlage und vor der Veröffentlichung rechtlich zu prüfen. Angaben in eckigen Klammern sind zu ergänzen. Die Seite darf erst veröffentlicht werden, wenn kein Platzhalter mehr enthalten ist.]**

Stand: 04.12.2026

## 1. Verantwortlicher

**[PLATZHALTER: Name bzw. Firma]**, [PLATZHALTER: Anschrift], E-Mail: [PLATZHALTER: E-Mail-Adresse]. Die vollständigen Angaben stehen im [Impressum](/impressum).

## 2. Hosting und Server-Logfiles

Diese Website wird als statische Seite über Cloudflare Pages ausgeliefert. Beim Aufruf verarbeitet der Hosting-Anbieter technisch notwendige Daten wie IP-Adresse, Zeitpunkt, angeforderte Seite und Browserkennung, um die Seite auszuliefern und sicher zu betreiben. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse am sicheren Betrieb). Mit dem Anbieter wird eine Auftragsverarbeitung nach Art. 28 DSGVO benötigt. Da der Anbieter ein Unternehmen mit Sitz in den USA ist, kann dabei eine Übermittlung in Drittländer stattfinden. [PLATZHALTER: Auftragsverarbeitungsvertrag, Anbieterangaben (Name, Anschrift) sowie Garantien für die Drittlandübermittlung (z. B. EU-US Data Privacy Framework oder Standardvertragsklauseln) prüfen und eintragen. Speicherdauer der Server-Logs prüfen und eintragen.]

## 3. Google Analytics 4

Wir nutzen Google Analytics 4, einen Webanalysedienst der Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland (Muttergesellschaft: Google LLC, USA). Er hilft uns zu verstehen, wie die Seite genutzt wird.

**Einwilligung:** Google Analytics wird nur geladen, wenn Sie im Einwilligungs-Banner ausdrücklich zustimmen. Bis dahin werden keine Analyse-Skripte von Google geladen und keine Analyse-Cookies gesetzt. Wir verwenden den Google Consent Mode v2, bei dem alle Einwilligungskategorien standardmäßig auf „abgelehnt“ stehen. Rechtsgrundlage ist Ihre Einwilligung nach Art. 6 Abs. 1 lit. a DSGVO in Verbindung mit § 25 Abs. 1 TDDDG.

**Verarbeitete Daten:** Je nach Einwilligung werden etwa Seitenaufrufe, Verweildauer, Herkunft des Besuchs, Geräte- und Browserinformationen sowie eine pseudonyme Kennung erhoben. **Speicherdauer:** [PLATZHALTER: Aufbewahrungsdauer der Daten in der Google-Analytics-Property prüfen und eintragen.] [PLATZHALTER: Weitere Einstellungen prüfen und eintragen, z. B. IP-Anonymisierung, Datenweitergabe an Google.]

**Drittlandübermittlung:** Daten können an Google LLC in die USA übermittelt werden. [PLATZHALTER: Grundlage der Übermittlung prüfen und eintragen, z. B. Angemessenheitsbeschluss (EU-US Data Privacy Framework) bzw. Standardvertragsklauseln.]

**Widerruf:** Sie können Ihre Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen. Nutzen Sie dazu den Link „Cookie-Einstellungen“ im Footer jeder Seite und wählen Sie dort die Ablehnung. Beim Widerruf wird die Messung sofort deaktiviert und es werden die Google-Analytics-Cookies (`_ga`, `_ga_<ID>`) im Browser gelöscht, soweit technisch möglich. Ein bereits geladenes Skript kann bis zum nächsten Seitenaufruf noch im Speicher Ihres Browsers vorhanden sein, sendet danach aber keine Daten mehr. Die Rechtmäßigkeit der bis zum Widerruf erfolgten Verarbeitung bleibt unberührt. Ihre Entscheidung wird im lokalen Speicher Ihres Browsers (localStorage) abgelegt.

Weitere Informationen: [Datenschutzhinweise von Google](https://policies.google.com/privacy).

## 4. Architektur-Konfigurator

Der Konfigurator auf der Startseite und auf den Komponentenseiten arbeitet vollständig in Ihrem Browser. Es werden keine Cookies gesetzt, und die Auswahl wird nicht an unseren Server übertragen.

**Lokale Speicherung:** Ihre Auswahl (die gewählten Produkte, die Zielplattform und das Werkzeug für Infrastructure as Code) speichern wir im lokalen Speicher Ihres Browsers (localStorage, Schlüssel `agenten-plattform:konfigurator`). So bleibt sie beim nächsten Besuch erhalten. Die Speicherung dient allein dem von Ihnen gewünschten Betrieb des Konfigurators und ist dafür erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG). Die Daten verlassen Ihr Gerät nicht. Die Auswahl löschen Sie mit der Schaltfläche „Zurücksetzen“ im Konfigurator. Alternativ löschen Sie die Website-Daten in Ihrem Browser.

**URL-Hash und geteilte Links:** Die aktuelle Auswahl steht zusätzlich im Teil der Adresse nach dem Zeichen `#` (URL-Hash). Mit „Link kopieren“ erzeugen Sie eine Adresse, die diese Auswahl enthält. Der Hash wird von Browsern nicht an Server gesendet. Er erscheint daher weder in unseren Server-Logfiles noch beim Hosting-Anbieter. Wenn Sie den Link weitergeben, sehen die Empfänger Ihre Auswahl. Öffnen Empfänger den Link, übernimmt deren Browser die Auswahl und speichert sie lokal.

**Prompt-Generator und Exporte:** Der Text, den Sie im Prompt-Generator eingeben (z. B. Freitext), wird nicht gespeichert. Prompts sowie die Exporte als Bild (SVG, PNG) und Markdown erzeugt Ihr Browser lokal. Dabei wird nichts an uns oder Dritte gesendet. Ein erzeugter Prompt enthält einen Link zur Konfiguration mit Ihrer Auswahl im Hash. Beachten Sie das, wenn Sie den Prompt weitergeben, etwa an einen KI-Dienst. Für dessen Datenverarbeitung gelten die Hinweise des jeweiligen Anbieters.

**Nutzungsmessung im Konfigurator:** Nur wenn Sie in Google Analytics eingewilligt haben (siehe oben), erfassen wir, dass ein Export (Format SVG oder PNG) oder ein Prompt (Zielplattform, IaC-Werkzeug, Kopieren oder Download) erzeugt wurde. Dazu kommt die Anzahl der gewählten Produkte, höchstens einmal je Seitenaufruf. Produktnamen, Ihre Freitexteingaben, der Prompt-Inhalt und der URL-Hash werden nicht übermittelt. Ohne Einwilligung erfolgt keine Übermittlung.

## 5. Externe Links

Diese Seite verlinkt auf externe Angebote, etwa GitHub, LinkedIn, Medium und rohrpost.io. Beim Anklicken gelten die Datenschutzbestimmungen der jeweiligen Anbieter. Es werden keine Inhalte dieser Anbieter automatisch eingebunden. Wir haben keinen Einfluss darauf, welche Daten diese Anbieter nach dem Anklicken verarbeiten. Die jeweiligen Datenschutzhinweise sind dort einzusehen.

## 6. Ihre Rechte

Sie haben nach der DSGVO das Recht auf Auskunft (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch (Art. 21). Eine erteilte Einwilligung können Sie jederzeit widerrufen (siehe Abschnitt 3). Zudem haben Sie das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren (Art. 77 DSGVO). [PLATZHALTER: zuständige Aufsichtsbehörde mit Anschrift eintragen]

## 7. Änderungen

Wir passen diese Erklärung an, wenn sich Rechtslage oder Angebot ändern. Es gilt die jeweils aktuelle Fassung auf dieser Seite.
