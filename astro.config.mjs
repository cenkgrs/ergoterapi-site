import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

const SITE = process.env.SITE_URL || 'http://localhost:4321';
const { hostname, protocol } = new URL(SITE);
const bare = hostname.replace(/^www\./, '');
// Reverse proxy (Caddy/Nginx/Cloudflare) arkasında Host ve X-Forwarded-* başlıklarına
// yalnızca bu alan adları için güvenilir (form gönderimi ve IP tabanlı sınırlama için gerekli).
const allowedDomains = hostname === 'localhost' ? [] : [bare, `www.${bare}`].map((h) => ({ hostname: h, protocol: protocol.replace(':', '') }));

export default defineConfig({
  site: SITE,
  output: 'server',
  adapter: node({ mode: 'standalone', bodySizeLimit: 25 * 1024 * 1024 }),
  trailingSlash: 'never',
  compressHTML: true,
  build: { inlineStylesheets: 'always', format: 'file' },
  security: { checkOrigin: true, allowedDomains },
  devToolbar: { enabled: false },
  server: { host: true },
  vite: {
    build: { assetsInlineLimit: 0 },
    ssr: { external: ['sharp'] },
  },
});
