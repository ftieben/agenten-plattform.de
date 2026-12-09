import { describe, expect, it } from 'vitest';
import {
  buildPrompt,
  findKonflikte,
  findNichtEu,
  suggestZiel,
  type PromptProdukt,
} from '../../src/scripts/configurator/prompt';
import { promptCatalog } from './fixtures';

const produkt = (id: string, rest: Partial<PromptProdukt>): PromptProdukt => ({
  id,
  title: id,
  komponenten: ['x'],
  anbieter: 'x',
  lizenz: 'managed',
  herkunft: ['eu'],
  deploy: {},
  ...rest,
});

const produkte = [
  produkt('stackit', { komponenten: ['hosting-datenresidenz'], deploy: { stackit: { dienst: 'STACKIT' } } }),
  produkt('ske', { komponenten: ['runtime'], deploy: { stackit: { dienst: 'SKE' } } }),
  produkt('ecs', { komponenten: ['runtime'], herkunft: ['hyperscaler'], deploy: { aws: { dienst: 'ECS' } } }),
  produkt('ionos', { komponenten: ['hosting-datenresidenz'] }),
  produkt('gemini', { komponenten: ['modelle'], herkunft: ['hyperscaler'], deploy: { gcp: { dienst: 'Vertex AI' } } }),
  produkt('oss', { lizenz: 'open-source', herkunft: ['us'] }),
];
const ids = (ps: PromptProdukt[]) => ps.map((p) => p.id);

describe('suggestZiel', () => {
  it('schlägt die Plattform der meisten Produkte vor', () => {
    expect(suggestZiel(['stackit', 'ske', 'ecs'], produkte)).toBe('stackit');
    expect(suggestZiel(['ecs', 'oss'], produkte)).toBe('aws');
  });
  it('schlägt bei Gleichstand, reinen Modellen oder freien Produkten nichts vor', () => {
    expect(suggestZiel(['ske', 'ecs'], produkte)).toBeUndefined();
    expect(suggestZiel(['gemini'], produkte)).toBeUndefined();
    expect(suggestZiel(['oss', 'ionos'], produkte)).toBeUndefined();
  });
});

describe('findKonflikte', () => {
  it('meldet Produkte, die an eine andere Plattform gebunden sind', () => {
    expect(ids(findKonflikte(['stackit', 'ske', 'oss'], produkte, 'aws'))).toEqual(['stackit', 'ske']);
    expect(findKonflikte(['stackit', 'ske', 'oss'], produkte, 'stackit')).toEqual([]);
  });
  it('meldet fremdes Hosting, aber keine per API angebundenen Modelle', () => {
    expect(ids(findKonflikte(['ionos', 'gemini'], produkte, 'aws'))).toEqual(['ionos']);
  });
  it('Kubernetes: verträgt Managed Kubernetes, aber nicht ECS', () => {
    expect(ids(findKonflikte(['ske', 'ecs', 'ionos'], produkte, 'kubernetes'))).toEqual(['ecs']);
  });
});

it('findNichtEu meldet nur Managed-Produkte ohne EU- oder On-Prem-Betrieb', () => {
  expect(ids(findNichtEu(['ecs', 'ske', 'oss'], produkte))).toEqual(['ecs']);
});

it('der Prompt benennt Zielkonflikte', () => {
  const catalog = { ...promptCatalog(), produkte };
  const prompt = (ziel: 'aws' | 'stackit') =>
    buildPrompt({ snapshot: { selection: ['stackit'], ziel }, catalog, date: '2026-01-15', link: 'https://x' });
  expect(prompt('aws')).toContain('Zielkonflikt: stackit');
  expect(prompt('stackit')).not.toContain('Zielkonflikt');
});
