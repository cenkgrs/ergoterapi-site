import type { APIRoute } from 'astro';
import { getMedia, getPages, getPosts, getSettings, updateMedia } from '../../../lib/content';
import { deleteMediaFiles, processUpload } from '../../../lib/media';

export const GET: APIRoute = () => Response.json(getMedia());

export const POST: APIRoute = async ({ request }) => {
  try {
    const fd = await request.formData();
    const file = fd.get('file');
    if (!(file instanceof File)) return Response.json({ error: 'Dosya bulunamadı.' }, { status: 400 });
    const item = await processUpload(Buffer.from(await file.arrayBuffer()), file.name, String(fd.get('alt') || ''));
    return Response.json(item);
  } catch (e) {
    return Response.json({ error: `Görsel işlenemedi: ${(e as Error).message}` }, { status: 400 });
  }
};

export const PATCH: APIRoute = async ({ request }) => {
  const { id, alt } = await request.json();
  updateMedia(String(id), { alt: String(alt || '').slice(0, 250) });
  return Response.json({ ok: true });
};

export const DELETE: APIRoute = ({ url }) => {
  const id = url.searchParams.get('id') || '';
  const used = JSON.stringify([getPages(), getPosts(), getSettings()]).includes(`"id":"${id}"`);
  if (used) return Response.json({ error: 'Bu görsel bir sayfada, yazıda veya ayarlarda kullanılıyor. Önce oradan kaldırın.' }, { status: 409 });
  deleteMediaFiles(id);
  return Response.json({ ok: true });
};
