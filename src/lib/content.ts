/* İçerik koleksiyonları: ayarlar, sayfalar, yazılar, medya, mesajlar. */
import crypto from 'node:crypto';
import { readJson, writeJson } from './db';
import type { ConsentRecord, MediaItem, Message, Page, Post, Settings } from './types';
import { seedPages, seedPosts, seedSettings } from './seed';

export const uid = (n = 8) => crypto.randomBytes(n).toString('base64url').slice(0, n);
const now = () => new Date().toISOString();

export function deepMerge<T>(base: T, over: unknown): T {
  if (Array.isArray(base) || typeof base !== 'object' || base === null) return (over ?? base) as T;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  if (over && typeof over === 'object') {
    for (const [k, v] of Object.entries(over)) out[k] = k in out ? deepMerge(out[k], v) : v;
  }
  return out as T;
}

const TR: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export function slugify(s: string): string {
  return s
    .toLocaleLowerCase('tr')
    .split('')
    .map((c) => TR[c] ?? c)
    .join('')
    .normalize('NFKD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9/]+/g, '-')
    .replace(/\/+/g, '/')
    .replace(/(^[-/]+|[-/]+$)/g, '')
    .replace(/-+/g, '-');
}

/* ---------- Ayarlar ---------- */
export const getSettings = () => readJson<Settings>('settings', seedSettings, (v) => deepMerge(seedSettings(), v));
export const saveSettings = (s: Settings) => writeJson('settings', deepMerge(seedSettings(), s));

/* ---------- Sayfalar ---------- */
export const getPages = () => readJson<Page[]>('pages', seedPages);
export const getPage = (id: string) => getPages().find((p) => p.id === id);
export const getPageBySlug = (slug: string, includeDrafts = false) =>
  getPages().find((p) => p.slug === slug && (includeDrafts || p.status === 'published'));
export const publishedPages = () => getPages().filter((p) => p.status === 'published');
export const servicePages = () =>
  publishedPages()
    .filter((p) => p.kind === 'service')
    .sort((a, b) => a.nav.order - b.nav.order || a.title.localeCompare(b.title, 'tr'));

export const RESERVED = ['yonetim', 'api', 'media', 'blog', 'sitemap.xml', 'robots.txt', 'llms.txt', 'fonts', '_astro', 'manifest.webmanifest', 'favicon.svg', 'icons'];

export function validateSlug(slug: string, kind: 'page' | 'post', selfId?: string): string | null {
  if (slug && !/^[a-z0-9]+(?:[-/][a-z0-9]+)*$/.test(slug)) return 'Adres yalnızca küçük harf, rakam, "-" ve "/" içerebilir.';
  if (kind === 'page' && RESERVED.includes(slug.split('/')[0])) return `"${slug}" adresi sistem tarafından kullanılıyor.`;
  if (kind === 'post' && !slug) return 'Yazı adresi boş olamaz.';
  const list: { id: string; slug: string }[] = kind === 'page' ? getPages() : getPosts();
  if (list.some((x) => x.slug === slug && x.id !== selfId)) return 'Bu adres başka bir içerikte kullanılıyor.';
  return null;
}

function upsert<T extends { id: string; createdAt: string; updatedAt: string }>(list: T[], input: T): [T[], T] {
  const items = [...list];
  const i = items.findIndex((p) => p.id === input.id);
  const item = { ...input, updatedAt: now(), createdAt: input.createdAt || now() };
  if (i >= 0) items[i] = item;
  else items.push(item);
  return [items, item];
}

export function upsertPage(input: Page): Page {
  const [all, page] = upsert(getPages(), input);
  writeJson('pages', all);
  return page;
}
export const deletePage = (id: string) => writeJson('pages', getPages().filter((p) => p.id !== id));

/* ---------- Yazılar ---------- */
export const getPosts = () => readJson<Post[]>('posts', seedPosts);
export const getPost = (id: string) => getPosts().find((p) => p.id === id);
export const publishedPosts = () =>
  getPosts()
    .filter((p) => p.status === 'published' && new Date(p.publishedAt) <= new Date())
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
export const getPostBySlug = (slug: string, includeDrafts = false) =>
  (includeDrafts ? getPosts() : publishedPosts()).find((p) => p.slug === slug);
export function upsertPost(input: Post): Post {
  const [all, post] = upsert(getPosts(), input);
  writeJson('posts', all);
  return post;
}
export const deletePost = (id: string) => writeJson('posts', getPosts().filter((p) => p.id !== id));

/* ---------- Medya ---------- */
export const getMedia = () => readJson<MediaItem[]>('media', () => []);
export const getMediaItem = (id?: string | null) => (id ? getMedia().find((m) => m.id === id) : undefined);
export const addMedia = (item: MediaItem) => writeJson('media', [item, ...getMedia()]);
export const updateMedia = (id: string, patch: Partial<MediaItem>) =>
  writeJson('media', getMedia().map((m) => (m.id === id ? { ...m, ...patch, id } : m)));
export const removeMedia = (id: string) => writeJson('media', getMedia().filter((m) => m.id !== id));

/* ---------- Mesajlar (önbelleği etkilemez, yedeklenmez) ---------- */
const msgOpts = { backup: false, invalidate: false };
export const getMessages = () => readJson<Message[]>('messages', () => []);
export const getConsents = () => readJson<ConsentRecord[]>('consents', () => []);

/** Onaylanan aydınlatma metinlerinin tam hâli; özet (hash) → metin. Sayfa sonradan değişse de ispat için kalır. */
type NoticeArchive = Record<string, { archivedAt: string; updatedAt: string; title: string; blocks: unknown }>;
const getNoticeArchive = () => readJson<NoticeArchive>('consent-notices', () => ({}));
export function archiveNotice(page: Page | undefined): string {
  if (!page) return '';
  const content = { title: page.title, blocks: page.blocks };
  const hash = crypto.createHash('sha256').update(JSON.stringify(content)).digest('hex').slice(0, 16);
  const arc = getNoticeArchive();
  if (!arc[hash]) writeJson('consent-notices', { ...arc, [hash]: { archivedAt: now(), updatedAt: page.updatedAt, ...content } }, msgOpts);
  return hash;
}

/** Mesajı ve ayrı bir onay kaydını yazar. Onay kaydı mesaj silinince silinmez (ispat için). */
export function addMessage(m: Omit<Message, 'id' | 'createdAt' | 'read'>) {
  const id = uid(10);
  writeJson('messages', [{ ...m, id, createdAt: now(), read: false }, ...getMessages()].slice(0, 2000), msgOpts);
  if (m.consent) {
    const rec: ConsentRecord = { id: uid(10), messageId: id, name: m.name, phone: m.phone, ...m.consent };
    writeJson('consents', [rec, ...getConsents()].slice(0, 20000), msgOpts);
  }
}
export const setMessageRead = (id: string, read: boolean) =>
  writeJson('messages', getMessages().map((m) => (m.id === id ? { ...m, read } : m)), msgOpts);
export const deleteMessage = (id: string) => writeJson('messages', getMessages().filter((m) => m.id !== id), msgOpts);
