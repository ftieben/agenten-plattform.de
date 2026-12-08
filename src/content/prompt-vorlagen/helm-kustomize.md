---
typ: iac
iac: helm-kustomize
order: 20
---
## Werkzeug: Helm und Kustomize

- Struktur: `base/` mit gemeinsamen Manifesten, `overlays/<umgebung>/` für Unterschiede, Helm-Values je Umgebung unter `values/`.
- Bevorzuge offizielle Charts und pinne Chart-Versionen. Eigene Charts nur, wenn kein passendes existiert.
- Dokumentiere Werte in `values.yaml`. Keine Secrets in Values, stattdessen Verweise auf einen Secret-Manager.
- Kustomize-Patches klein und nachvollziehbar halten, Labels einheitlich setzen.
- Prüfschritte: `helm lint`, `helm template` mit `kubeconform`, `kustomize build`, danach `kubectl diff`.
