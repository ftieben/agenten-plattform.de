---
title: "Valkey"
komponenten: [sessions]
anbieter: "Valkey-Projekt (Linux Foundation)"
lizenz: open-source
herkunft: [on-prem]
url: "https://valkey.io/"
geprueft: 2026-12-04
deploy:
  stackit:
    dienst: "Key-Value Store"
    hinweis: "Provider-Ressource: stackit_valkey_instance. Ob der Dienst „Key-Value Store“ exakt Valkey ist, nicht geprüft."
---
In-Memory-Datenbank für Sitzungszustand und Caches, Fork von Redis.

## Lizenz und Herkunft

BSD-3-Clause (laut GitHub-Repository).

## Offene Punkte der Prüfung

- Zusammenhang zwischen STACKIT Key-Value Store und Valkey aus Provider-Ressourcennamen abgeleitet, nicht bestätigt.
- Redis selbst wurde wegen wechselnder Lizenzmodelle nicht aufgenommen.

Stand: 2026-12-04, ohne Gewähr. Quelle: [https://valkey.io/](https://valkey.io/)
