/*
 * Görsel işleme: yüklenen her görsel AVIF + WebP olarak birden fazla genişlikte
 * üretilir. Dosya adları SEO dostudur: /media/<anlamli-ad>-<id>-<genislik>.<uzanti>
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { UPLOAD_DIR } from './env';
import { addMedia, getMedia, removeMedia, slugify, uid } from './content';
import type { MediaItem } from './types';

const WIDTHS = [400, 800, 1200, 1600, 2000];
const FORMATS = ['avif', 'webp'] as const;
const MAX_INPUT = 20 * 1024 * 1024;

export const fileName = (id: string, w: number, ext: string) => `${id}-${w}.${ext}`;

export async function processUpload(buf: Buffer, originalName: string, alt = ''): Promise<MediaItem> {
  if (buf.length > MAX_INPUT) throw new Error('Görsel 20 MB’tan büyük olamaz.');
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const base = slugify(originalName.replace(/\.[a-z0-9]+$/i, '')).replace(/\//g, '-').slice(0, 60) || 'gorsel';
  const id = `${base}-${uid(5).toLowerCase().replace(/[^a-z0-9]/g, 'x')}`;

  const img = sharp(buf, { failOn: 'error' }).rotate();
  const meta = await img.metadata();
  if (!meta.width || !meta.height) throw new Error('Görsel okunamadı.');
  // rotate() sonrası EXIF yönü uygulanmış boyutlar
  const swap = (meta.orientation ?? 1) >= 5;
  const width = swap ? meta.height : meta.width;
  const height = swap ? meta.width : meta.height;

  const widths = WIDTHS.filter((w) => w < width);
  widths.push(Math.min(width, WIDTHS.at(-1)!));
  const uniq = [...new Set(widths)].sort((a, b) => a - b);

  for (const w of uniq) {
    const resized = img.clone().resize({ width: w, withoutEnlargement: true });
    await resized.clone().avif({ quality: 55, effort: 4 }).toFile(path.join(UPLOAD_DIR, fileName(id, w, 'avif')));
    await resized.clone().webp({ quality: 78 }).toFile(path.join(UPLOAD_DIR, fileName(id, w, 'webp')));
  }
  // Panel önizlemesi için küçük görsel
  await img.clone().resize({ width: 400, height: 400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 70 }).toFile(path.join(UPLOAD_DIR, `${id}-thumb.webp`));
  // Sosyal paylaşım (Instagram/WhatsApp/Facebook) için 1200×630 JPEG
  await img.clone().resize(1200, 630, { fit: 'cover', position: sharp.strategy.attention }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(UPLOAD_DIR, `${id}-og.jpg`));
  const { dominant } = await img.clone().stats();
  const color = `#${[dominant.r, dominant.g, dominant.b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
  const size = uniq.reduce((s, w) => s + fs.statSync(path.join(UPLOAD_DIR, fileName(id, w, 'webp'))).size, 0);

  const item: MediaItem = {
    id,
    name: originalName,
    alt,
    width,
    height,
    widths: uniq,
    formats: [...FORMATS],
    color,
    size,
    createdAt: new Date().toISOString(),
  };
  addMedia(item);
  return item;
}

export function deleteMediaFiles(id: string) {
  const item = getMedia().find((m) => m.id === id);
  if (!item) return;
  for (const w of item.widths) for (const f of item.formats) fs.rmSync(path.join(UPLOAD_DIR, fileName(id, w, f)), { force: true });
  for (const extra of ['og.jpg', 'thumb.webp']) fs.rmSync(path.join(UPLOAD_DIR, `${id}-${extra}`), { force: true });
  removeMedia(id);
}

export const ogUrl = (item: MediaItem) => `/media/${item.id}-og.jpg`;

/** En yakın genişlik (OG görseli, schema vb. için tek URL). */
export function mediaUrl(item: MediaItem, target = 1200, ext = 'webp') {
  const w = item.widths.find((x) => x >= target) ?? item.widths.at(-1)!;
  return { url: `/media/${fileName(item.id, w, ext)}`, width: w, height: Math.round((item.height / item.width) * w) };
}
