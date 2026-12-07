/*
 * Şema tabanlı içerik editörü. Sayfa, blog yazısı ve site ayarları için
 * src/lib/schema.ts'deki alan tanımlarından formu otomatik üretir.
 */
import { BLOCKS, BLOCK_MAP, PAGE_FIELDS, POST_FIELDS, SETTINGS_FIELDS, defaultsFor, type Field } from '../lib/schema';
import { openMediaPicker, thumbUrl, toast } from './media-client';

type Obj = Record<string, any>;
type Kind = 'page' | 'post' | 'settings';

const root = document.getElementById('editor')!;
const kind = root.dataset.kind as Kind;
const endpoint = root.dataset.endpoint!;
const doc: Obj = JSON.parse(document.getElementById('doc')!.textContent!);
const siteUrl = root.dataset.site || '';
let dirty = false;

/* ---------- yardımcılar ---------- */
function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Obj = {}, ...kids: (Node | string | null | undefined)[]) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else (el as any)[k] = v === true ? true : v;
    if (k === 'for') el.setAttribute('for', v);
  }
  for (const c of kids) if (c != null) el.append(c);
  return el;
}
let seq = 0;
const fid = () => `f${++seq}`;
function markDirty() {
  if (!dirty) {
    dirty = true;
    state.textContent = 'Kaydedilmemiş değişiklikler var';
    state.classList.add('dirty');
  }
  refreshPreviews();
}
const autosize = (t: HTMLTextAreaElement) => {
  t.style.height = 'auto';
  t.style.height = Math.min(t.scrollHeight + 4, 640) + 'px';
};

/* ---------- alan üreticisi ---------- */
function renderFields(fields: Field[], obj: Obj, wrap = h('div', { class: 'fields' })) {
  for (const f of fields) wrap.append(renderField(f, obj));
  return wrap;
}

function renderField(f: Field, obj: Obj): HTMLElement {
  const id = fid();
  const help = f.help ? h('div', { class: 'help' }, f.help) : null;
  const set = (v: unknown) => {
    obj[f.name] = v;
    markDirty();
  };
  switch (f.type) {
    case 'group': {
      obj[f.name] ||= {};
      const fs = h('fieldset', { class: 'group' }, h('legend', {}, f.label));
      fs.append(renderFields(f.fields, obj[f.name]));
      return fs;
    }
    case 'list':
      return renderList(f as Extract<Field, { type: 'list' }>, obj);
    case 'checkbox': {
      const input = h('input', { type: 'checkbox', id, checked: !!obj[f.name], onchange: () => set(input.checked) });
      return h('div', { class: 'f f-check wide' }, h('label', { for: id }, input, f.label), help);
    }
    case 'select': {
      const sel = h('select', { id, onchange: () => set(sel.value) });
      for (const o of f.options) sel.append(h('option', { value: o.value, selected: obj[f.name] === o.value }, o.label));
      if (obj[f.name] == null) obj[f.name] = f.options[0]?.value ?? '';
      return h('div', { class: 'f' }, h('label', { for: id }, f.label), sel, help);
    }
    case 'image':
      return renderImage(f, obj);
    case 'tags': {
      const ta = h('textarea', { id, rows: 3, value: (obj[f.name] || []).join('\n') });
      ta.addEventListener('input', () => set(ta.value.split('\n').map((x) => x.trim()).filter(Boolean)));
      return h('div', { class: 'f wide' }, h('label', { for: id }, f.label), ta, help);
    }
    case 'textarea':
    case 'markdown': {
      const ta = h('textarea', { id, value: obj[f.name] ?? '', placeholder: f.placeholder ?? '' });
      ta.addEventListener('input', () => {
        set(ta.value);
        autosize(ta);
      });
      requestAnimationFrame(() => autosize(ta));
      const counter = countFor(f, ta);
      const label = h('label', { for: id }, f.label, counter);
      const bar = f.type === 'markdown' ? mdToolbar(ta) : null;
      return h('div', { class: `f ${f.type === 'markdown' ? 'f-md' : ''} ${f.wide ? 'wide' : ''}` }, label, bar, ta, f.type === 'markdown' ? h('div', { class: 'help' }, 'Kalın: **metin** · Ara başlık: ### Başlık · Liste: - madde · Bağlantı: [yazı](/adres)') : null, help);
    }
    default: {
      const type = f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text';
      let val = obj[f.name] ?? '';
      if (f.type === 'date' && val) val = String(val).slice(0, 10);
      const input = h('input', { id, type, value: val, placeholder: f.placeholder ?? '' });
      input.addEventListener('input', () => {
        if (f.type === 'number') set(Number(input.value) || 0);
        else if (f.type === 'date') set(input.value ? `${input.value}T09:00:00.000Z` : '');
        else set(input.value);
      });
      const counter = countFor(f, input);
      return h('div', { class: `f ${f.wide ? 'wide' : ''}` }, h('label', { for: id }, f.label, counter), input, help);
    }
  }
}

