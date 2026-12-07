/* Sitenin tek istemci betiği (~2 KB): menü, çerez onayı, ölçüm, form, harita. */
type W = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; clarity?: unknown };
const w = window as W;
const html = document.documentElement;
const $ = <T extends Element>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);

/* Mobil menü */
const header = $<HTMLElement>('.site-header');
const btn = $<HTMLButtonElement>('.menu-btn');
btn?.addEventListener('click', () => {
  const open = header!.classList.toggle('nav-open');
  btn.setAttribute('aria-expanded', String(open));
  btn.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header?.classList.contains('nav-open')) btn?.click();
});
let ticking = false;
addEventListener(
  'scroll',
  () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      header?.classList.toggle('is-scrolled', scrollY > 8);
      ticking = false;
    });
  },
  { passive: true },
);

/* Çerez onayı + Google Analytics 4 / Clarity (yalnızca onayla) */
const KEY = 'sg-consent';
const ga = html.dataset.ga;
const clarity = html.dataset.clarity;
const box = $<HTMLElement>('.consent');
const read = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};
const store = (v: string) => {
  try { localStorage.setItem(KEY, v); } catch { /* gizli sekme */ }
};
const addScript = (src: string) => {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
};
let loaded = false;
function loadTracking() {
  if (loaded) return;
  loaded = true;
  if (ga) {
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    w.gtag('js', new Date());
    w.gtag('config', ga);
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga)}`);
  }
  if (clarity) addScript(`https://www.clarity.ms/tag/${encodeURIComponent(clarity)}`);
}
if (ga || clarity) {
  const c = read();
  if (c === 'granted') loadTracking();
  else if (!c) box?.removeAttribute('hidden');
}
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const choice = t.closest<HTMLElement>('[data-consent]')?.dataset.consent;
  if (choice) {
    store(choice);
    box?.setAttribute('hidden', '');
    if (choice === 'granted') loadTracking();
    else if (loaded) location.reload();
    return;
  }
  if (t.closest('[data-consent-open]')) {
    box?.removeAttribute('hidden');
    return;
  }
  /* Dönüşüm olayları: telefon, WhatsApp, e-posta, CTA */
  const a = t.closest<HTMLAnchorElement>('a[data-track]');
  if (a?.dataset.track) w.gtag?.('event', a.dataset.track, { link_url: a.href, page_location: location.href });

  /* Harita: tıklanınca yüklenir (hız için) */
  const map = t.closest<HTMLButtonElement>('[data-map]');
  if (map) {
    const f = document.createElement('iframe');
    f.src = map.dataset.map!;
    f.title = 'Konum haritası';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    map.parentElement!.replaceChildren(f);
  }
});

/* İletişim formu */
const form = $<HTMLFormElement>('form[data-contact]');
form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = $<HTMLElement>('.form-msg', form)!;
  const submit = $<HTMLButtonElement>('button[type=submit]', form)!;
  submit.disabled = true;
  msg.className = 'form-msg';
  msg.textContent = 'Gönderiliyor…';
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { accept: 'application/json' } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gönderilemedi');
    msg.classList.add('ok');
    msg.textContent = data.message;
    form.reset();
    w.gtag?.('event', 'generate_lead', { form: 'contact' });
  } catch (err) {
    msg.classList.add('err');
    msg.textContent = (err as Error).message;
  } finally {
    submit.disabled = false;
  }
});
