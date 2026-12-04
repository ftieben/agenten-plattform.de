// Ausführen (nach `pnpm build`): node --test tests/llm-markdown.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const origin = 'https://agenten-plattform.de';

if (!existsSync(join(dist, 'index.html'))) {
  throw new Error('dist/ fehlt: erst `pnpm build` ausführen.');
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const rel = (p: string) => relative(dist, p).split(sep).join('/');
const files = walk(dist).map(rel);

// Inhaltsseiten: index.html und */index.html, ohne 404
const htmlPages = files.filter(
  (f) => (f === 'index.html' || f.endsWith('/index.html')) && !f.startsWith('404'),
);
const mdPath = (html: string) =>
  html === 'index.html' ? 'index.md' : html.replace(/\/index\.html$/, '.md');
const mdFiles = files.filter((f) => f.endsWith('.md'));
const read = (f: string) => readFileSync(join(dist, f), 'utf8');

test('es gibt Inhaltsseiten', () => {
  assert.ok(htmlPages.length > 10);
});

test('jede HTML-Seite hat ein .md (R9.1)', () => {
  for (const html of htmlPages) {
    assert.ok(existsSync(join(dist, mdPath(html))), `${html}: ${mdPath(html)} fehlt`);
  }
});

test('jede HTML-Seite verweist per alternate-Link auf existierendes .md (R9.3)', () => {
  for (const html of htmlPages) {
    const m = read(html).match(/<link\s+rel="alternate"\s+type="text\/markdown"\s+href="([^"]+)"/);
    assert.ok(m, `${html}: alternate-Link fehlt`);
    assert.ok(m[1].startsWith(origin + '/'), `${html}: href nicht absolut: ${m[1]}`);
    const target = m[1].slice(origin.length + 1);
    assert.ok(existsSync(join(dist, target)), `${html}: ${target} existiert nicht`);
    assert.equal(target, mdPath(html), `${html}: alternate zeigt auf ${target}`);
  }
});

test('jede .md beginnt mit "# "', () => {
  for (const f of mdFiles) {
    assert.ok(read(f).startsWith('# '), `${f} beginnt nicht mit "# "`);
  }
});

test('llms.txt verlinkt jede .md und nur existierende Dateien (R9.2)', () => {
  const txt = read('llms.txt');
  const links = [...txt.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length > 0);
  for (const f of mdFiles) {
    assert.ok(links.includes(`${origin}/${f}`), `llms.txt verlinkt ${f} nicht`);
  }
  for (const url of links) {
    if (!url.startsWith(origin + '/')) continue; // externe Links nicht prüfbar
    const path = url.slice(origin.length + 1).split('#')[0];
    const exists =
      path === '' ? true : existsSync(join(dist, path)) || existsSync(join(dist, path, 'index.html'));
    assert.ok(exists, `llms.txt verlinkt nicht existierende Datei: ${url}`);
  }
});

test('llms-full.txt enthält jede Seite (R9.2)', () => {
  const full = read('llms-full.txt');
  for (const f of mdFiles) {
    const title = read(f).split('\n', 1)[0];
    assert.ok(
      full.split('\n').includes(title),
      `llms-full.txt enthält "${title}" (${f}) nicht`,
    );
  }
});
