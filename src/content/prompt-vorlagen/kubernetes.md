---
typ: plattform
ziel: kubernetes
order: 10
---
## Zielplattform: Kubernetes

Ein bestehender Cluster wird vorausgesetzt. Die Kubernetes-Version ist eine Variable. Erzeuge keinen Cluster.

- Paketierung mit Helm und Kustomize. Nutze vorhandene offizielle Helm-Charts der gewählten Produkte, wenn es sie gibt. Nenne Chart-Repository und Version nur, wenn du sie sicher kennst, sonst als Variable.
- Ein Namespace je Ebene der Plattform, mit Labels für Zuordnung und Kostenstelle.
- NetworkPolicies mit Default-Deny und expliziten Freigaben zwischen den Ebenen.
- Ingress oder Gateway API für den Zugang von außen, TLS über cert-manager.
- Secrets über External Secrets (oder gleichwertig) aus einem externen Secret-Manager. Keine Secret-Werte in Manifesten.
- ServiceAccounts je Workload mit minimalen RBAC-Rechten, Resource Requests und Limits, Pod Security Standards (restricted).
- Observability: OpenTelemetry Collector als Deployment oder DaemonSet, Probes für Liveness und Readiness.
- Backup: Volume-Snapshots oder datenbankeigene Sicherung für zustandsbehaftete Komponenten.
- Prüfe die Manifeste mit `helm lint`, `kubeconform` und `kubectl diff` bzw. `--dry-run=server`.
