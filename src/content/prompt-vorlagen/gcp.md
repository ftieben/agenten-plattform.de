---
typ: plattform
ziel: gcp
order: 20
---
## Zielplattform: Google Cloud (GCP)

Standardregion, falls nicht anders angegeben: `europe-west3`. Die Region ist eine Variable.

- Provider `google` und bei Bedarf `google-beta`. Nutze beta nur, wenn ein Feature es nachweislich verlangt.
- Laufzeit: GKE oder Cloud Run, je nach Komponenten. Begründe die Wahl.
- Netzwerk: eigene VPC, Subnetze, Private Google Access, Firewall-Regeln nach Least Privilege.
- Identität: eigene Service Accounts je Workload, Workload Identity statt Schlüsseldateien.
- Secrets: Secret Manager, Zugriff über IAM-Bindings je Secret.
- Daten: Cloud SQL oder AlloyDB für PostgreSQL, Cloud Storage für Objekte, mit Backup-Konfiguration.
- Artefakte: Artifact Registry.
- Observability: Cloud Logging und Cloud Trace, Anbindung über OpenTelemetry.
- Weise auf Datenresidenz und mögliche Zugriffe des Hyperscalers hin, wenn Souveränität gefordert ist.
