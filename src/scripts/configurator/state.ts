/**
 * Zustand des Architektur-Konfigurators.
 *
 * Store aus Produkt-IDs plus Zielplattform und IaC-Werkzeug.
 * Synchronisation mit URL-Hash (Vorrang) und localStorage.
 * Alle Umgebungsabhängigkeiten sind injizierbar, damit das Modul ohne DOM testbar ist.
 *
 * Hash-Format: `#sel=<produkt>,<produkt>&ziel=gcp&iac=terraform`
 */

export const ZIELE = ['kubernetes', 'gcp', 'aws', 'stackit'] as const;
export const IAC_WERKZEUGE = ['terraform', 'helm-kustomize', 'pulumi'] as const;
export type Ziel = (typeof ZIELE)[number];
export type Iac = (typeof IAC_WERKZEUGE)[number];

export const STORAGE_KEY = 'agenten-plattform:konfigurator';
export const MAX_HASH_LENGTH = 2048;
const HASH_WHITELIST = /^[a-z0-9\-,:=&]*$/;

export interface Snapshot {
  selection: string[];
  ziel?: Ziel;
  iac?: Iac;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface StateOptions {
  /** Katalog gültiger Produkt-IDs (Dateinamen der Produkte). */
  validIds: Iterable<string>;
  storage?: StorageLike | null;
  /** Liefert den aktuellen Hash inklusive führendem `#` (Standard: `location.hash`). */
  getHash?: () => string;
  /** Schreibt den Hash (Standard: `history.replaceState`). */
  setHash?: (hash: string) => void;
  /** Ereignisziel für `selectionchange` (Standard: neues EventTarget). */
  target?: EventTarget;
}

export interface Store extends EventTarget {
  has(id: string): boolean;
  /** Schaltet ein Produkt um. Unbekannte IDs werden ignoriert. Gibt den neuen Zustand zurück. */
  toggle(id: string): boolean;
  set(id: string, selected: boolean): void;
  getSelection(): string[];
  getSnapshot(): Snapshot;
  setZiel(ziel: Ziel | undefined): void;
  setIac(iac: Iac | undefined): void;
  /** Ersetzt den gesamten Zustand (z. B. für „Rückgängig“). Unbekannte Werte werden gefiltert. */
  restore(snapshot: Snapshot): void;
  clear(): void;
  /** Liest den Zustand erneut aus Hash/localStorage (z. B. bei `hashchange`). */
  reload(): void;
  /** Hash für den aktuellen Zustand, ohne Seitenbezug. */
  toHash(): string;
}

export class SelectionChangeEvent extends Event {
  readonly snapshot: Snapshot;
  constructor(snapshot: Snapshot) {
    super('selectionchange');
    this.snapshot = snapshot;
  }
}

/** Zerlegt einen Hash. Gibt `null` zurück, wenn er zu lang ist oder unerlaubte Zeichen enthält. */
export function parseHash(
  hash: string,
  validIds: ReadonlySet<string>,
): (Snapshot & { hasSel: boolean }) | null {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  if (raw.length === 0 || raw.length > MAX_HASH_LENGTH || !HASH_WHITELIST.test(raw)) return null;

  const result: Snapshot & { hasSel: boolean } = { selection: [], hasSel: false };
  for (const part of raw.split('&')) {
    const eq = part.indexOf('=');
    if (eq < 0) continue;
    const key = part.slice(0, eq);
    const value = part.slice(eq + 1);
    if (key === 'sel') {
      result.hasSel = true;
      result.selection = filterIds(value.split(','), validIds);
    } else if (key === 'ziel' && (ZIELE as readonly string[]).includes(value)) {
      result.ziel = value as Ziel;
    } else if (key === 'iac' && (IAC_WERKZEUGE as readonly string[]).includes(value)) {
      result.iac = value as Iac;
    }
  }
  return result;
}

/** Serialisiert einen Zustand ohne führendes `#`. Leerer Zustand ergibt einen leeren String. */
export function serializeHash(snapshot: Snapshot): string {
  const parts: string[] = [];
  if (snapshot.selection.length > 0) parts.push(`sel=${snapshot.selection.join(',')}`);
  if (snapshot.ziel) parts.push(`ziel=${snapshot.ziel}`);
  if (snapshot.iac) parts.push(`iac=${snapshot.iac}`);
  return parts.join('&');
}

/**
 * Filtert IDs gegen den Katalog. Akzeptiert auch `komponente:produkt` (Schreibweise aus R2.2)
 * und verwendet dann den Teil nach dem Doppelpunkt. Dubletten und Unbekanntes entfallen.
 */
function filterIds(candidates: string[], validIds: ReadonlySet<string>): string[] {
  const seen = new Set<string>();
  for (const candidate of candidates) {
    const id = candidate.includes(':') ? candidate.slice(candidate.lastIndexOf(':') + 1) : candidate;
    if (validIds.has(id)) seen.add(id);
  }
  return [...seen].sort();
}

function parseStored(
  json: string | null,
  validIds: ReadonlySet<string>,
): Snapshot {
  const empty: Snapshot = { selection: [] };
  if (!json) return empty;
  try {
    const data = JSON.parse(json) as Partial<Snapshot> | null;
    if (!data || typeof data !== 'object') return empty;
    const selection = Array.isArray(data.selection)
      ? filterIds(data.selection.filter((x): x is string => typeof x === 'string'), validIds)
      : [];
    const ziel = (ZIELE as readonly string[]).includes(data.ziel as string) ? data.ziel : undefined;
    const iac = (IAC_WERKZEUGE as readonly string[]).includes(data.iac as string) ? data.iac : undefined;
    return { selection, ziel, iac };
  } catch {
    return empty;
  }
}

export function createStore(options: StateOptions): Store {
  const validIds: ReadonlySet<string> = new Set(options.validIds);
  const target = options.target ?? new EventTarget();
  const storage = options.storage === undefined ? safeLocalStorage() : options.storage;
  const getHash = options.getHash ?? (() => (typeof location !== 'undefined' ? location.hash : ''));
  const setHash =
    options.setHash ??
    ((hash: string) => {
      if (typeof history === 'undefined' || typeof location === 'undefined') return;
      history.replaceState(history.state, '', location.pathname + location.search + hash);
    });

  const selection = new Set<string>();
  let ziel: Ziel | undefined;
  let iac: Iac | undefined;

  const snapshot = (): Snapshot => {
    const s: Snapshot = { selection: [...selection].sort() };
    if (ziel) s.ziel = ziel;
    if (iac) s.iac = iac;
    return s;
  };

  const apply = (s: Snapshot) => {
    selection.clear();
    for (const id of s.selection) selection.add(id);
    ziel = s.ziel;
    iac = s.iac;
  };

  const persist = () => {
    const s = snapshot();
    const hash = serializeHash(s);
    setHash(hash ? `#${hash}` : '');
    try {
      if (storage) {
        if (hash) storage.setItem(STORAGE_KEY, JSON.stringify(s));
        else storage.removeItem(STORAGE_KEY);
      }
    } catch {
      // localStorage nicht verfügbar oder voll: Auswahl bleibt im Hash.
    }
  };

  const emit = () => {
    persist();
    target.dispatchEvent(new SelectionChangeEvent(snapshot()));
  };

  const load = () => {
    const fromHash = parseHash(getHash(), validIds);
    if (fromHash && fromHash.hasSel) {
      apply(fromHash);
      return;
    }
    let stored: Snapshot = { selection: [] };
    try {
      stored = parseStored(storage ? storage.getItem(STORAGE_KEY) : null, validIds);
    } catch {
      // Zugriff verweigert: leer starten.
    }
    // ziel/iac aus dem Hash gelten auch ohne sel.
    apply({
      selection: stored.selection,
      ziel: fromHash?.ziel ?? stored.ziel,
      iac: fromHash?.iac ?? stored.iac,
    });
  };

  load();

  const store = Object.assign(target, {
    has: (id: string) => selection.has(id),
    toggle(id: string) {
      if (!validIds.has(id)) return false;
      if (selection.has(id)) selection.delete(id);
      else selection.add(id);
      emit();
      return selection.has(id);
    },
    set(id: string, selected: boolean) {
      if (!validIds.has(id) || selection.has(id) === selected) return;
      if (selected) selection.add(id);
      else selection.delete(id);
      emit();
    },
    getSelection: () => [...selection].sort(),
    getSnapshot: snapshot,
    setZiel(value: Ziel | undefined) {
      if (value !== undefined && !(ZIELE as readonly string[]).includes(value)) return;
      if (ziel === value) return;
      ziel = value;
      emit();
    },
    setIac(value: Iac | undefined) {
      if (value !== undefined && !(IAC_WERKZEUGE as readonly string[]).includes(value)) return;
      if (iac === value) return;
      iac = value;
      emit();
    },
    restore(s: Snapshot) {
      apply({
        selection: filterIds(s.selection, validIds),
        ziel: (ZIELE as readonly string[]).includes(s.ziel as string) ? s.ziel : undefined,
        iac: (IAC_WERKZEUGE as readonly string[]).includes(s.iac as string) ? s.iac : undefined,
      });
      emit();
    },
    clear() {
      apply({ selection: [] });
      emit();
    },
    reload() {
      load();
      target.dispatchEvent(new SelectionChangeEvent(snapshot()));
    },
    toHash: () => serializeHash(snapshot()),
  });

  return store as unknown as Store;
}

function safeLocalStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}
