---
typ: iac
iac: terraform
order: 10
---
## Werkzeug: Terraform / OpenTofu

- Der Code muss mit Terraform und OpenTofu laufen. Nutze keine Funktionen, die nur eines von beiden kennt, oder weise darauf hin.
- Struktur: `modules/` für wiederverwendbare Bausteine, `envs/<umgebung>/` für Aufrufe, `versions.tf` mit gepinnten Provider-Versionen.
- Jede Variable hat `type` und `description`. Sensible Werte sind `sensitive = true`.
- Remote State mit Sperre und Verschlüsselung. Beschreibe das Backend, ohne Zugangsdaten.
- Keine Secrets im State-Beispiel oder in `terraform.tfvars`.
- Prüfschritte: `tofu fmt -check`, `tofu validate`, `tofu plan` (alternativ `terraform ...`). Wende nichts ohne Review des Plans an.
