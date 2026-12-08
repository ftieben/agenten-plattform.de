import type { APIRoute } from 'astro';
import { markdownResponse, produkteMarkdown } from '../lib/markdown';

export const GET: APIRoute = async () => markdownResponse(await produkteMarkdown());
