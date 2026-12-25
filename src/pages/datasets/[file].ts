// Serves datasets/*.csv same-origin so the in-browser Python runner can load them offline via the service worker.
import type { APIRoute, GetStaticPaths } from 'astro';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const getStaticPaths = (async () => {
  const files = await readdir(join(process.cwd(), 'datasets'));
  return files.filter(f => f.endsWith('.csv')).sort().map(file => ({ params: { file } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) =>
  new Response(await readFile(join(process.cwd(), 'datasets', String(params.file))), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8' },
  });
