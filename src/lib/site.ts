/* Site genelinde kullanılan yardımcılar: bağlantılar, menü, breadcrumb, telefon. */
import type { Page, Settings } from './types';
import { getPageBySlug, publishedPages } from './content';

export const digits = (s: string) => s.replace(/[^\d+]/g, '');

export function telHref(phone: string) {
  return phone ? `tel:${digits(phone)}` : '';
}

export function waHref(s: Settings) {
  const n = digits(s.business.whatsapp || s.business.phone).replace(/^\+/, '');
  if (!n) return '';
  const text = s.business.whatsappMessage ? `?text=${encodeURIComponent(s.business.whatsappMessage)}` : '';
  return `https://wa.me/${n}${text}`;
}

/** Panelde yazılan bağlantıyı gerçek adrese çevirir ("whatsapp", "telefon" kısayolları). */
export function resolveHref(href: string | undefined, s: Settings): string {
  const h = (href || '').trim();
  if (!h) return '';
  if (h === 'whatsapp') return waHref(s) || '/iletisim';
  if (h === 'telefon' || h === 'phone') return telHref(s.business.phone) || '/iletisim';
  return h;
}

/** Ölçüm için bağlantı türü (GA4 olay adı). */
export function trackKind(href: string): string | undefined {
  if (href.startsWith('https://wa.me')) return 'whatsapp_click';
  if (href.startsWith('tel:')) return 'phone_click';
  if (href.startsWith('mailto:')) return 'email_click';
  return undefined;
}

export const pagePath = (slug: string) => (slug ? `/${slug}` : '/');

export function navItems() {
  return publishedPages()
    .filter((p) => p.nav.show)
    .sort((a, b) => a.nav.order - b.nav.order)
    .map((p) => ({ href: pagePath(p.slug), label: p.nav.label || p.title }));
}

export type Crumb = { name: string; path: string };

export function crumbsForPage(p: Page): Crumb[] {
  if (!p.slug) return [];
  const out: Crumb[] = [{ name: 'Ana Sayfa', path: '/' }];
  const parts = p.slug.split('/');
  for (let i = 1; i < parts.length; i++) {
    const s = parts.slice(0, i).join('/');
    const parent = getPageBySlug(s);
    if (parent) out.push({ name: parent.nav.label || parent.title, path: pagePath(s) });
  }
  out.push({ name: p.title, path: pagePath(p.slug) });
  return out;
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' });
}

export function fullAddress(s: Settings) {
  const b = s.business;
  return [b.street, [b.postalCode, b.district].filter(Boolean).join(' '), b.city].filter(Boolean).join(', ');
}
