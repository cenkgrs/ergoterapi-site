import type { APIRoute } from 'astro';
import { getSettings } from '../lib/content';

export const GET: APIRoute = () => {
  const s = getSettings();
  return Response.json(
    {
      name: s.site.name,
      short_name: s.site.shortName,
      description: s.site.description,
      lang: 'tr',
      start_url: '/',
      display: 'standalone',
      background_color: '#F5F5DC',
      theme_color: '#004225',
      icons: [
        { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    { headers: { 'content-type': 'application/manifest+json' } },
  );
};
