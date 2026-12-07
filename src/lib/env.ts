import path from 'node:path';

const trim = (s: string) => s.replace(/\/+$/, '');

export const SITE_URL = trim(process.env.SITE_URL || import.meta.env.SITE || 'http://localhost:4321');
export const IS_PROD = (process.env.SITE_ENV || 'development') === 'production';
export const DATA_DIR = path.resolve(process.env.DATA_DIR || './data');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

/** Site içi yol → mutlak URL (canonical, sitemap, schema). */
export function abs(p = '/'): string {
  if (/^https?:\/\//.test(p)) return p;
  const clean = ('/' + p.replace(/^\/+/, '')).replace(/\/+$/, '');
  return clean === '' ? SITE_URL + '/' : SITE_URL + clean;
}
