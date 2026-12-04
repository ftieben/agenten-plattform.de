# Deployment auf Cloudflare Pages

Die Seite ist statisch (`dist/`). Stand der Angaben: Cloudflare-Doku zu Pages (Build image, Custom domains, Redirects), geprüft für dieses Projekt.

## 1. Pages-Projekt anlegen (Git-Integration)

1. Cloudflare Dashboard, **Workers & Pages**, **Create**, **Pages**, **Connect to Git**.
2. Repository wählen, Production-Branch festlegen (z. B. `main`).
3. Build-Einstellungen:

| Einstellung | Wert |
| --- | --- |
| Framework preset | Astro (oder keins) |
| Build command | `pnpm build` |
| Build output directory | `dist` |
| Root directory | leer (Projektroot) |

4. Umgebungsvariablen (**Settings, Variables and Secrets**, Build-Variablen):

| Variable | Wert | Umgebung |
| --- | --- | --- |
| `NODE_VERSION` | `22.23.4` oder neuer | Production und Preview |
| `PUBLIC_GA_ID` | GA4-Mess-ID (`G-XXXXXXXXXX`) | **nur Production** |

Hinweise:

- Astro 7 verlangt Node `>=22.23.4` (siehe `engines` in `package.json`). Das ist zugleich der Default des Build-Systems v3. Mit v3 wertet Cloudflare `engines` nicht aus, deshalb `NODE_VERSION` ausdrücklich setzen (Alternative: Datei `.node-version`).
- pnpm ist im Build-Image vorinstalliert. Eine andere Version lässt sich mit `PNPM_VERSION` setzen.
- `PUBLIC_GA_ID` wird zur Build-Zeit eingebettet. Wird sie geändert, ist ein neuer Build nötig.

## 2. Preview-Deployments ohne Analytics

Pages führt für Production und Preview getrennte Variablen. `PUBLIC_GA_ID` wird nur in Production gesetzt. Previews (Branches, Pull Requests) bauen dadurch ohne Consent-Banner und ohne GA4-Skript, und Testaufrufe verfälschen die Statistik nicht. Previews liegen unter `*.pages.dev`. Wer sie nicht öffentlich haben will, schützt sie mit Cloudflare Access (Projekt, Settings, General, Preview deployments access).

## 3. Alternative: GitHub Actions mit Wrangler

Nutzen, wenn der Build in GitHub laufen soll (z. B. nach den Prüfungen aus Task 9). Das Pages-Projekt wird dann ohne Git-Integration angelegt (**Direct Upload**) oder per `wrangler pages project create agenten-plattform`.

Secrets im GitHub-Repository: `CLOUDFLARE_API_TOKEN` (Berechtigung *Cloudflare Pages: Edit*), `CLOUDFLARE_ACCOUNT_ID`. Variable bzw. Secret `PUBLIC_GA_ID` nur für den Production-Job.

```yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  push:
    branches: [main]
  pull_request:
jobs:
  deploy:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      deployments: write
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22.23.4
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm check
      - run: pnpm build
        env:
          # nur auf main; Pull Requests bauen ohne GA
          PUBLIC_GA_ID: ${{ github.ref == 'refs/heads/main' && vars.PUBLIC_GA_ID || '' }}
      - uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: pages deploy dist --project-name=agenten-plattform --branch=${{ github.head_ref || github.ref_name }}
```

Lokal geht dasselbe mit `pnpm dlx wrangler pages deploy dist --project-name=agenten-plattform`. Bei dieser Variante entfallen die Build-Einstellungen aus Abschnitt 1. Die Git-Integration und diese Action nicht parallel für dasselbe Projekt verwenden.

## 4. Custom Domain agenten-plattform.de

1. Domain als Zone zu Cloudflare hinzufügen und beim Registrar die Cloudflare-Nameserver eintragen. Für eine Apex-Domain ist das Pflicht.
2. Pages-Projekt, **Custom domains**, **Set up a custom domain**: `agenten-plattform.de` eintragen. Cloudflare legt den CNAME (am Apex per CNAME-Flattening) automatisch an.
3. Ebenso `www.agenten-plattform.de` als Custom Domain hinzufügen, damit der Name aufgelöst wird und über Cloudflare läuft (Proxy aktiv, orange Wolke).
4. Den CNAME nicht von Hand anlegen, bevor die Domain im Pages-Projekt hinzugefügt wurde. Sonst antwortet die Domain mit Fehler 522.

## 5. www auf Apex umleiten (301)

Pages unterstützt in `_redirects` keine Redirects auf Domain-Ebene. `public/_redirects` enthält daher nur einen Kommentar. Die Umleitung wird in der Zone eingerichtet:

1. Zone `agenten-plattform.de`, **Rules**, **Redirect Rules**, **Create rule** (Vorlage *Redirect from WWW to root*, oder manuell).
2. Bedingung: Hostname ist gleich `www.agenten-plattform.de`.
3. Aktion: dynamischer Ausdruck `concat("https://agenten-plattform.de", http.request.uri.path)`, Statuscode **301**, **Preserve query string** aktivieren.
4. Prüfen: `curl -sI https://www.agenten-plattform.de/warum` liefert `301` mit `location: https://agenten-plattform.de/warum`.

Optional: Die `*.pages.dev`-Adresse der Production per Bulk Redirect auf die Custom Domain umleiten, damit es keine zweite indexierbare Kopie gibt (die Seite setzt Canonical-Links auf `https://agenten-plattform.de`).

## 6. `_headers` und `_redirects`

- `public/_headers` setzt Sicherheits-Header inklusive CSP, den Content-Type für `*.md`, `llms.txt`, `llms-full.txt` und Cache-Header für `/_astro/*`. Pages übernimmt die Datei aus `dist/` automatisch, sie gilt nur für statische Antworten.
- Die CSP erlaubt `www.googletagmanager.com` und `*.google-analytics.com`. Wer weitere Drittanbieter einbindet, muss sie dort ergänzen, sonst blockiert der Browser sie.
- Nach dem ersten Deploy prüfen: `curl -sI https://agenten-plattform.de/ | grep -i content-security` und `curl -sI https://agenten-plattform.de/warum.md | grep -i content-type`.

## 7. Checkliste vor Go-live

- [ ] `src/config/site.ts`: Profil-URLs für GitHub, LinkedIn, Medium ersetzen (Platzhalter `PLATZHALTER`).
- [ ] `src/content/seiten/impressum.md`: alle `[PLATZHALTER: …]` ersetzen, rechtlich prüfen.
- [ ] `src/content/seiten/datenschutz.md`: alle Platzhalter ersetzen (Verantwortlicher, AVV und Drittlandgrundlage Cloudflare, GA-Speicherdauer, Aufsichtsbehörde), rechtlich prüfen.
- [ ] `src/content/seiten/ueber-mich.md`: Platzhalter durch eigene Angaben ersetzen.
- [ ] Suche ohne Treffer: `grep -rn "PLATZHALTER" src`
- [ ] `PUBLIC_GA_ID` nur in Production gesetzt; Consent-Banner erscheint dort, Analytics lädt erst nach Zustimmung.
- [ ] `NODE_VERSION` gesetzt, Build in Cloudflare grün.
- [ ] Custom Domain aktiv, HTTPS gültig, www leitet per 301 auf Apex.
- [ ] `https://agenten-plattform.de/sitemap-index.xml`, `/robots.txt`, `/llms.txt` und eine `.md`-Seite abrufbar.
- [ ] Sitemap in der Google Search Console eintragen.
