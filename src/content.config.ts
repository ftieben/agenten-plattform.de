import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Suchmaschinen-Felder aller Inhaltsseiten. */
const seo = {
  /** Titel für Suchergebnisse. Ohne Angabe: `title | agenten-plattform.de`. */
  seoTitel: z.string().max(60).optional(),
  /** Letzte inhaltliche Änderung, erscheint in Sitemap und JSON-LD. */
  aktualisiert: z.coerce.date(),
};

const kategorien = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/kategorien' }),
  schema: z.object({
    title: z.string(),
    kurz: z.string(),
    order: z.number(),
    ...seo,
  }),
});

const komponenten = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/komponenten' }),
  schema: z.object({
    title: z.string(),
    kategorie: reference('kategorien'),
    kurz: z.string().max(160),
    order: z.number(),
    verwandt: z.array(reference('komponenten')).default([]),
    standards: z.array(z.string()).default([]), // MCP, A2A, OTel ...
    souveraenitaet: z.string(), // ein Satz
    highlight: z.enum(['rohrpost']).optional(),
    extern: z.object({ label: z.string(), url: z.string().url() }).optional(),
    gruppe: z.string().optional(), // Untergruppe innerhalb einer Ebene
    badge: z.enum(['referenz', 'eu', 'neu']).optional(),
    ...seo,
  }),
});

const deployZiel = z.object({ dienst: z.string().optional(), hinweis: z.string().optional() });

const produkte = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/produkte' }),
  schema: z.object({
    title: z.string(),
    komponenten: z.array(reference('komponenten')).min(1),
    anbieter: z.string(),
    lizenz: z.enum(['open-source', 'kommerziell', 'managed']),
    herkunft: z.array(z.enum(['eu', 'on-prem', 'hyperscaler', 'us', 'sonstige'])).min(1),
    url: z.string().url(),
    geprueft: z.coerce.date(), // Stand-Datum
    standards: z.array(z.string()).default([]),
    souveraenitaet: z.string().optional(),
    eigeninteresse: z.boolean().default(false), // z. B. Rohrpost
    highlight: z.enum(['rohrpost']).optional(),
    deploy: z
      .object({
        kubernetes: z
          .object({
            helm: z.string().url().optional(),
            image: z.string().optional(),
            hinweis: z.string().optional(),
          })
          .optional(),
        gcp: deployZiel.optional(),
        aws: deployZiel.optional(),
        stackit: deployZiel.optional(),
      })
      .default({}),
  }),
});

const promptVorlagen = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/prompt-vorlagen' }),
  schema: z.object({
    typ: z.enum(['basis', 'plattform', 'iac', 'anforderung']),
    ziel: z.enum(['kubernetes', 'gcp', 'aws', 'stackit']).optional(),
    iac: z.enum(['terraform', 'helm-kustomize', 'pulumi']).optional(),
    order: z.number().default(0),
  }),
});

const seiten = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/seiten' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number().default(100),
    nav: z.boolean().default(false),
    ...seo,
  }),
});

export const collections = {
  kategorien,
  komponenten,
  seiten,
  produkte,
  'prompt-vorlagen': promptVorlagen,
};
