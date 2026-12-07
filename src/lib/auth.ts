/*
 * Tek kullanıcılı panel girişi: scrypt ile hashlenmiş şifre + HMAC imzalı oturum çerezi.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { AstroCookies } from 'astro';
import { DATA_DIR, IS_PROD } from './env';

const AUTH_FILE = path.join(DATA_DIR, 'auth.json');
export const COOKIE = 'sg_admin';
const SESSION_HOURS = 12;

type AuthData = { hash: string; salt: string; secret: string; envFp?: string; envSalt?: string };

const newSecret = () => crypto.randomBytes(32).toString('hex');
const envFingerprint = (pw: string, salt: string) => crypto.scryptSync('env:' + pw, salt, 32).toString('hex');
let envSynced = false;

/*
 * ADMIN_PASSWORD ortam değişkeni değiştiğinde (ilk kurulum, CI/CD sırrı güncellendiğinde)
 * şifre yeniden uygulanır. Panelden değiştirilen şifre, değişken aynı kaldıkça korunur.
 */
function readAuth(): AuthData {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  // CI/CD şifreyi base64 olarak iletir; böylece her karakter ($, #, tırnak, boşluk…) güvenle taşınır.
  const b64 = process.env.ADMIN_PASSWORD_B64 || '';
  const envPw = b64 ? Buffer.from(b64, 'base64').toString('utf8') : process.env.ADMIN_PASSWORD || '';
  let data: AuthData | null = fs.existsSync(AUTH_FILE) ? JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8')) : null;
  if (data && (envSynced || !envPw)) return data;
  envSynced = true;
  if (data && envPw && data.envSalt && data.envFp === envFingerprint(envPw, data.envSalt)) return data;
  const envSalt = crypto.randomBytes(16).toString('hex');
  const fresh: AuthData = {
    ...hashPassword(envPw || crypto.randomBytes(24).toString('hex')),
    secret: newSecret(),
    ...(envPw ? { envSalt, envFp: envFingerprint(envPw, envSalt) } : {}),
  };
  fs.writeFileSync(AUTH_FILE, JSON.stringify(fresh), { mode: 0o600 });
  if (envPw) console.info('[panel] ADMIN_PASSWORD uygulandı.');
  else console.warn('[panel] ADMIN_PASSWORD tanımlı değil. Şifre belirlemek için: npm run set-password');
  return fresh;
}

export function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
  return { hash, salt };
}

export function setPassword(pw: string) {
  const cur = readAuth();
  fs.writeFileSync(AUTH_FILE, JSON.stringify({ ...cur, ...hashPassword(pw), secret: newSecret() }), { mode: 0o600 });
}

export function checkPassword(pw: string): boolean {
  const { hash, salt } = readAuth();
  const test = crypto.scryptSync(pw, salt, 64);
  return crypto.timingSafeEqual(test, Buffer.from(hash, 'hex'));
}

function sign(payload: string) {
  return crypto.createHmac('sha256', readAuth().secret).update(payload).digest('base64url');
}

export function createSession(cookies: AstroCookies) {
  const exp = Date.now() + SESSION_HOURS * 3600_000;
  const payload = `${exp}.${crypto.randomBytes(8).toString('hex')}`;
  cookies.set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: 'strict',
    secure: IS_PROD,
    path: '/',
    maxAge: SESSION_HOURS * 3600,
  });
}

export function isAuthed(cookies: AstroCookies): boolean {
  const v = cookies.get(COOKIE)?.value;
  if (!v) return false;
  const i = v.lastIndexOf('.');
  const payload = v.slice(0, i);
  const sig = v.slice(i + 1);
  const expected = sign(payload);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  return Number(payload.split('.')[0]) > Date.now();
}

export function destroySession(cookies: AstroCookies) {
  cookies.delete(COOKIE, { path: '/' });
}

/* Basit, bellek içi deneme sınırlayıcı (giriş ve iletişim formu için) */
const hits = new Map<string, number[]>();
export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const t = Date.now();
  const arr = (hits.get(key) || []).filter((x) => t - x < windowMs);
  arr.push(t);
  hits.set(key, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length <= max;
}
