/*
 * Git ile içerik güncelleme.
 *
 * content-updates/*.json dosyaları uygulama açılışında ad sırasıyla okunur ve her biri
 * yalnızca BİR KEZ uygulanır (uygulananlar data/applied-updates.json içinde tutulur).
 * Böylece yeni metinler commit + deploy ile canlıya çıkar; sonrasında panelden yapılan
 * düzenlemeler bir sonraki deploy'da ezilmez.
 *
 * Dosya biçimi (tüm alanlar opsiyonel, "id" hariç):
 * {
 *   "id": "2026-12-15-hizmet-metinleri",
 *   "description": "Hizmet sayfaları 2. bölüm",
 *   "settings": { "business": { "phone": "+90 ..." } },          // derin birleştirme
 *   "pages": [ { "id": "hizmetler-duyu-butunleme", "blocks": [...] } ], // var olan sayfaya alan bazında yazılır, yoksa oluşturulur
 *   "posts": [ { "id": "yazi-adresi", "title": "...", ... } ],
 *   "remove": { "pages": ["eski-sayfa-id"], "posts": ["eski-yazi-id"] },
 *   "replaceText": [ { "page": "sss", "find": "eski cümle", "replace": "yeni cümle" } ]
 * }
 *
 * replaceText: sayfa/yazının yalnızca ilgili metnini değiştirir, panelden yapılan diğer
 * düzenlemelere dokunmaz. Metin bulunamazsa (ör. panelden zaten değiştirilmişse) uyarı
 * yazılır ve güncelleme yine uygulanmış sayılır.
 */
import fs from 'node:fs';
import path from 'node:path';
import { readJson, writeJson } from './db';
import { deepMerge, getPages, getPosts, getSettings, saveSettings, uid } from './content';
import type { BlockBase, Page, Post } from './types';

export const UPDATES_DIR = path.resolve(process.env.CONTENT_UPDATES_DIR || 'content-updates');

type Patch<T> = Partial<T> & { id: string };
export interface ContentUpdate {
  id: string;
  description?: string;
  settings?: Record<string, unknown>;
  pages?: Patch<Page>[];
  posts?: Patch<Post>[];
  remove?: { pages?: string[]; posts?: string[] };
  replaceText?: { page?: string; post?: string; find: string; replace: string }[];
}

/** Nesne içindeki tüm metin alanlarında find → replace; kaç yerde değiştiğini döndürür. */
function replaceDeep<T>(value: T, find: string, replace: string, hits = { n: 0 }): T {
  if (typeof value === 'string') {
    if (!value.includes(find)) return value;
    hits.n += value.split(find).length - 1;
    return value.split(find).join(replace) as T;
  }
  if (Array.isArray(value)) return value.map((v) => replaceDeep(v, find, replace, hits)) as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = k === 'id' || k === '_id' || k === 'slug' ? v : replaceDeep(v, find, replace, hits);
    return out as T;
  }
  return value;
}

function applyReplacements(list: NonNullable<ContentUpdate['replaceText']>, at: string) {
  let pages = getPages();
  let posts = getPosts();
  let pagesChanged = false;
  let postsChanged = false;
  for (const r of list) {
    if (!r.find) throw new Error('replaceText: "find" boş olamaz');
    const hits = { n: 0 };
    if (r.page) {
      pages = pages.map((p) => (p.id === r.page ? { ...replaceDeep(p, r.find, r.replace, hits), updatedAt: at } : p));
      pagesChanged ||= hits.n > 0;
    } else if (r.post) {
      posts = posts.map((p) => (p.id === r.post ? { ...replaceDeep(p, r.find, r.replace, hits), updatedAt: at } : p));
      postsChanged ||= hits.n > 0;
    } else throw new Error('replaceText: "page" veya "post" gerekli');
    if (!hits.n) console.warn(`[icerik] Metin bulunamadı (${r.page || r.post}): "${r.find.slice(0, 60)}"`);
  }
  if (pagesChanged) writeJson('pages', pages);
  if (postsChanged) writeJson('posts', posts);
}

const withIds = (blocks?: BlockBase[]) => blocks?.map((b) => ({ ...b, _id: b._id || `u${uid(6)}` }));

function applyPages(patches: Patch<Page>[], removeIds: string[], at: string) {
  const pages = getPages().filter((p) => !removeIds.includes(p.id));
  for (const raw of patches) {
    const patch = { ...raw, ...(raw.blocks ? { blocks: withIds(raw.blocks) } : {}) } as Patch<Page>;
    const i = pages.findIndex((p) => p.id === patch.id);
    if (i >= 0) {
      pages[i] = { ...pages[i], ...patch, id: pages[i].id, createdAt: pages[i].createdAt, updatedAt: at };
    } else {
      if (patch.slug === undefined || !patch.title) throw new Error(`Yeni sayfa için slug ve title gerekli: ${patch.id}`);
      pages.push({
        kind: 'page',
        schemaType: 'WebPage',
        status: 'published',
        seo: {},
        nav: { show: false, order: 50 },
        blocks: [],
        ...patch,
        createdAt: at,
        updatedAt: at,
      } as Page);
    }
  }
  return pages;
}

function applyPosts(patches: Patch<Post>[], removeIds: string[], at: string) {
  const posts = getPosts().filter((p) => !removeIds.includes(p.id));
  for (const patch of patches) {
    const i = posts.findIndex((p) => p.id === patch.id);
    if (i >= 0) {
      posts[i] = { ...posts[i], ...patch, id: posts[i].id, createdAt: posts[i].createdAt, updatedAt: at };
    } else {
      if (!patch.slug || !patch.title) throw new Error(`Yeni yazı için slug ve title gerekli: ${patch.id}`);
      posts.push({
        excerpt: '',
        cover: null,
        body: '',
        faq: [],
        status: 'published',
        seo: {},
        publishedAt: at,
        ...patch,
        createdAt: at,
        updatedAt: at,
      } as Post);
    }
  }
  return posts;
}

export function readUpdates(dir = UPDATES_DIR): ContentUpdate[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => {
      const u = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as ContentUpdate;
      if (!u.id) throw new Error(`content-updates/${f}: "id" alanı eksik`);
      return u;
    });
}

let done = false;

/** Uygulanmamış güncellemeleri uygular. Uygulama başına bir kez çalışır. */
export function applyContentUpdates() {
  if (done) return;
  done = true;
  const applied = readJson<{ id: string; at: string }[]>('applied-updates', () => []);
  const seen = new Set(applied.map((a) => a.id));
  for (const u of readUpdates()) {
    if (seen.has(u.id)) continue;
    const at = new Date().toISOString();
    try {
      if (u.settings) saveSettings(deepMerge(getSettings(), u.settings));
      if (u.pages?.length || u.remove?.pages?.length) writeJson('pages', applyPages(u.pages || [], u.remove?.pages || [], at));
      if (u.posts?.length || u.remove?.posts?.length) writeJson('posts', applyPosts(u.posts || [], u.remove?.posts || [], at));
      if (u.replaceText?.length) applyReplacements(u.replaceText, at);
      applied.push({ id: u.id, at });
      writeJson('applied-updates', applied, { backup: false, invalidate: false });
      console.info(`[icerik] Güncelleme uygulandı: ${u.id}${u.description ? ` (${u.description})` : ''}`);
    } catch (e) {
      console.error(`[icerik] Güncelleme uygulanamadı: ${u.id}`, e);
      break; // sıralı uygulama: hatalı dosyadan sonrakiler beklesin
    }
  }
}
