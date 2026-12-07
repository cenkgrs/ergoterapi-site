/*
 * Tüm istekler için: yönlendirmeler, panel koruması, HTML önbelleği ve güvenlik başlıkları.
 */
import { defineMiddleware } from 'astro:middleware';
import { getCached, setCached } from './lib/cache';
import { isAuthed } from './lib/auth';
import { IS_PROD } from './lib/env';
import { applyContentUpdates } from './lib/updates';

const CSP = [
  "default-src 'self'",
  "script-src 'self' https://www.googletagmanager.com https://www.clarity.ms https://*.clarity.ms",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com https://*.clarity.ms https://c.bing.com",
  "font-src 'self'",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://*.clarity.ms https://c.bing.com",
  'frame-src https://www.google.com https://maps.google.com',
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(IS_PROD ? ['upgrade-insecure-requests'] : []),
].join('; ');

function secure(res: Response, privateArea: boolean) {
  const h = res.headers;
  h.set('Content-Security-Policy', CSP);
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()');
  h.set('X-Frame-Options', 'SAMEORIGIN');
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  if (IS_PROD) h.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  if (privateArea) {
    h.set('X-Robots-Tag', 'noindex, nofollow');
    h.set('Cache-Control', 'no-store');
  } else if (!IS_PROD) {
    h.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return res;
}

export const onRequest = defineMiddleware(async (ctx, next) => {
  applyContentUpdates();
  const { url, request, cookies } = ctx;
  const p = url.pathname;

  // Sondaki eğik çizgi ve çift eğik çizgi tutarlılığı (tek canonical URL)
  if ((p.length > 1 && p.endsWith('/')) || p.includes('//')) {
    const clean = p.replace(/\/{2,}/g, '/').replace(/\/+$/, '') || '/';
    return new Response(null, { status: 301, headers: { Location: clean + url.search } });
  }

  const isAdmin = p === '/yonetim' || p.startsWith('/yonetim/');
  const isAdminApi = p.startsWith('/api/admin/');
  const isApi = p.startsWith('/api/');
  const authed = isAuthed(cookies);

  if ((isAdmin && p !== '/yonetim/giris') || isAdminApi) {
    if (!authed) {
      if (isAdminApi) return secure(Response.json({ error: 'Oturum süresi doldu, lütfen tekrar giriş yapın.' }, { status: 401 }), true);
      return new Response(null, { status: 302, headers: { Location: '/yonetim/giris', 'Cache-Control': 'no-store' } });
    }
    // JSON API'leri için ek CSRF kontrolü (aynı origin zorunlu)
    if (isAdminApi && request.method !== 'GET') {
      const origin = request.headers.get('origin');
      if (origin && origin !== url.origin) return secure(Response.json({ error: 'Geçersiz istek kaynağı.' }, { status: 403 }), true);
    }
  }
  if (isAdmin || isApi) return secure(await next(), true);

  // Herkese açık sayfalar: render edilmiş HTML bellekte tutulur (içerik kaydında temizlenir)
  const cacheable = request.method === 'GET' && !authed && !p.startsWith('/media/');
  if (cacheable) {
    const hit = getCached(p);
    if (hit) {
      const res = new Response(hit.body, { status: hit.status, headers: hit.headers });
      res.headers.set('X-Cache', 'HIT');
      return secure(res, false);
    }
  }

  const res = await next();
  const type = res.headers.get('content-type') || '';
  if (!p.startsWith('/media/') && !res.headers.has('cache-control')) {
    res.headers.set('Cache-Control', authed ? 'private, no-store' : 'public, max-age=0, must-revalidate');
  }
  if (cacheable && (res.status === 200 || res.status === 404) && /text\/html|xml|text\/plain|json/.test(type)) {
    const body = await res.text();
    const headers = [...res.headers.entries()].filter(([k]) => k !== 'set-cookie');
    setCached(p, { body, status: res.status, headers });
    const out = new Response(body, { status: res.status, headers });
    out.headers.set('X-Cache', 'MISS');
    return secure(out, false);
  }
  return secure(res, false);
});
