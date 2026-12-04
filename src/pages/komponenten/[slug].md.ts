import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { komponenteMarkdown, markdownResponse } from '../../lib/markdown';

export const getStaticPaths = (async () => {
  const entries = await getCollection('komponenten');
  return entries.map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ entry: Awaited<ReturnType<typeof getCollection<'komponenten'>>>[number] }> = async ({ props }) =>
  markdownResponse(await komponenteMarkdown(props.entry));
