/* Panel: medya kütüphanesi istemcisi (seçici modal, yükleme, bildirim). */
export type Media = { id: string; name: string; alt: string; width: number; height: number; widths: number[]; size: number };

export const thumbUrl = (id: string) => `/media/${id}-thumb.webp`;

export function toast(msg: string, err = false) {
  const t = document.createElement('div');
  t.className = 'toast' + (err ? ' err' : '');
  t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.remove(), err ? 6000 : 3000);
}

export async function listMedia(): Promise<Media[]> {
  const r = await fetch('/api/admin/media');
  if (!r.ok) throw new Error('Görseller alınamadı');
  return r.json();
}

export async function uploadFiles(files: FileList | File[], alt = ''): Promise<Media[]> {
  const out: Media[] = [];
  for (const file of Array.from(files)) {
    if (!file.type.startsWith('image/')) {
      toast(`${file.name}: yalnızca görsel yüklenebilir`, true);
      continue;
    }
    const fd = new FormData();
    fd.append('file', file);
    fd.append('alt', alt);
    toast(`${file.name} yükleniyor ve optimize ediliyor…`);
    const r = await fetch('/api/admin/media', { method: 'POST', body: fd });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) toast(data.error || 'Yüklenemedi', true);
    else out.push(data);
  }
  return out;
}

export function dropZone(onFiles: (f: FileList) => void, label = 'Görselleri buraya sürükleyin veya seçin (JPG, PNG, WebP). Otomatik olarak sıkıştırılır.') {
  const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', multiple: true, hidden: true });
  const zone = document.createElement('div');
  zone.className = 'drop';
  const btn = Object.assign(document.createElement('button'), { type: 'button', className: 'btn sm', textContent: 'Bilgisayardan seç' });
  btn.onclick = () => input.click();
  input.onchange = () => input.files?.length && onFiles(input.files);
  zone.append(label, document.createElement('br'), document.createElement('br'), btn, input);
  zone.addEventListener('dragover', (e) => {
    e.preventDefault();
    zone.classList.add('over');
  });
  zone.addEventListener('dragleave', () => zone.classList.remove('over'));
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('over');
    if (e.dataTransfer?.files.length) onFiles(e.dataTransfer.files);
  });
  return zone;
}

export function mediaCard(m: Media, onClick: () => void) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'media-item';
  b.title = m.alt || m.name;
  const im = document.createElement('div');
  im.className = 'im';
  im.style.backgroundImage = `url(${thumbUrl(m.id)})`;
  const cap = document.createElement('div');
  cap.className = 'cap';
  cap.textContent = m.alt || m.name;
  b.append(im, cap);
  b.onclick = onClick;
  return b;
}

/** Görsel seçici: kütüphaneden seç veya yeni yükle. */
export function openMediaPicker(): Promise<Media | null> {
  return new Promise((resolve) => {
    const dlg = document.createElement('dialog');
    dlg.className = 'modal';
    const head = document.createElement('div');
    head.className = 'modal-head';
    head.innerHTML = '<h2 style="margin:0">Görsel seç</h2>';
    const close = Object.assign(document.createElement('button'), { type: 'button', className: 'btn sm ghost', textContent: 'Kapat' });
    head.append(close);
    const body = document.createElement('div');
    body.className = 'modal-body';
    const grid = document.createElement('div');
    grid.className = 'media-grid';
    let done = false;
    const finish = (m: Media | null) => {
      if (done) return;
      done = true;
      dlg.close();
      dlg.remove();
      resolve(m);
    };
    close.onclick = () => finish(null);
    dlg.addEventListener('close', () => finish(null));
    const draw = (items: Media[]) => grid.replaceChildren(...items.map((m) => mediaCard(m, () => finish(m))));
    const zone = dropZone(async (files) => {
      const up = await uploadFiles(files);
      if (up.length === 1) {
        const alt = prompt('Görselin alternatif metni (görselde ne görünüyor?)', '') || '';
        if (alt) await fetch('/api/admin/media', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: up[0].id, alt }) });
        finish({ ...up[0], alt });
      } else draw(await listMedia());
    });
    body.append(zone, document.createElement('br'), grid);
    dlg.append(head, body);
    document.body.append(dlg);
    dlg.showModal();
    listMedia().then(draw).catch((e) => toast(e.message, true));
  });
}
