import type { APIRoute } from 'astro';
import { deletePost, getPost, slugify, upsertPost, validateSlug } from '../../../lib/content';
import type { Post } from '../../../lib/types';

const err = (error: string, status = 400) => Response.json({ error }, { status });

export const POST: APIRoute = async ({ request }) => {
  const input = (await request.json()) as Post;
  const existing = input.id ? getPost(input.id) : undefined;
  if (input.id && !existing) return err('Yazı bulunamadı.', 404);
  const title = String(input.title || '').trim();
  if (!title) return err('Başlık boş olamaz.');
  const slug = slugify(String(input.slug || '').trim()).replace(/\//g, '-') || slugify(title).replace(/\//g, '-');
  const bad = validateSlug(slug, 'post', existing?.id);
  if (bad) return err(bad);
  const published = input.publishedAt && !isNaN(+new Date(input.publishedAt)) ? new Date(input.publishedAt).toISOString() : new Date().toISOString();
  const post: Post = {
    ...(existing ?? ({} as Post)),
    ...input,
    id: existing?.id ?? slug,
    slug,
    title,
    excerpt: String(input.excerpt || ''),
    body: String(input.body || ''),
    faq: Array.isArray(input.faq) ? input.faq : [],
    status: input.status === 'draft' ? 'draft' : 'published',
    seo: { ...input.seo, noindex: !!input.seo?.noindex },
    publishedAt: published,
    createdAt: existing?.createdAt ?? '',
  };
  if (!existing && getPost(post.id)) post.id = `${slug}-${Date.now().toString(36)}`;
  const saved = upsertPost(post);
  return Response.json({ ok: true, doc: saved, redirect: existing ? undefined : `/yonetim/blog/${saved.id}` });
};

export const DELETE: APIRoute = ({ url }) => {
  const id = url.searchParams.get('id') || '';
  if (!getPost(id)) return err('Yazı bulunamadı.', 404);
  deletePost(id);
  return Response.json({ ok: true, redirect: '/yonetim/blog' });
};
