import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  createStore,
  IAC_WERKZEUGE,
  MAX_HASH_LENGTH,
  parseHash,
  serializeHash,
  STORAGE_KEY,
  ZIELE,
  type SelectionChangeEvent,
  type Snapshot,
  type StorageLike,
} from '../../src/scripts/configurator/state';

const ids = ['alpha', 'beta', 'gamma-2', 'delta'];
const valid = new Set(ids);

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

function setup(opts: { hash?: string; storage?: StorageLike | null } = {}) {
  let hash = opts.hash ?? '';
  const storage = opts.storage === undefined ? memoryStorage() : opts.storage;
  const store = createStore({
    validIds: ids,
    storage,
    getHash: () => hash,
    setHash: (h) => {
      hash = h;
    },
  });
  return { store, storage, getHash: () => hash, setHash: (h: string) => (hash = h) };
}

describe('parseHash / serializeHash', () => {
  it('liest Auswahl, Ziel und Werkzeug', () => {
    expect(parseHash('#sel=beta,alpha&ziel=gcp&iac=terraform', valid)).toEqual({
      selection: ['alpha', 'beta'],
      ziel: 'gcp',
      iac: 'terraform',
      hasSel: true,
    });
  });

  it('ignoriert unbekannte IDs, Dubletten und unbekannte Werte', () => {
    const r = parseHash('#sel=alpha,unbekannt,alpha&ziel=azure&iac=cdk&foo=bar', valid);
    expect(r).toEqual({ selection: ['alpha'], hasSel: true });
  });

  it('akzeptiert die Schreibweise komponente:produkt', () => {
    expect(parseHash('#sel=memory:beta', valid)?.selection).toEqual(['beta']);
  });

  it('verwirft zu lange Hashes und unerlaubte Zeichen', () => {
    expect(parseHash(`#sel=${'a'.repeat(MAX_HASH_LENGTH)}`, valid)).toBeNull();
    expect(parseHash('#sel=alpha<script>', valid)).toBeNull();
    expect(parseHash('#sel=Alpha', valid)).toBeNull();
    expect(parseHash('#sel=alpha%20beta', valid)).toBeNull();
    expect(parseHash('', valid)).toBeNull();
  });

  it('akzeptiert Hash an der Längengrenze', () => {
    const raw = `sel=alpha&${'x'.repeat(MAX_HASH_LENGTH - 10)}`;
    expect(raw.length).toBe(MAX_HASH_LENGTH);
    expect(parseHash(raw, valid)?.selection).toEqual(['alpha']);
  });

  it('serialisiert leeren Zustand als leeren String', () => {
    expect(serializeHash({ selection: [] })).toBe('');
    expect(serializeHash({ selection: [], ziel: 'aws' })).toBe('ziel=aws');
  });

  it('Roundtrip: parse(serialize(s)) ergibt s (Property)', () => {
    // **Validates: Requirements 2.2, 2.3**
    const snapshotArb = fc.record(
      {
        selection: fc.uniqueArray(fc.constantFrom(...ids)).map((s) => [...s].sort()),
        ziel: fc.constantFrom(...ZIELE),
        iac: fc.constantFrom(...IAC_WERKZEUGE),
      },
      { requiredKeys: ['selection'] },
    );
    fc.assert(
      fc.property(snapshotArb, (s: Snapshot) => {
        const hash = serializeHash(s);
        if (hash === '') {
          expect(s.selection).toEqual([]);
          return;
        }
        const { hasSel, ...parsed } = parseHash(`#${hash}`, valid)!;
        expect(hasSel).toBe(s.selection.length > 0);
        expect(parsed).toEqual(s);
      }),
    );
  });

  it('parseHash wirft nie und liefert nur gültige IDs (Property)', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 300 }), (raw) => {
        const r = parseHash(raw, valid);
        if (r) for (const id of r.selection) expect(valid.has(id)).toBe(true);
      }),
    );
  });
});

