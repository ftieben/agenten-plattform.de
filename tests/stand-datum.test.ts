import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findStale } from '../scripts/check-stand-datum.mjs';

const md = (d: string) => `---\ntitle: X\ngeprueft: ${d}\n---\nText`;
const now = new Date('2026-06-15T00:00:00Z');

test('warnt bei Stand-Datum älter als 12 Monate', () => {
  const r = findStale([{ name: 'alt.md', source: md('2025-06-14') }], now);
  assert.equal(r.length, 1);
});

test('keine Warnung bei aktuellem Stand-Datum', () => {
  assert.equal(findStale([{ name: 'neu.md', source: md('2025-06-15') }], now).length, 0);
});

test('warnt bei fehlendem oder ungültigem Datum', () => {
  const r = findStale([
    { name: 'a.md', source: '---\ntitle: X\n---' },
    { name: 'b.md', source: md('kaputt') },
  ], now);
  assert.equal(r.length, 2);
});
