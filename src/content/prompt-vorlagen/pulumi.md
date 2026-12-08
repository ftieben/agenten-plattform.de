---
typ: iac
iac: pulumi
order: 30
---
## Werkzeug: Pulumi

- Sprache: TypeScript, sofern nicht anders gewünscht.
- Struktur: `Pulumi.yaml`, ein Stack je Umgebung (`Pulumi.<stack>.yaml`), wiederverwendbare Bausteine als `ComponentResource`.
- Konfiguration über `pulumi.Config`, sensible Werte als Secrets (`requireSecret`). Keine Klartextwerte im Code oder in Stack-Dateien.
- Verwende nur Pulumi-Provider und Ressourcen, die es gibt. Wenn für einen Dienst kein nativer Provider existiert (z. B. bei STACKIT), weise darauf hin und nenne Alternativen, ohne Details zu erfinden.
- Prüfschritte: `pulumi preview`, Typprüfung (`tsc --noEmit`), danach Review. Kein `pulumi up` ohne Freigabe.
