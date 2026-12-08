import type { APIRoute } from 'astro';
import { markdownResponse } from '../../lib/markdown';
import { vorlagenMarkdown } from '../../lib/vorlagen';

export const GET: APIRoute = async () => markdownResponse(await vorlagenMarkdown());
