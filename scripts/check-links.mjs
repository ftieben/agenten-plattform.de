#!/usr/bin/env node
// Prüft interne Links/Quellen in dist/ (HTML, Markdown, llms*.txt). Externe Links werden ignoriert.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, dirname, extname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, process.argv[2] ?? 'dist');
const SITE_ORIGIN = 'https://agenten-plattform.de';

if (!existsSync(dist)) {
  console.error(`dist-Verzeichnis nicht gefunden: ${dist} (zuerst "pnpm build" ausführen)`);
  process.exit(1);
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const files = walk(dist);
const scanned = files.filter((f) => ['.html', '.md', '.txt'].includes(extname(f)));
const idCache = new Map();

function toFsTarget(urlPath) {
  const clean = posix.normalize(decodeURIComponent(urlPath));
  const abs = join(dist, clean);
  if (!abs.startsWith(dist)) return null;
  if (existsSync(abs) && statSync(abs).isFile()) return abs;
  const idx = join(abs, 'index.html');
  if (existsSync(idx)) return idx;
  if (existsSync(abs + '.html')) return abs + '.html';
  return null;
}

function idsOf(file) {
  if (!idCache.has(file)) {
    const html = readFileSync(file, 'utf8');
    const ids = new Set();
    for (const m of html.matchAll(/\s(?:id|name)=["']([^"']+)["']/g)) ids.add(m[1]);
    idCache.set(file, ids);
  }
  return idCache.get(file);
}

function extract(file) {
  const text = readFileSync(file, 'utf8');
  const out = [];
  if (extname(file) === '.html') {
    for (const m of text.matchAll(/\s(?:href|src)=["']([^"']*)["']/g)) out.push(m[1]);
  } else {
    for (const m of text.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) out.push(m[1]);
    for (const m of text.matchAll(/<(https?:\/\/[^>\s]+)>/g)) out.push(m[1]);
    for (const m of text.matchAll(/(?<![\w(<])(https?:\/\/[^\s)>\]"']+)/g)) out.push(m[1].replace(/[.,;:!?]+$/, ''));
  }
  return out;
}

const broken = [];
let checked = 0;

for (const file of scanned) {
  const rel = file.slice(dist.length);
  const pagePath = '/' + posix.relative('', rel.split('\\').join('/')).replace(/^\/+/, '');
  for (let raw of new Set(extract(file))) {
    raw = raw.trim();
    if (!raw || /^(mailto:|tel:|data:|javascript:|blob:)/i.test(raw)) continue;
    if (raw.startsWith('//')) continue;
    if (/^https?:\/\//i.test(raw)) {
      if (!raw.startsWith(SITE_ORIGIN)) continue; // extern
      raw = raw.slice(SITE_ORIGIN.length) || '/';
    }
    const [beforeHash, hash = ''] = raw.split('#');
    const pathPart = beforeHash.split('?')[0];
    let target;
    if (pathPart === '') {
      target = file; // reiner Anker auf der eigenen Seite
    } else {
      const urlPath = pathPart.startsWith('/')
        ? pathPart
        : posix.join(posix.dirname(pagePath) + (pagePath.endsWith('/index.html') ? '' : ''), pathPart);
      try {
        target = toFsTarget(urlPath);
      } catch {
        target = null;
      }
    }
    checked++;
    if (!target) {
      broken.push(`${rel}: ${raw} (Ziel fehlt)`);
      continue;
    }
    // Seiten ohne Schrägstrich am Ende leitet Cloudflare per 307 um.
    if (pathPart && !pathPart.endsWith('/') && target.endsWith('index.html') && extname(pathPart) !== '.html') {
      broken.push(`${rel}: ${raw} (Schrägstrich am Ende fehlt)`);
    }
    if (hash && extname(target) === '.html' && !idsOf(target).has(decodeURIComponent(hash))) {
      broken.push(`${rel}: ${raw} (Anker #${hash} fehlt)`);
    }
  }
}

if (broken.length) {
  console.error(`${broken.length} kaputte Links:`);
  for (const b of broken) console.error(`  - ${b}`);
  process.exit(1);
}
console.log(`Linkprüfung ok: ${checked} interne Links in ${scanned.length} Dateien geprüft.`);
