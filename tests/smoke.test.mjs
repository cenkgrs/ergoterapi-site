/*
 * Duman testleri: derlenmiş sunucuyu (dist/) geçici bir veri klasörüyle başlatır ve
 * canlıya çıkmadan önce kırılmaması gerekenleri kontrol eder.
 *
 *   npm run build && npm test
 *
 * Sunucu production modunda çalışır (SITE_ENV=production), istekler localhost'a gider.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';

const ROOT = path.resolve(import.meta.dirname, '..');
const PASSWORD = 'test-sifresi-' + Math.random().toString(36).slice(2);
let server;
let BASE;
let dataDir;
const pages = new Map(); // path -> { status, html }

const freePort = () =>
  new Promise((resolve) => {
    const s = net.createServer();
    s.listen(0, () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });

const get = (p, init = {}) => fetch(BASE + p, { redirect: 'manual', ...init });

async function page(p) {
  if (!pages.has(p)) {
    const r = await get(p);
    pages.set(p, { status: r.status, html: await r.text(), headers: r.headers });
  }
  return pages.get(p);
}

before(async () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'dist/server/entry.mjs')), 'Önce "npm run build" çalıştırın.');
  dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg-test-'));
  const port = await freePort();
  BASE = `http://localhost:${port}`;
  server = spawn(process.execPath, ['dist/server/entry.mjs'], {
    cwd: ROOT,
    env: { ...process.env, HOST: '127.0.0.1', PORT: String(port), DATA_DIR: dataDir, SITE_ENV: 'production', ADMIN_PASSWORD: PASSWORD, NODE_ENV: 'production' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  server.stdout.on('data', (d) => (log += d));
  server.stderr.on('data', (d) => (log += d));
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(BASE + '/robots.txt');
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('Sunucu açılmadı:\n' + log);
});

after(() => {
  server?.kill();
  if (dataDir) fs.rmSync(dataDir, { recursive: true, force: true });
});

/* ---------- yardımcılar ---------- */
const attr = (html, re) => html.match(re)?.[1];
const metaContent = (html, name) => attr(html, new RegExp(`<meta[^>]+(?:name|property)="${name}"[^>]+content="([^"]*)"`, 'i'));
const canonical = (html) => attr(html, /<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i);
const jsonLd = (html) => [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const internalLinks = (html) =>
  [...html.matchAll(/<a\s[^>]*href="([^"#?]*)[^"]*"/g)]
    .map((m) => m[1])
    .filter((h) => h.startsWith('/') && !h.startsWith('//'));
const visibleText = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ');

async function sitemapPaths() {
  const xml = await (await get('/sitemap.xml')).text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.length >= 10, `sitemap çok kısa (${locs.length})`);
  return locs.map((u) => new URL(u).pathname);
}

/* ---------- testler ---------- */

test('içerik güncellemeleri (content-updates) eksiksiz uygulanıyor', async () => {
  await page('/');
  const dir = path.join(ROOT, 'content-updates');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')) : [];
  const ids = files.map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).id);
  assert.equal(new Set(ids).size, ids.length, 'content-updates içinde tekrar eden id var');
  if (!ids.length) return;
  const applied = JSON.parse(fs.readFileSync(path.join(dataDir, 'applied-updates.json'), 'utf8')).map((a) => a.id);
  for (const id of ids) assert.ok(applied.includes(id), `Güncelleme uygulanamadı: ${id} (sunucu logunu kontrol edin)`);
});

