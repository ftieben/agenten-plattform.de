---
typ: plattform
ziel: stackit
order: 40
---
## Zielplattform: STACKIT

Standardregion: `eu01`. Die Region ist eine Variable. Verwende Terraform oder OpenTofu mit dem Provider `stackitcloud/stackit` (Terraform Registry).

Mögliche Dienste, je nach gewählten Komponenten:

- SKE (STACKIT Kubernetes Engine) als Laufzeit.
- Netzwerk (Netze, Sicherheitsgruppen).
- Object Storage für Artefakte, Modelle und Backups.
- PostgreSQL Flex für die Datenhaltung.
- Secrets Manager für Zugangsdaten der Workloads.
- Load Balancer für den Zugang von außen.

Wichtig zur Verlässlichkeit:

- Prüfe jeden Ressourcentyp und jedes Attribut gegen die aktuelle Dokumentation des Providers in der Terraform Registry und gegen die STACKIT-Dokumentation. Behaupte keine Attribute, die du nicht belegen kannst.
- Wenn ein Dienst im Provider nicht oder nicht sicher dokumentiert ist, schreibe das offen auf und schlage eine Alternative vor (z. B. ein Helm-Chart auf SKE). Erfinde keine Ressourcen.
- Gib die Provider-Version als Variable an und weise darauf hin, dass sie vor dem Einsatz zu prüfen ist.
- Stelle die Authentifizierung über Umgebungsvariablen oder die Service-Account-Mechanismen des Providers dar, ohne echte Werte.

{{stackit_guru_zeile}}
