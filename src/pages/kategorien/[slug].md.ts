import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { kategorieMarkdown, markdownResponse } from '../../lib/markdown';

export const getStaticPaths = (async () => {
  const entries = await getCollection('kategorien');
  return entries.map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ entry: Awaited<ReturnType<typeof getCollection<'kategorien'>>>[number] }> = async ({ props }) =>
  markdownResponse(await kategorieMarkdown(props.entry));
