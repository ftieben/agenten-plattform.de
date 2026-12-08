import { getCollection, type CollectionEntry } from 'astro:content';

export type Produkt = CollectionEntry<'produkte'>;

export const LIZENZ_LABEL: Record<Produkt['data']['lizenz'], string> = {
  'open-source': 'Open Source',
  kommerziell: 'Kommerziell',
  managed: 'Managed Service',
};

export const HERKUNFT_LABEL: Record<Produkt['data']['herkunft'][number], string> = {
  eu: 'EU',
  'on-prem': 'On-Prem',
  hyperscaler: 'Hyperscaler',
  us: 'USA',
  sonstige: 'Sonstige',
};

/** Alphabetisch (de), Produkte mit Highlight (Rohrpost) zuerst. Keine bezahlten Platzierungen. */
export function sortProdukte(list: Produkt[]): Produkt[] {
  return [...list].sort((a, b) => {
    const ha = a.data.highlight ? 0 : 1;
    const hb = b.data.highlight ? 0 : 1;
    if (ha !== hb) return ha - hb;
    return a.data.title.localeCompare(b.data.title, 'de');
  });
}

export async function getProdukteFuerKomponente(slug: string): Promise<Produkt[]> {
  const alle = await getCollection('produkte');
  return sortProdukte(alle.filter((p) => p.data.komponenten.some((k) => k.id === slug)));
}
