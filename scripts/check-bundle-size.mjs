// Prüft das JS-Budget des Konfigurators (R8.4) gegen dist/.
//   initial  = JS, das dist/index.html direkt lädt (script src, modulepreload)
//              plus dessen statische Imports
//   lazy     = Chunks, die von initial aus per dynamischem import() erreichbar sind
// Budgets (gzip): Konfigurator gesamt (initial-Konfigurator-Anteil + lazy) <= 40 kB,
// gesamtes initiales JS der Startseite <= 10 kB.
import { readFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, dirname, resolve } from 'node:path';

const dist = resolve(process.argv[2] ?? 'dist');
const KB = 1000;
const BUDGET_CONFIGURATOR = 40 * KB;
const BUDGET_INITIAL = 10 * KB;

const htmlPath = join(dist, 'index.html');
if (!existsSync(htmlPath)) {
  console.error(`${htmlPath} fehlt. Zuerst bauen.`);
  process.exit(1);
}
const html = readFileSync(htmlPath, 'utf8');

const toFile = (url) => join(dist, url.split(/[?#]/)[0].replace(/^\//, ''));
const gz = (file) => gzipSync(readFileSync(file), { level: 9 }).length;

const entries = new Set();
for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]+\.m?js)"/g)) entries.add(toFile(m[1]));
for (const m of html.matchAll(/<link\b[^>]*rel="modulepreload"[^>]*>/g)) {
  const h = m[0].match(/href="([^"]+)"/);
  if (h) entries.add(toFile(h[1]));
}

function imports(file) {
  const src = readFileSync(file, 'utf8');
  const stat = new Set();
  const dyn = new Set();
  const res = (s) => resolve(dirname(file), s);
  for (const m of src.matchAll(/(?:\bfrom|\bimport)\s*["'](\.{1,2}\/[^"']+\.m?js)["']/g)) stat.add(res(m[1]));
  for (const m of src.matchAll(/\bimport\(\s*["'](\.{1,2}\/[^"']+\.m?js)["']\s*\)/g)) dyn.add(res(m[1]));
  for (const d of dyn) stat.delete(d);
  return { stat, dyn };
}

// Initial: Einstiegspunkte + statische Imports (transitiv)
const initial = new Set();
const queue = [...entries];
while (queue.length) {
  const f = queue.pop();
  if (initial.has(f) || !existsSync(f)) continue;
  initial.add(f);
  queue.push(...imports(f).stat);
}

// Lazy: per import() erreichbar (inkl. deren statischer Imports), nicht initial
const lazy = new Set();
const lq = [...initial].flatMap((f) => [...imports(f).dyn]);
while (lq.length) {
  const f = lq.pop();
  if (lazy.has(f) || initial.has(f) || !existsSync(f)) continue;
  lazy.add(f);
  const { stat, dyn } = imports(f);
  lq.push(...stat, ...dyn);
}

const rel = (f) => f.slice(dist.length + 1);
const rows = [
  ...[...initial].map((f) => ({ kind: 'initial', file: rel(f), size: gz(f) })),
  ...[...lazy].map((f) => ({ kind: 'lazy', file: rel(f), size: gz(f) })),
];
const isConfigurator = (r) => /configurator|panel|export|prompt|Architecture/i.test(r.file);

const w = Math.max(...rows.map((r) => r.file.length), 4);
console.log(`${'Art'.padEnd(8)} ${'Datei'.padEnd(w)} ${'gzip'.padStart(9)}`);
for (const r of rows) console.log(`${r.kind.padEnd(8)} ${r.file.padEnd(w)} ${(r.size / KB).toFixed(2).padStart(6)} kB`);

const sum = (rs) => rs.reduce((a, r) => a + r.size, 0);
const initialTotal = sum(rows.filter((r) => r.kind === 'initial'));
const lazyTotal = sum(rows.filter((r) => r.kind === 'lazy'));
const configTotal = sum(rows.filter(isConfigurator));
const fmt = (n) => `${(n / KB).toFixed(2)} kB`;
console.log('');
console.log(`Initiales JS gesamt:   ${fmt(initialTotal)} (Budget ${fmt(BUDGET_INITIAL)})`);
console.log(`Lazy-Chunks gesamt:    ${fmt(lazyTotal)}`);
console.log(`Konfigurator gesamt:   ${fmt(configTotal)} (Budget ${fmt(BUDGET_CONFIGURATOR)})`);

const errors = [];
if (lazy.size === 0) errors.push('Keine Lazy-Chunks gefunden: Konfigurator wird nicht nachgeladen (R8.4).');
if (initialTotal > BUDGET_INITIAL) errors.push(`Initiales JS ${fmt(initialTotal)} > ${fmt(BUDGET_INITIAL)}.`);
if (configTotal > BUDGET_CONFIGURATOR) errors.push(`Konfigurator ${fmt(configTotal)} > ${fmt(BUDGET_CONFIGURATOR)}.`);
if (errors.length) {
  for (const e of errors) console.error(`FEHLER: ${e}`);
  process.exit(1);
}
console.log('OK: Budgets eingehalten.');
