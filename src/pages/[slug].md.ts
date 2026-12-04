import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { markdownResponse, seiteMarkdown } from '../lib/markdown';

export const getStaticPaths = (async () => {
  const entries = await getCollection('seiten');
  // Eine Seite 'index' würde mit src/pages/index.md.ts kollidieren.
  if (entries.some((e) => e.id === 'index')) {
    throw new Error("Die Seite 'index' ist reserviert (kollidiert mit index.md.ts).");
  }
  return entries.map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ entry: Awaited<ReturnType<typeof getCollection<'seiten'>>>[number] }> = ({ props }) =>
  markdownResponse(seiteMarkdown(props.entry));
