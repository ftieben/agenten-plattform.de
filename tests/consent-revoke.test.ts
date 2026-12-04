// Ausführen: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { applyRevoke, cookieDomains, gaCookieNames } from '../src/scripts/consent-revoke.ts';

test('Cookie-Namen für G-ID', () => {
  assert.deepEqual(gaCookieNames('G-ABC123'), ['_ga', '_ga_ABC123']);
});

test('Domain-Varianten: Host plus Eltern-Domains', () => {
  assert.deepEqual(cookieDomains('www.agenten-plattform.de'), [
    null,
    '.www.agenten-plattform.de',
    '.agenten-plattform.de',
  ]);
  assert.deepEqual(cookieDomains('localhost'), [null]);
});

test('Widerruf: denied-Update, ga-disable, Cookies abgelaufen', () => {
  const calls: unknown[][] = [];
  const writes: string[] = [];
  const doc = {
    set cookie(v: string) {
      writes.push(v);
    },
    get cookie() {
      return '';
    },
  };
  const win: Record<string, unknown> & { gtag?: (...a: unknown[]) => void } = {
    gtag: (...a: unknown[]) => calls.push(a),
  };
  applyRevoke('G-ABC123', { win, doc, hostname: 'agenten-plattform.de' });

  assert.equal(win['ga-disable-G-ABC123'], true);
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].slice(0, 2), ['consent', 'update']);
  assert.equal((calls[0][2] as Record<string, string>).analytics_storage, 'denied');
  // 2 Cookies x 2 Varianten (Host, .agenten-plattform.de)
  assert.equal(writes.length, 4);
  assert.ok(writes.every((w) => /expires=Thu, 01 Jan 1970/.test(w) && /path=\//.test(w)));
  assert.ok(writes.some((w) => w.startsWith('_ga_ABC123=') && w.includes('domain=.agenten-plattform.de')));
  assert.ok(writes.some((w) => w.startsWith('_ga=') && !w.includes('domain=')));
});