describe('createStore', () => {
  it('Hash hat Vorrang vor localStorage', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify({ selection: ['beta'], ziel: 'aws' }) });
    const { store } = setup({ hash: '#sel=alpha&ziel=gcp', storage });
    expect(store.getSnapshot()).toEqual({ selection: ['alpha'], ziel: 'gcp' });
  });

  it('lädt aus localStorage ohne sel im Hash, ziel/iac aus dem Hash gelten trotzdem', () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: JSON.stringify({ selection: ['beta', 'weg'], ziel: 'aws', iac: 'pulumi' }),
    });
    const { store } = setup({ hash: '#ziel=stackit', storage });
    expect(store.getSnapshot()).toEqual({ selection: ['beta'], ziel: 'stackit', iac: 'pulumi' });
  });

  it('startet leer bei kaputtem localStorage-Inhalt', () => {
    const { store } = setup({ storage: memoryStorage({ [STORAGE_KEY]: '{kaputt' }) });
    expect(store.getSnapshot()).toEqual({ selection: [] });
  });

  it('übersteht Fehler beim Lesen und Schreiben des Storage', () => {
    const failing: StorageLike = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => {
        throw new Error('SecurityError');
      },
    };
    const { store, getHash } = setup({ storage: failing });
    expect(store.getSelection()).toEqual([]);
    expect(store.toggle('alpha')).toBe(true);
    expect(getHash()).toBe('#sel=alpha');
    store.clear();
    expect(getHash()).toBe('');
  });

  it('funktioniert ohne Storage (null)', () => {
    const { store, getHash } = setup({ storage: null });
    store.toggle('beta');
    expect(getHash()).toBe('#sel=beta');
  });

  it('toggle schaltet um, ignoriert unbekannte IDs und synchronisiert Hash und Storage', () => {
    const { store, storage, getHash } = setup();
    expect(store.toggle('beta')).toBe(true);
    expect(store.toggle('alpha')).toBe(true);
    expect(store.toggle('unbekannt')).toBe(false);
    expect(store.getSelection()).toEqual(['alpha', 'beta']);
    expect(getHash()).toBe('#sel=alpha,beta');
    expect(JSON.parse((storage as StorageLike).getItem(STORAGE_KEY)!)).toEqual({ selection: ['alpha', 'beta'] });
    expect(store.toggle('beta')).toBe(false);
    expect(store.has('beta')).toBe(false);
  });

  it('clear leert Hash und Storage, restore stellt gefiltert wieder her', () => {
    const { store, storage, getHash } = setup({ hash: '#sel=alpha,beta&ziel=aws&iac=pulumi' });
    const before = store.getSnapshot();
    store.clear();
    expect(store.getSnapshot()).toEqual({ selection: [] });
    expect(getHash()).toBe('');
    expect((storage as StorageLike).getItem(STORAGE_KEY)).toBeNull();

    store.restore(before);
    expect(store.getSnapshot()).toEqual(before);
    expect(getHash()).toBe('#sel=alpha,beta&ziel=aws&iac=pulumi');

    store.restore({ selection: ['gamma-2', 'weg'], ziel: 'azure' as never });
    expect(store.getSnapshot()).toEqual({ selection: ['gamma-2'] });
  });

  it('setZiel/setIac ignorieren ungültige Werte', () => {
    const { store } = setup();
    store.setZiel('gcp');
    store.setIac('terraform');
    store.setZiel('azure' as never);
    store.setIac('cdk' as never);
    expect(store.getSnapshot()).toEqual({ selection: [], ziel: 'gcp', iac: 'terraform' });
    expect(store.toHash()).toBe('ziel=gcp&iac=terraform');
  });

  it('sendet selectionchange mit Snapshot nur bei Änderungen', () => {
    const { store } = setup();
    const events: Snapshot[] = [];
    store.addEventListener('selectionchange', (e) => events.push((e as SelectionChangeEvent).snapshot));
    store.toggle('alpha');
    store.toggle('unbekannt'); // kein Ereignis
    store.set('alpha', true); // unverändert, kein Ereignis
    store.set('beta', true);
    store.setZiel('aws');
    store.setZiel('aws'); // unverändert
    store.clear();
    expect(events).toEqual([
      { selection: ['alpha'] },
      { selection: ['alpha', 'beta'] },
      { selection: ['alpha', 'beta'], ziel: 'aws' },
      { selection: [] },
    ]);
  });

  it('reload liest den Hash neu und sendet ein Ereignis', () => {
    const { store, setHash } = setup();
    let count = 0;
    store.addEventListener('selectionchange', () => count++);
    setHash('#sel=delta');
    store.reload();
    expect(store.getSelection()).toEqual(['delta']);
    expect(count).toBe(1);
  });
});
