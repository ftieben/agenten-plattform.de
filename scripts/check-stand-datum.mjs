// Warnt, wenn das Stand-Datum (`geprueft`) eines Produkts älter als 12 Monate ist (R5.7).
// Bricht den Build nie ab: Exit-Code ist immer 0.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'src/content/produkte');

export function monthsAgo(now, months) {
  const d = new Date(now);
  d.setUTCMonth(d.getUTCMonth() - months);
  return d;
}

/** Liest `geprueft` aus dem Frontmatter. Gibt ein Date, null (fehlt) oder NaN-Date (ungültig) zurück. */
export function readGeprueft(source) {
  const fm = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fm) return null;
  const line = fm[1].match(/^geprueft:\s*(.+?)\s*$/m);
  if (!line) return null;
  return new Date(line[1].replace(/^['"]|['"]$/g, ''));
}

export function findStale(files, now = new Date(), months = 12) {
  const limit = monthsAgo(now, months);
  const stale = [];
  for (const { name, source } of files) {
    const date = readGeprueft(source);
    if (date === null || Number.isNaN(date.getTime())) {
      stale.push({ name, reason: 'Stand-Datum `geprueft` fehlt oder ist ungültig' });
    } else if (date < limit) {
      stale.push({ name, reason: `Stand ${date.toISOString().slice(0, 10)} ist älter als ${months} Monate` });
    }
  }
  return stale;
}

function main() {
  if (!existsSync(dir)) return;
  const files = readdirSync(dir, { recursive: true })
    .filter((f) => String(f).endsWith('.md'))
    .map((f) => ({ name: String(f), source: readFileSync(join(dir, String(f)), 'utf8') }));
  for (const { name, reason } of findStale(files)) {
    console.warn(`⚠ [stand-datum] produkte/${name}: ${reason}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