/* SEO başlık/açıklama karakter sayacı */
function countFor(f: Field, el: HTMLInputElement | HTMLTextAreaElement) {
  const limits: Record<string, [number, number]> = { 'SEO başlığı': [30, 60], 'Meta açıklama': [110, 160] };
  const key = Object.keys(limits).find((k) => f.label.startsWith(k));
  if (!key) return null;
  const [min, max] = limits[key];
  const c = h('span', { class: 'count' });
  const upd = () => {
    const n = el.value.length;
    c.textContent = `${n} karakter`;
    c.classList.toggle('bad', n > 0 && (n < min || n > max));
  };
  el.addEventListener('input', upd);
  upd();
  return c;
}

function mdToolbar(ta: HTMLTextAreaElement) {
  const wrapSel = (before: string, after = before, ph = 'metin') => {
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const sel = value.slice(s, e) || ph;
    ta.setRangeText(before + sel + after, s, e, 'select');
    ta.focus();
    ta.dispatchEvent(new Event('input'));
  };
  const linePrefix = (p: string) => {
    const s = ta.value.lastIndexOf('\n', ta.selectionStart - 1) + 1;
    ta.setRangeText(p, s, s, 'end');
    ta.focus();
    ta.dispatchEvent(new Event('input'));
  };
  const btn = (label: string, title: string, fn: () => void) => h('button', { type: 'button', title, onclick: fn }, label);
  return h(
    'div',
    { class: 'mdbar' },
    btn('B', 'Kalın', () => wrapSel('**')),
    btn('İ', 'Vurgu', () => wrapSel('*')),
    btn('Ara başlık', 'Ara başlık', () => linePrefix('### ')),
    btn('• Liste', 'Madde', () => linePrefix('- ')),
    btn('Bağlantı', 'Bağlantı', () => {
      const url = prompt('Bağlantı adresi (örn. /iletisim veya https://…)');
      if (url) wrapSel('[', `](${url})`, 'bağlantı yazısı');
    }),
  );
}

function renderImage(f: Field, obj: Obj) {
  const thumb = h('div', { class: 'thumb' });
  const alt = h('input', { type: 'text', placeholder: 'Alternatif metin (görselde ne var?)' });
  const name = h('div', { class: 'help' });
  const update = () => {
    const v = obj[f.name];
    thumb.style.backgroundImage = v?.id ? `url(${thumbUrl(v.id)})` : '';
    thumb.textContent = v?.id ? '' : 'Görsel yok';
    alt.value = v?.alt ?? '';
    alt.disabled = !v?.id;
    name.textContent = v?.id ? `Dosya: ${v.id}` : '';
  };
  alt.addEventListener('input', () => {
    if (obj[f.name]) {
      obj[f.name].alt = alt.value;
      markDirty();
    }
  });
  const pick = h('button', {
    type: 'button',
    class: 'btn sm',
    onclick: async () => {
      const m = await openMediaPicker();
      if (m) {
        obj[f.name] = { id: m.id, alt: m.alt || '' };
        update();
        markDirty();
      }
    },
  }, 'Görsel seç / yükle');
  const clear = h('button', { type: 'button', class: 'btn sm danger', onclick: () => { obj[f.name] = null; update(); markDirty(); } }, 'Kaldır');
  update();
  return h('div', { class: 'f f-image' }, h('span', { class: 'lbl' }, f.label), h('div', { class: 'img-row' }, thumb, h('div', { class: 'img-side' }, h('div', { class: 'tools' }, pick, clear), alt, name)), f.help ? h('div', { class: 'help' }, f.help) : null);
}

function moveBtns(arr: unknown[], i: number, rerender: () => void) {
  const mv = (d: number) => () => {
    const j = i + d;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    markDirty();
    rerender();
  };
  return [
    h('button', { type: 'button', class: 'btn sm ghost icon', title: 'Yukarı taşı', onclick: mv(-1) }, '↑'),
    h('button', { type: 'button', class: 'btn sm ghost icon', title: 'Aşağı taşı', onclick: mv(1) }, '↓'),
    h('button', {
      type: 'button',
      class: 'btn sm danger icon',
      title: 'Sil',
      onclick: () => {
        if (!confirm('Bu öğe silinsin mi?')) return;
        arr.splice(i, 1);
        markDirty();
        rerender();
      },
    }, '✕'),
  ];
}

