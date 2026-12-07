import type { APIRoute } from 'astro';
import { deletePage, getPage, slugify, uid, upsertPage, validateSlug } from '../../../lib/content';
import { BLOCK_MAP } from '../../../lib/schema';
import type { Page } from '../../../lib/types';

const err = (error: string, status = 400) => Response.json({ error }, { status });

export const POST: APIRoute = async ({ request }) => {
  const input = (await request.json()) as Page;
  const existing = input.id ? getPage(input.id) : undefined;
  if (input.id && !existing) return err('Sayfa bulunamadı.', 404);
  const title = String(input.title || '').trim();
  if (!title) return err('Sayfa adı boş olamaz.');
  // Ana sayfanın adresi değiştirilemez
  const slug = existing?.id === 'home' ? '' : slugify(String(input.slug ?? '').trim()) || slugify(title);
  const bad = validateSlug(slug, 'page', existing?.id);
  if (bad) return err(bad);
  if (!Array.isArray(input.blocks)) return err('Bloklar geçersiz.');
  const blocks = input.blocks
    .filter((b) => b && BLOCK_MAP[b.type])
    .map((b) => ({ ...b, _id: String(b._id || 'b' + uid(6)) }));
  const page: Page = {
    ...(existing ?? ({} as Page)),
    ...input,
    id: existing?.id ?? (slug.replace(/\//g, '-') || 'sayfa') + '-' + uid(4).toLowerCase(),
    slug,
    title,
    kind: input.kind === 'service' ? 'service' : 'page',
    status: input.status === 'draft' ? 'draft' : 'published',
    nav: { show: !!input.nav?.show, label: String(input.nav?.label || ''), order: Number(input.nav?.order) || 0 },
    seo: { ...input.seo, noindex: !!input.seo?.noindex },
    blocks,
    createdAt: existing?.createdAt ?? '',
  };
  const saved = upsertPage(page);
  return Response.json({ ok: true, doc: saved, redirect: existing ? undefined : `/yonetim/sayfalar/${saved.id}` });
};

export const DELETE: APIRoute = ({ url }) => {
  const id = url.searchParams.get('id') || '';
  if (id === 'home') return err('Ana sayfa silinemez.');
  if (!getPage(id)) return err('Sayfa bulunamadı.', 404);
  deletePage(id);
  return Response.json({ ok: true, redirect: '/yonetim/sayfalar' });
};
