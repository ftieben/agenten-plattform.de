---
typ: plattform
ziel: aws
order: 30
---
## Zielplattform: Amazon Web Services (AWS)

Standardregion, falls nicht anders angegeben: `eu-central-1`. Die Region ist eine Variable.

- Provider `aws`.
- Laufzeit: EKS oder ECS Fargate, je nach Komponenten. Begründe die Wahl.
- Netzwerk: VPC mit privaten und öffentlichen Subnetzen, Security Groups nach Least Privilege, VPC-Endpunkte für AWS-Dienste.
- Identität: IAM Roles for Service Accounts (EKS) bzw. Task Roles (ECS). Keine langlebigen Access Keys.
- Secrets: AWS Secrets Manager, Verschlüsselung mit KMS.
- Daten: RDS für PostgreSQL, S3 für Objekte, mit Backup-Konfiguration.
- Artefakte: ECR.
- Observability: CloudWatch und X-Ray, Anbindung über OpenTelemetry (ADOT oder Collector).
- Weise auf Datenresidenz und mögliche Zugriffe des Hyperscalers hin, wenn Souveränität gefordert ist.
