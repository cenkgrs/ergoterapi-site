import type { APIRoute } from 'astro';
import { getMediaItem, publishedPages, publishedPosts } from '../lib/content';
import { abs } from '../lib/env';
import { mediaUrl } from '../lib/media';
import { pagePath } from '../lib/site';
import type { BlockBase, ImageRef } from '../lib/types';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function imagesOf(refs: (ImageRef | undefined)[]) {
  return refs
    .map((r) => getMediaItem(r?.id))
    .filter((m): m is NonNullable<typeof m> => !!m)
    .map((m) => `<image:image><image:loc>${esc(abs(mediaUrl(m, 1200).url))}</image:loc></image:image>`)
    .join('');
}

function blockImages(blocks: BlockBase[]) {
  const out: ImageRef[] = [];
  for (const b of blocks) {
    if (b.image) out.push(b.image as ImageRef);
    if (Array.isArray(b.images)) for (const i of b.images as { image: ImageRef }[]) out.push(i.image);
  }
  return out;
}

export const GET: APIRoute = () => {
  const urls = [
    ...publishedPages()
      .filter((p) => !p.seo.noindex)
      .map((p) => ({ loc: abs(pagePath(p.slug)), lastmod: p.updatedAt, img: imagesOf([...blockImages(p.blocks), p.card?.image ?? null]) })),
    { loc: abs('/blog'), lastmod: publishedPosts()[0]?.updatedAt, img: '' },
    ...publishedPosts()
      .filter((p) => !p.seo.noindex)
      .map((p) => ({ loc: abs(`/blog/${p.slug}`), lastmod: p.updatedAt, img: imagesOf([p.cover]) })),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map((u) => `<url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}${u.img}</url>`).join('\n')}
</urlset>`;
  return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
};
