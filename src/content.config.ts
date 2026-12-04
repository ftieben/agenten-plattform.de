import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const kategorien = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/kategorien' }),
  schema: z.object({
    title: z.string(),
    kurz: z.string(),
    order: z.number(),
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
  }),
});

const seiten = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/seiten' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number().default(100),
    nav: z.boolean().default(false),
  }),
});

export const collections = { kategorien, komponenten, seiten };