test('sitemap’teki tüm sayfalar 200 ve temel SEO etiketleri tam', async () => {
  const titles = new Map();
  const images = new Set();
  for (const p of await sitemapPaths()) {
    const { status, html } = await page(p);
    assert.equal(status, 200, `${p} → ${status}`);
    const title = attr(html, /<title>([^<]*)<\/title>/);
    assert.ok(title && title.length >= 10, `${p}: <title> eksik`);
    assert.ok(!titles.has(title), `${p}: başlık ${titles.get(title)} ile aynı`);
    titles.set(title, p);
    const desc = metaContent(html, 'description');
    assert.ok(desc && desc.length >= 50 && desc.length <= 170, `${p}: meta açıklama uzunluğu ${desc?.length}`);
    const canon = canonical(html);
    assert.ok(canon, `${p}: canonical eksik`);
    assert.equal(new URL(canon).pathname, p, `${p}: canonical farklı yolu gösteriyor (${canon})`);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${p}: tam olarak bir <h1> olmalı`);
    assert.match(html, /<html lang="tr"/, `${p}: lang="tr" eksik`);
    assert.ok(metaContent(html, 'og:title'), `${p}: og:title eksik`);
    const ogImage = metaContent(html, 'og:image');
    assert.match(ogImage || '', /^https:\/\//, `${p}: og:image eksik veya mutlak değil (WhatsApp/Instagram önizlemesi)`);
    images.add(new URL(ogImage).pathname);
    assert.doesNotMatch(metaContent(html, 'robots') || '', /noindex/, `${p}: production’da noindex olmamalı`);
  }
  for (const img of images) {
    const r = await get(img);
    assert.equal(r.status, 200, `paylaşım görseli açılmıyor: ${img}`);
    assert.match(r.headers.get('content-type') || '', /^image\//, `${img}: görsel değil`);
  }
});

test('JSON-LD geçerli ve gerçek olmayan iddia içermiyor', async () => {
  for (const p of await sitemapPaths()) {
    const { html } = await page(p);
    const blocks = jsonLd(html);
    assert.ok(blocks.length >= 1, `${p}: JSON-LD yok`);
    const raw = JSON.stringify(blocks);
    assert.ok(raw.includes('"@id"'), `${p}: @graph düğümleri eksik`);
    // Panelde "incelendi" işaretlenmediyse inceleme iddiası olmamalı
    assert.ok(!raw.includes('reviewedBy'), `${p}: işaretlenmemiş mesleki inceleme (reviewedBy) var`);
    for (const bad of ['aggregateRating', '"review"', 'ratingValue', 'priceRange']) assert.ok(!raw.includes(bad), `${p}: schema’da ${bad} olmamalı`);
  }
});

test('kırık iç bağlantı yok', async () => {
  const seen = new Set();
  const queue = ['/', ...(await sitemapPaths())];
  const broken = [];
  while (queue.length) {
    const p = queue.shift();
    if (seen.has(p)) continue;
    seen.add(p);
    if (/^\/(media|fonts|_astro|icons)\//.test(p) || /\.(xml|txt|webmanifest|svg|png|ico)$/.test(p)) {
      const r = await get(p, { method: 'HEAD' });
      if (r.status >= 400) broken.push(`${p} → ${r.status}`);
      continue;
    }
    const { status, html } = await page(p);
    if (status !== 200) {
      broken.push(`${p} → ${status}`);
      continue;
    }
    for (const l of internalLinks(html)) if (!seen.has(l)) queue.push(l);
  }
  assert.deepEqual(broken, [], 'Kırık bağlantılar:\n' + broken.join('\n'));
  assert.ok(seen.size > 15);
});

test('yönlendirmeler ve durum kodları', async () => {
  let r = await get('/hakkimda/');
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('location'), '/hakkimda');
  r = await get('/boyle-bir-sayfa-yok');
  assert.equal(r.status, 404);
  assert.match(await r.text(), /noindex/);
  r = await get('/yonetim');
  assert.equal(r.status, 302);
  assert.match(r.headers.get('location') || '', /\/yonetim\/giris/);
  r = await get('/api/admin/pages');
  assert.ok([302, 401, 403].includes(r.status), `/api/admin/pages korumasız: ${r.status}`);
});

test('robots.txt, sitemap, llms.txt, rss', async () => {
  const robots = await (await get('/robots.txt')).text();
  const groups = robots.split(/\n\s*\n/);
  for (const ua of ['*', 'Googlebot', 'Bingbot']) {
    const g = groups.find((x) => x.split('\n').includes(`User-agent: ${ua}`));
    assert.ok(g, `robots.txt: ${ua} grubu yok`);
    assert.doesNotMatch(g, /^Disallow: \/\s*$/m, `robots.txt: ${ua} için site kapalı`);
  }
  assert.match(robots, /Sitemap: https?:\/\/[^\s]+\/sitemap\.xml/);
  for (const p of ['/llms.txt', '/blog/rss.xml', '/manifest.webmanifest']) assert.equal((await get(p)).status, 200, p);
});

test('güvenlik başlıkları', async () => {
  const { headers } = await page('/');
  for (const h of ['content-security-policy', 'x-content-type-options', 'referrer-policy', 'x-frame-options']) assert.ok(headers.get(h), `${h} eksik`);
  const login = await get('/yonetim/giris');
  assert.match(login.headers.get('x-robots-tag') || '', /noindex/);
});

test('panel girişi: yanlış şifre reddedilir, ADMIN_PASSWORD ile giriş yapılır', async () => {
  const form = (pw) => ({ method: 'POST', headers: { Origin: BASE, 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ password: pw }) });
  let r = await get('/yonetim/giris', form('yanlis-sifre'));
  assert.equal(r.status, 200);
  assert.match(await r.text(), /Şifre hatalı/);
  r = await get('/yonetim/giris', form(PASSWORD));
  assert.equal(r.status, 302);
  assert.equal(r.headers.get('location'), '/yonetim');
  const cookie = (r.headers.get('set-cookie') || '').split(';')[0];
  assert.match(cookie, /^sg_admin=/);
  r = await get('/yonetim', { headers: { cookie } });
  assert.equal(r.status, 200);
});

test('mevzuat: yasaklı tanıtım dili ve uydurma bilgi yok', async () => {
  const banned = [
    [/\ben iyi\b/i, '"en iyi" üstünlük ifadesi'],
    [/garanti/i, 'sonuç garantisi'],
    [/%\s?100|yüzde yüz/i, 'kesin sonuç vaadi'],
    [/\d+\s?(TL|₺)|₺\s?\d/, 'fiyat bilgisi'],
    [/kampanyal[ıi]|indirimli/i, 'kampanya/indirim'],
    [/veli yorum|hasta yorum|★|başarı hikaye/i, 'yorum / başarı hikâyesi'],
    [/online (ergo)?terapi hizmet|uzaktan terapi hizmeti veriyor/i, 'izinsiz uzaktan hizmet tanıtımı'],
    [/şubemiz|şubeleri/i, 'şube iddiası'],
  ];
  const hits = [];
  for (const p of await sitemapPaths()) {
    const text = visibleText((await page(p)).html);
    for (const [re, why] of banned) {
      const m = text.match(re);
      if (m) hits.push(`${p}: ${why} → "${text.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ').trim()}"`);
    }
  }
  assert.deepEqual(hits, [], hits.join('\n'));
});

test('WhatsApp bağlantıları sağlık bilgisi içermiyor', async () => {
  for (const p of await sitemapPaths()) {
    const { html } = await page(p);
    for (const m of html.matchAll(/href="(https:\/\/wa\.me\/[^"]*)"/g)) {
      const text = decodeURIComponent(new URL(m[1].replace(/&amp;/g, '&')).searchParams.get('text') || '');
      assert.doesNotMatch(text, /otizm|dehb|tanı|rapor|teşhis/i, `${p}: WhatsApp mesajında sağlık bilgisi`);
    }
  }
});

test('iletişim formu: aydınlatma onayı zorunlu, onay kaydı ve onaylanan metin saklanıyor', async () => {
  const html = await (await get('/iletisim')).text();
  assert.match(html, /name="kvkk"[^>]*required/, 'formda aydınlatma onay kutusu yok');
  const kvkkHtml = await (await get('/kvkk')).text();
  assert.match(kvkkHtml, /yurt dışına aktarılmış olur/, 'aydınlatma metninde yurt dışı aktarım bölümü yok');
  const post = (extra) => get('/api/contact', {
    method: 'POST',
    headers: { Origin: BASE, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ name: 'Test Veli', phone: '0555 000 00 00', message: 'Deneme', page: '/iletisim', ...extra }),
  });
  assert.equal((await post({})).status, 400, 'onaysız form kabul edildi');
  assert.equal((await post({ kvkk: '1' })).status, 200);
  const consents = JSON.parse(fs.readFileSync(path.join(dataDir, 'consents.json'), 'utf8'));
  assert.equal(consents.length, 1);
  const c = consents[0];
  assert.equal(c.name, 'Test Veli');
  assert.ok(c.at && c.ip && c.kvkkVersion && c.messageId && c.kvkkHash);
  const notices = JSON.parse(fs.readFileSync(path.join(dataDir, 'consent-notices.json'), 'utf8'));
  assert.match(JSON.stringify(notices[c.kvkkHash]), /yurt dışına aktarılmış olur/, 'onaylanan metin arşivlenmemiş');
});

test('favicon.ico var (tarayıcılar ve arama motorları otomatik ister)', async () => {
  const r = await get('/favicon.ico');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type') || '', /icon|image/);
});

test('tarih yalnızca blog yazılarında (sayfalarda arama sonucunda "x saat önce" çıkmasın)', async () => {
  for (const p of ['/', '/hizmetler', '/hakkimda', '/sss']) {
    const { status, html } = await page(p);
    assert.equal(status, 200, p);
    assert.doesNotMatch(html, /"date(Published|Modified)"|<time\b|og:updated_time|Son güncelleme/, p);
  }
  const { status, html } = await page('/blog/duyu-butunleme-bozuklugu-belirtileri');
  assert.equal(status, 200);
  assert.match(html, /"datePublished"/);
  assert.match(html, /<time\b/);
});
