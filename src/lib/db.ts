/*
 * Dosya tabanlı içerik deposu (JSON). Tek editörlü bir site için veritabanından
 * daha basit ve taşınabilir: DATA_DIR klasörünü yedeklemek yeterli.
 * Her kayıtta önceki sürüm data/backups altına kopyalanır (son 40 sürüm).
 */
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR, UPLOAD_DIR } from './env';
import { invalidateCache } from './cache';

const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const KEEP = 40;
const mem = new Map<string, unknown>();

const fileOf = (key: string) => path.join(DATA_DIR, `${key}.json`);

function ensureDirs() {
  for (const d of [DATA_DIR, UPLOAD_DIR, BACKUP_DIR]) fs.mkdirSync(d, { recursive: true });
}

function writeAtomic(f: string, value: unknown) {
  const tmp = `${f}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2));
  fs.renameSync(tmp, f);
}

function rotateBackups(key: string) {
  const f = fileOf(key);
  if (!fs.existsSync(f)) return;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(f, path.join(BACKUP_DIR, `${key}-${stamp}.json`));
  const list = fs.readdirSync(BACKUP_DIR).filter((n) => n.startsWith(key + '-')).sort();
  const extra = list.slice(0, Math.max(0, list.length - KEEP));
  for (const n of extra) fs.unlinkSync(path.join(BACKUP_DIR, n));
}

export function readJson<T>(key: string, seed: () => T, normalize?: (v: T) => T): T {
  if (mem.has(key)) return mem.get(key) as T;
  ensureDirs();
  const f = fileOf(key);
  let value: T;
  if (fs.existsSync(f)) {
    value = JSON.parse(fs.readFileSync(f, 'utf8')) as T;
    if (normalize) value = normalize(value);
  } else {
    value = seed();
    writeAtomic(f, value);
  }
  mem.set(key, value);
  return value;
}

export function writeJson<T>(key: string, value: T, opts: { backup?: boolean; invalidate?: boolean } = {}) {
  ensureDirs();
  if (opts.backup !== false) rotateBackups(key);
  writeAtomic(fileOf(key), value);
  mem.set(key, value);
  if (opts.invalidate !== false) invalidateCache();
}