function renderList(f: Extract<Field, { type: 'list' }>, obj: Obj) {
  obj[f.name] ||= [];
  const arr: Obj[] = obj[f.name];
  const items = h('div', { class: 'items' });
  const draw = () => {
    items.replaceChildren(
      ...arr.map((it, i) => {
        const title = String(it.title || it.q || it.caption || '').slice(0, 60);
        return h('div', { class: 'item' }, h('div', { class: 'item-head' }, h('span', {}, `${f.itemLabel || 'Öğe'} ${i + 1}${title ? ' · ' + title : ''}`), h('div', { class: 'tools' }, ...moveBtns(arr, i, draw))), renderFields(f.fields, it));
      }),
    );
  };
  draw();
  const add = h('button', { type: 'button', class: 'btn sm ghost', onclick: () => { arr.push(defaultsFor(f.fields)); markDirty(); draw(); } }, `+ ${f.itemLabel || 'Öğe'} ekle`);
  return h('div', { class: 'f f-list' }, h('span', { class: 'lbl' }, f.label), items, add);
}

/* ---------- Blok editörü (sayfalar) ---------- */
const blockList = h('div', { id: 'blocks' });
const openState = new Set<string>();
function blockTitle(b: Obj) {
  return String(b.title || b.text || b.eyebrow || '').replace(/[*_#]/g, '').slice(0, 80) || '(başlıksız)';
}
function drawBlocks() {
  const blocks: Obj[] = doc.blocks;
  blockList.replaceChildren(
    ...blocks.map((b, i) => {
      const def = BLOCK_MAP[b.type];
      const el = h('div', { class: `block ${openState.has(b._id) ? '' : 'closed'}` });
      const ttl = h('span', { class: 'ttl' }, blockTitle(b));
      const head = h('div', { class: 'bh', onclick: (e: Event) => {
        if ((e.target as HTMLElement).closest('button')) return;
        el.classList.toggle('closed');
        if (el.classList.contains('closed')) openState.delete(b._id);
        else openState.add(b._id);
      } }, h('span', { class: 'tag' }, def?.label.split(' (')[0] || b.type), ttl, h('div', { class: 'tools' },
        h('button', { type: 'button', class: 'btn sm ghost icon', title: 'Kopyala', onclick: () => {
          const copy = structuredClone(b);
          copy._id = 'b' + Math.random().toString(36).slice(2, 9);
          blocks.splice(i + 1, 0, copy);
          markDirty();
          drawBlocks();
        } }, '⧉'),
        ...moveBtns(blocks, i, drawBlocks)));
      const body = h('div', { class: 'bb' }, def ? h('p', { class: 'desc' }, def.description) : null);
      if (def) body.append(renderFields(def.fields, b));
      body.addEventListener('input', () => (ttl.textContent = blockTitle(b)));
      el.append(head, body);
      return el;
    }),
  );
}

function blockPicker(at: number) {
  const dlg = h('dialog', { class: 'modal' }) as HTMLDialogElement;
  const grid = h('div', { class: 'picker' }, ...BLOCKS.map((def) => h('button', { type: 'button', onclick: () => {
    const nb = { _id: 'b' + Math.random().toString(36).slice(2, 9), type: def.type, ...defaultsFor(def.fields) };
    doc.blocks.splice(at, 0, nb);
    openState.add(nb._id);
    markDirty();
    drawBlocks();
    dlg.close();
    dlg.remove();
  } }, h('b', {}, def.label), h('span', {}, def.description))));
  dlg.append(h('div', { class: 'modal-head' }, h('h2', { style: 'margin:0' }, 'Blok ekle'), h('button', { type: 'button', class: 'btn sm ghost', onclick: () => { dlg.close(); dlg.remove(); } }, 'Kapat')), h('div', { class: 'modal-body' }, grid));
  document.body.append(dlg);
  dlg.showModal();
}

/* ---------- Google önizlemesi ---------- */
const serp = h('div', { class: 'serp' });
function refreshPreviews() {
  if (kind === 'settings') return;
  const path = kind === 'post' ? `/blog/${doc.slug || ''}` : doc.slug ? `/${doc.slug}` : '/';
  const title = doc.seo?.title || doc.title || '';
  const desc = doc.seo?.description || doc.excerpt || '';
  serp.replaceChildren(
    h('div', { class: 'u' }, (siteUrl.replace(/^https?:\/\//, '') + path).replace(/\/$/, '')),
    h('div', { class: 't' }, title.length > 62 ? title.slice(0, 60) + '…' : title),
    h('div', { class: 'd' }, desc ? (desc.length > 162 ? desc.slice(0, 160) + '…' : desc) : 'Meta açıklama boş: Google sayfadan bir metin seçecek.'),
  );
}

/* ---------- Kaydet ---------- */
const state = h('span', { class: 'state' }, 'Tüm değişiklikler kayıtlı');
const saveBtn = h('button', { type: 'button', class: 'btn', onclick: save }, 'Kaydet');
async function save() {
  saveBtn.disabled = true;
  try {
    const res = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(doc) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Kaydedilemedi');
    dirty = false;
    state.textContent = 'Kaydedildi · ' + new Date().toLocaleTimeString('tr-TR');
    state.classList.remove('dirty');
    toast('Kaydedildi. Değişiklikler sitede yayında.');
    if (data.redirect && data.redirect !== location.pathname) location.href = data.redirect;
    else if (data.doc && kind !== 'settings') {
      // Form alanları mevcut nesnelere bağlı; yalnızca sunucunun belirlediği alanları güncelle
      for (const k of ['id', 'slug', 'createdAt', 'updatedAt', 'publishedAt']) if (k in data.doc) doc[k] = data.doc[k];
      refreshPreviews();
    }
  } catch (e) {
    toast((e as Error).message, true);
  } finally {
    saveBtn.disabled = false;
  }
}
addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    save();
  }
});
addEventListener('beforeunload', (e) => {
  if (dirty) e.preventDefault();
});

async function remove() {
  if (!confirm('Bu içerik kalıcı olarak silinsin mi? (Yedeklerden geri alınabilir.)')) return;
  const res = await fetch(`${endpoint}?id=${encodeURIComponent(doc.id)}`, { method: 'DELETE' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return toast(data.error || 'Silinemedi', true);
  dirty = false;
  location.href = data.redirect;
}

/* ---------- Sayfa düzeni ---------- */
const bar = h('div', { class: 'savebar' }, state);
const view = root.dataset.view;
if (view && doc.id) bar.append(h('a', { class: 'btn ghost', href: view, target: '_blank', rel: 'noopener' }, 'Önizle ↗'));
if (kind !== 'settings' && doc.id && doc.id !== 'home') bar.append(h('button', { type: 'button', class: 'btn danger', onclick: remove }, 'Sil'));
bar.append(saveBtn);

if (kind === 'settings') {
  const tabs = h('div', { class: 'tabs' });
  const panes = SETTINGS_FIELDS.map((g, i) => {
    const pane = h('div', { class: 'card', hidden: i !== 0 });
    if (g.type === 'group') {
      doc[g.name] ||= {};
      pane.append(h('h2', {}, g.label), renderFields(g.fields, doc[g.name]));
    }
    return pane;
  });
  SETTINGS_FIELDS.forEach((g, i) => tabs.append(h('button', { type: 'button', class: i === 0 ? 'on' : '', onclick: (e: Event) => {
    panes.forEach((p, j) => (p.hidden = j !== i));
    tabs.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === e.currentTarget));
  } }, g.label)));
  root.append(tabs, ...panes);
} else {
  const fields = kind === 'page' ? PAGE_FIELDS : POST_FIELDS;
  const main = fields.filter((f) => f.name !== 'seo' && f.name !== 'nav' && f.name !== 'card');
  const rest = fields.filter((f) => !main.includes(f));
  root.append(h('div', { class: 'card' }, h('h2', {}, kind === 'page' ? 'Sayfa bilgileri' : 'Yazı'), renderFields(main, doc)));
  if (kind === 'page') {
    root.append(
      h('div', { class: 'topbar', style: 'margin:28px 0 12px' }, h('div', {}, h('h2', { style: 'margin:0' }, 'İçerik blokları'), h('p', {}, 'Bloğa tıklayarak açın; başlık, metin ve görselleri düzenleyin. Okla sıralayın.')), h('button', { type: 'button', class: 'btn amber', onclick: () => blockPicker(doc.blocks.length) }, '+ Blok ekle')),
      blockList,
    );
    drawBlocks();
  }
  const seoCard = h('div', { class: 'card' }, h('h2', {}, 'Google’da görünüm'), serp, h('div', { style: 'height:14px' }));
  for (const f of rest) seoCard.append(renderFields([f], doc), h('div', { style: 'height:12px' }));
  root.append(seoCard);
  refreshPreviews();
}
document.body.append(bar);
