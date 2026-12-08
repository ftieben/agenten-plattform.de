// Prüft Prompt-Vorlagen auf unbekannte Platzhalter (R6.2). Bricht den Build ab (Exit 1).
// Nutzt dieselbe Logik wie der Browser (src/lib/templates.ts, Node führt .ts direkt aus).
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validateTemplate } from '../src/lib/templates.ts';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'src/content/prompt-vorlagen');

/** Gibt je Datei die Fehlermeldungen zurück. */
export function findTemplateErrors(files) {
  const errors = [];
  for (const { name, source } of files) {
    for (const err of validateTemplate(source)) errors.push({ name, message: err.message });
  }
  return errors;
}

function main() {
  if (!existsSync(dir)) return;
  const files = readdirSync(dir, { recursive: true })
    .filter((f) => String(f).endsWith('.md'))
    .map((f) => ({ name: String(f), source: readFileSync(join(dir, String(f)), 'utf8') }));
  const errors = findTemplateErrors(files);
  for (const { name, message } of errors) console.error(`✖ [vorlagen] prompt-vorlagen/${name}: ${message}`);
  if (errors.length) process.exit(1);
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
