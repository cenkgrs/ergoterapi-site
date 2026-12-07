import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { UPLOAD_DIR } from '../../lib/env';

const TYPES: Record<string, string> = { avif: 'image/avif', webp: 'image/webp', jpg: 'image/jpeg' };

/* Yüklenen görseller: dosya adları içerik kimliği taşıdığı için 1 yıl önbelleklenir. */
export const GET: APIRoute = ({ params }) => {
  const name = params.file || '';
  const ext = name.split('.').pop() || '';
  if (!/^[a-z0-9-]+\.(avif|webp|jpg)$/.test(name)) return new Response('Not found', { status: 404 });
  const f = path.join(UPLOAD_DIR, name);
  if (!f.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(f)) return new Response('Not found', { status: 404 });
  return new Response(fs.readFileSync(f), {
    headers: { 'content-type': TYPES[ext], 'cache-control': 'public, max-age=31536000, immutable' },
  });
};
