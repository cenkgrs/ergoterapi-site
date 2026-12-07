/*
 * Panel formlarını tanımlayan şema. Hem tarayıcıdaki panel (form üretimi)
 * hem de sunucu (varsayılan değerler) bu dosyayı kullanır. Node API'si içermez.
 */
import { ICON_OPTIONS } from './icons';

type Opt = { value: string; label: string };
interface FieldBase {
  name: string;
  label: string;
  help?: string;
  placeholder?: string;
  wide?: boolean;
}
export type Field =
  | (FieldBase & { type: 'text' | 'textarea' | 'markdown' | 'url' | 'image' | 'checkbox' | 'number' | 'tags' | 'date' })
  | (FieldBase & { type: 'select'; options: Opt[] })
  | (FieldBase & { type: 'list'; fields: Field[]; itemLabel?: string })
  | (FieldBase & { type: 'group'; fields: Field[] });

export interface BlockDef {
  type: string;
  label: string;
  description: string;
  fields: Field[];
}

const icon: Field = { name: 'icon', label: 'İkon', type: 'select', options: [{ value: '', label: '— yok —' }, ...ICON_OPTIONS] };
const cta = (name: string, label: string): Field => ({
  name,
  label,
  type: 'group',
  fields: [
    { name: 'label', label: 'Buton yazısı', type: 'text' },
    { name: 'href', label: 'Bağlantı', type: 'url', help: '/iletisim gibi site içi yol, "whatsapp" veya "telefon" yazabilirsiniz.' },
  ],
});
const eyebrow: Field = { name: 'eyebrow', label: 'Üst etiket (küçük yazı)', type: 'text' };
const title: Field = { name: 'title', label: 'Başlık', type: 'text', wide: true };
const tone: Field = {
  name: 'tone',
  label: 'Arka plan',
  type: 'select',
  options: [
    { value: 'default', label: 'Krem (varsayılan)' },
    { value: 'white', label: 'Beyaz' },
    { value: 'peach', label: 'Şeftali' },
    { value: 'green', label: 'Koyu yeşil' },
  ],
};

export const BLOCKS: BlockDef[] = [
  {
    type: 'hero',
    label: 'Karşılama (ana sayfa üst bölüm)',
    description: 'Büyük başlık, kısa metin, görsel ve butonlar. Sayfanın ilk bloğuysa başlık H1 olur.',
    fields: [
      eyebrow,
      title,
      { name: 'text', label: 'Metin', type: 'markdown', wide: true },
      { name: 'image', label: 'Görsel', type: 'image' },
      cta('primary', 'Ana buton'),
      cta('secondary', 'İkinci buton'),
      { name: 'highlights', label: 'Öne çıkanlar (her satır bir madde)', type: 'tags' },
    ],
  },
  {
    type: 'pageHeader',
    label: 'Sayfa başlığı',
    description: 'İç sayfaların üst bölümü. Başlık H1 olur, breadcrumb otomatik eklenir.',
    fields: [eyebrow, title, { name: 'intro', label: 'Giriş metni', type: 'markdown', wide: true }, { name: 'image', label: 'Görsel (opsiyonel)', type: 'image' }],
  },
  {
    type: 'text',
    label: 'Metin',
    description: 'Başlık ve serbest metin (Markdown destekli: **kalın**, listeler, bağlantılar, ### ara başlık).',
    fields: [eyebrow, title, { name: 'body', label: 'Metin', type: 'markdown', wide: true }, tone],
  },
  {
    type: 'imageText',
    label: 'Görsel + metin',
    description: 'Yan yana görsel ve metin.',
    fields: [
      eyebrow,
      title,
      { name: 'body', label: 'Metin', type: 'markdown', wide: true },
      { name: 'image', label: 'Görsel', type: 'image' },
      { name: 'imageSide', label: 'Görsel konumu', type: 'select', options: [{ value: 'right', label: 'Sağda' }, { value: 'left', label: 'Solda' }] },
      cta('cta', 'Buton'),
      tone,
    ],
  },
  {
    type: 'features',
    label: 'Kartlar',
    description: 'İkonlu kart listesi (örn. kimler için, neden biz).',
    fields: [
      eyebrow,
      title,
      { name: 'intro', label: 'Giriş', type: 'markdown', wide: true },
      {
        name: 'items',
        label: 'Kartlar',
        type: 'list',
        itemLabel: 'Kart',
        fields: [icon, { name: 'title', label: 'Başlık', type: 'text' }, { name: 'text', label: 'Metin', type: 'textarea' }, { name: 'href', label: 'Bağlantı (opsiyonel)', type: 'url' }],
      },
      tone,
    ],
  },
  {
    type: 'services',
    label: 'Hizmetler listesi (otomatik)',
    description: 'Türü "Hizmet" olan sayfaları kart olarak otomatik listeler.',
    fields: [eyebrow, title, { name: 'intro', label: 'Giriş', type: 'markdown', wide: true }, { name: 'exclude', label: 'Hariç tutulacak sayfa yolu (opsiyonel)', type: 'text' }, tone],
  },
  {
    type: 'steps',
    label: 'Süreç adımları',
    description: 'Numaralı adımlar (örn. ilk görüşmeden terapiye).',
    fields: [
      eyebrow,
      title,
      { name: 'intro', label: 'Giriş', type: 'markdown', wide: true },
      { name: 'items', label: 'Adımlar', type: 'list', itemLabel: 'Adım', fields: [{ name: 'title', label: 'Başlık', type: 'text' }, { name: 'text', label: 'Metin', type: 'textarea' }] },
      tone,
    ],
  },
  {
    type: 'faq',
    label: 'Sık sorulan sorular',
    description: 'Soru–cevap listesi. Google ve yapay zekâ aramaları için FAQ verisi otomatik üretilir.',
    fields: [
      eyebrow,
      title,
      { name: 'items', label: 'Sorular', type: 'list', itemLabel: 'Soru', fields: [{ name: 'q', label: 'Soru', type: 'text', wide: true }, { name: 'a', label: 'Cevap', type: 'markdown', wide: true }] },
      tone,
    ],
  },
  {
    type: 'profile',
    label: 'Uzman tanıtımı',
    description: 'Fotoğraf, biyografi, eğitim ve sertifikalar. Eğitim/sertifika bilgileri Ayarlar > Uzman bölümünden gelir.',
    fields: [eyebrow, title, { name: 'body', label: 'Metin', type: 'markdown', wide: true }, { name: 'image', label: 'Fotoğraf (boşsa Ayarlar’daki kullanılır)', type: 'image' }, { name: 'showCredentials', label: 'Eğitim ve sertifikaları göster', type: 'checkbox' }, cta('cta', 'Buton'), tone],
  },
  {
    type: 'gallery',
    label: 'Galeri',
    description: 'Klinik fotoğrafları vb.',
    fields: [eyebrow, title, { name: 'images', label: 'Görseller', type: 'list', itemLabel: 'Görsel', fields: [{ name: 'image', label: 'Görsel', type: 'image' }, { name: 'caption', label: 'Açıklama', type: 'text' }] }, tone],
  },
  {
    type: 'quote',
    label: 'Alıntı / vurgu',
    description: 'Öne çıkan kısa bir cümle.',
    fields: [{ name: 'text', label: 'Metin', type: 'textarea', wide: true }, { name: 'cite', label: 'Kaynak / kişi', type: 'text' }, tone],
  },
  {
    type: 'posts',
    label: 'Son yazılar (otomatik)',
    description: 'Blogdaki son yazıları listeler.',
    fields: [eyebrow, title, { name: 'count', label: 'Kaç yazı', type: 'number' }, tone],
  },
  {
    type: 'cta',
    label: 'Randevu çağrısı',
    description: 'WhatsApp ve telefon butonlu vurgulu kutu (iletişim bilgileri Ayarlar’dan gelir).',
    fields: [title, { name: 'text', label: 'Metin', type: 'markdown', wide: true }],
  },
  {
    type: 'contact',
    label: 'İletişim bilgileri + form',
    description: 'Adres, telefon, çalışma saatleri, harita ve iletişim formu (Ayarlar’dan beslenir).',
    fields: [eyebrow, title, { name: 'text', label: 'Metin', type: 'markdown', wide: true }, { name: 'showForm', label: 'İletişim formunu göster', type: 'checkbox' }, { name: 'showMap', label: 'Haritayı göster', type: 'checkbox' }],
  },
];

export const BLOCK_MAP = Object.fromEntries(BLOCKS.map((b) => [b.type, b]));

const REVIEW_FIELD: Field = {
  name: 'review',
  label: 'Mesleki inceleme',
  type: 'group',
  fields: [
    { name: 'reviewed', label: 'İçerik mesleki olarak incelendi', type: 'checkbox', help: 'Yalnızca içerik gerçekten okunup onaylandıysa işaretleyin. İşaretli değilse sitede ve schema’da inceleme bilgisi yer almaz.' },
    { name: 'date', label: 'İnceleme tarihi', type: 'date' },
    { name: 'name', label: 'İnceleyen (boşsa Ayarlar > Uzman)', type: 'text' },
    { name: 'title', label: 'İnceleyenin unvanı', type: 'text' },
  ],
};
const SOURCES_FIELD: Field = {
  name: 'sources',
  label: 'Kaynaklar',
  type: 'list',
  itemLabel: 'Kaynak',
  fields: [
    { name: 'title', label: 'Başlık', type: 'text', wide: true },
    { name: 'publisher', label: 'Yayıncı / kurum (örn. WFOT)', type: 'text' },
    { name: 'url', label: 'Bağlantı', type: 'url', wide: true },
  ],
};

export const PAGE_FIELDS: Field[] = [
  { name: 'title', label: 'Sayfa adı (iç kullanım ve breadcrumb)', type: 'text' },
  { name: 'slug', label: 'Adres (URL yolu)', type: 'text', help: 'Örn: hakkimda veya hizmetler/duyu-butunleme. Ana sayfa için boş. Türkçe karakter kullanmayın.' },
  { name: 'status', label: 'Durum', type: 'select', options: [{ value: 'published', label: 'Yayında' }, { value: 'draft', label: 'Taslak (gizli)' }] },
  { name: 'kind', label: 'Sayfa türü', type: 'select', options: [{ value: 'page', label: 'Normal sayfa' }, { value: 'service', label: 'Hizmet sayfası' }] },
  {
    name: 'schemaType',
    label: 'Sayfa tipi (arama motorları için)',
    type: 'select',
    options: [
      { value: 'WebPage', label: 'Genel sayfa' },
      { value: 'AboutPage', label: 'Hakkımda' },
      { value: 'ContactPage', label: 'İletişim' },
      { value: 'FAQPage', label: 'SSS' },
      { value: 'CollectionPage', label: 'Liste sayfası' },
    ],
  },
  {
    name: 'seo',
    label: 'Google görünümü',
    type: 'group',
    fields: [
      { name: 'title', label: 'SEO başlığı (50–60 karakter)', type: 'text', wide: true, help: 'Boşsa sayfa adı kullanılır. Marka adı otomatik eklenmez; gerekiyorsa siz ekleyin.' },
      { name: 'description', label: 'Meta açıklama (140–160 karakter)', type: 'textarea', wide: true },
      { name: 'ogImage', label: 'Paylaşım görseli (Instagram/WhatsApp önizlemesi)', type: 'image' },
      { name: 'noindex', label: 'Google’da gösterme (noindex)', type: 'checkbox' },
    ],
  },
  {
    name: 'nav',
    label: 'Menü',
    type: 'group',
    fields: [
      { name: 'show', label: 'Üst menüde göster', type: 'checkbox' },
      { name: 'label', label: 'Menü yazısı (boşsa sayfa adı)', type: 'text' },
      { name: 'order', label: 'Sıra', type: 'number' },
    ],
  },
  {
    name: 'card',
    label: 'Hizmet kartı (yalnızca hizmet sayfaları)',
    type: 'group',
    fields: [{ name: 'summary', label: 'Kısa özet', type: 'textarea', wide: true }, icon, { name: 'image', label: 'Kart görseli (opsiyonel)', type: 'image' }],
  },
  { name: 'showInfo', label: 'Sayfa sonunda bilgi kutusu göster (yazar, son güncelleme, inceleme, kaynaklar)', type: 'checkbox', help: 'Bilgilendirme ve hizmet sayfaları için önerilir.' },
  REVIEW_FIELD,
  SOURCES_FIELD,
];

export const POST_FIELDS: Field[] = [
  { name: 'title', label: 'Başlık (H1)', type: 'text', wide: true },
  { name: 'slug', label: 'Adres', type: 'text', help: 'Örn: duyu-butunleme-nedir' },
  { name: 'status', label: 'Durum', type: 'select', options: [{ value: 'published', label: 'Yayında' }, { value: 'draft', label: 'Taslak' }] },
  { name: 'publishedAt', label: 'Yayın tarihi', type: 'date' },
  { name: 'excerpt', label: 'Özet (listelerde ve açıklamada)', type: 'textarea', wide: true },
  { name: 'cover', label: 'Kapak görseli', type: 'image' },
  { name: 'body', label: 'İçerik (Markdown: ## ara başlık, **kalın**, - liste, [bağlantı](/iletisim))', type: 'markdown', wide: true },
  { name: 'faq', label: 'Yazı sonu SSS', type: 'list', itemLabel: 'Soru', fields: [{ name: 'q', label: 'Soru', type: 'text', wide: true }, { name: 'a', label: 'Cevap', type: 'markdown', wide: true }] },
  REVIEW_FIELD,
  SOURCES_FIELD,
  {
    name: 'seo',
    label: 'Google görünümü',
    type: 'group',
    fields: [
      { name: 'title', label: 'SEO başlığı', type: 'text', wide: true },
      { name: 'description', label: 'Meta açıklama', type: 'textarea', wide: true },
      { name: 'ogImage', label: 'Paylaşım görseli (boşsa kapak)', type: 'image' },
      { name: 'noindex', label: 'Google’da gösterme', type: 'checkbox' },
    ],
  },
];

const DAYS: Opt[] = [
  { value: 'Monday', label: 'Pazartesi' },
  { value: 'Tuesday', label: 'Salı' },
  { value: 'Wednesday', label: 'Çarşamba' },
  { value: 'Thursday', label: 'Perşembe' },
  { value: 'Friday', label: 'Cuma' },
  { value: 'Saturday', label: 'Cumartesi' },
  { value: 'Sunday', label: 'Pazar' },
];
export const DAY_TR = Object.fromEntries(DAYS.map((d) => [d.value, d.label]));

export const SETTINGS_FIELDS: Field[] = [
  {
    name: 'site',
    label: 'Site',
    type: 'group',
    fields: [
      { name: 'name', label: 'Site / klinik adı', type: 'text', help: 'Google Business Profile’daki adla birebir aynı olmalı.' },
      { name: 'shortName', label: 'Kısa ad', type: 'text' },
      { name: 'tagline', label: 'Slogan', type: 'text', wide: true },
      { name: 'description', label: 'Genel açıklama (varsayılan meta açıklama)', type: 'textarea', wide: true },
      { name: 'logo', label: 'Logo (opsiyonel, boşsa yazı logo)', type: 'image' },
      { name: 'defaultOgImage', label: 'Varsayılan paylaşım görseli (1200×630)', type: 'image' },
      { name: 'announcement', label: 'Duyuru şeridi (boşsa gizli)', type: 'text', wide: true },
    ],
  },
  {
    name: 'person',
    label: 'Uzman',
    type: 'group',
    fields: [
      { name: 'name', label: 'Ad soyad', type: 'text' },
      { name: 'jobTitle', label: 'Unvan', type: 'text' },
      { name: 'shortBio', label: 'Kısa biyografi (1–2 cümle)', type: 'textarea', wide: true },
      { name: 'photo', label: 'Fotoğraf', type: 'image' },
      { name: 'alumniOf', label: 'Mezun olunan okullar (her satır bir okul)', type: 'tags', help: 'Örn: Hacettepe Üniversitesi Ergoterapi Bölümü' },
      { name: 'credentials', label: 'Eğitimler ve sertifikalar (her satır bir tane)', type: 'tags', help: 'Yalnızca belgesi olan eğitimleri yazın.' },
      { name: 'memberOf', label: 'Üye olunan dernekler', type: 'tags' },
      { name: 'knowsAbout', label: 'Uzmanlık alanları (her satır bir tane)', type: 'tags' },
    ],
  },
  {
    name: 'business',
    label: 'İşletme ve iletişim (NAP)',
    type: 'group',
    fields: [
      { name: 'legalName', label: 'Resmî unvan (opsiyonel)', type: 'text' },
      {
        name: 'schemaType',
        label: 'İşletme türü (schema)',
        type: 'select',
        options: [
          { value: 'MedicalClinic', label: 'Klinik (MedicalClinic)' },
          { value: 'MedicalBusiness', label: 'Sağlık işletmesi (MedicalBusiness)' },
          { value: 'LocalBusiness', label: 'Yerel işletme (LocalBusiness)' },
        ],
      },
      { name: 'phone', label: 'Telefon (+90 ile)', type: 'text', placeholder: '+90 5xx xxx xx xx' },
      { name: 'whatsapp', label: 'WhatsApp numarası (+90 ile)', type: 'text' },
      { name: 'whatsappMessage', label: 'WhatsApp hazır mesajı', type: 'text', wide: true },
      { name: 'email', label: 'E-posta', type: 'text' },
      { name: 'street', label: 'Açık adres (mahalle, cadde, no)', type: 'text', wide: true },
      { name: 'district', label: 'İlçe', type: 'text' },
      { name: 'city', label: 'İl', type: 'text' },
      { name: 'postalCode', label: 'Posta kodu', type: 'text' },
      { name: 'country', label: 'Ülke kodu', type: 'text' },
      { name: 'lat', label: 'Enlem (Google Haritalar’dan)', type: 'text' },
      { name: 'lng', label: 'Boylam', type: 'text' },
      { name: 'mapsUrl', label: 'Google Haritalar bağlantısı', type: 'url', wide: true },
      { name: 'areaServed', label: 'Hizmet bölgeleri (her satır bir ilçe)', type: 'tags' },
      {
        name: 'hours',
        label: 'Çalışma saatleri',
        type: 'list',
        itemLabel: 'Saat aralığı',
        fields: [
          { name: 'days', label: 'Günler (İngilizce: Monday, Tuesday…)', type: 'tags', help: DAYS.map((d) => `${d.value}=${d.label}`).join(', ') },
          { name: 'opens', label: 'Açılış', type: 'text', placeholder: '09:00' },
          { name: 'closes', label: 'Kapanış', type: 'text', placeholder: '19:00' },
        ],
      },
      { name: 'hoursNote', label: 'Saat notu (örn. Randevu ile çalışılır)', type: 'text', wide: true },
      { name: 'priceRange', label: 'Fiyat aralığı (opsiyonel, örn. ₺₺)', type: 'text' },
      { name: 'foundingDate', label: 'Kuruluş tarihi (YYYY-AA-GG)', type: 'text' },
    ],
  },
  {
    name: 'editorial',
    label: 'İçerik sorumlusu (site editörü)',
    type: 'group',
    fields: [
      { name: 'name', label: 'Ad soyad', type: 'text', help: 'Sitedeki içeriklerden sorumlu kişi. Boşsa altbilgide gösterilmez.' },
      { name: 'role', label: 'Görevi (örn. Site editörü)', type: 'text' },
      { name: 'email', label: 'İletişim e-postası', type: 'text' },
    ],
  },
  {
    name: 'social',
    label: 'Sosyal medya',
    type: 'group',
    fields: [
      { name: 'instagram', label: 'Instagram profil adresi', type: 'url', wide: true, placeholder: 'https://www.instagram.com/kullaniciadi' },
      { name: 'googleBusiness', label: 'Google Business Profile adresi', type: 'url', wide: true },
      { name: 'facebook', label: 'Facebook', type: 'url' },
      { name: 'youtube', label: 'YouTube', type: 'url' },
      { name: 'tiktok', label: 'TikTok', type: 'url' },
      { name: 'linkedin', label: 'LinkedIn', type: 'url' },
    ],
  },
  {
    name: 'tracking',
    label: 'Ölçüm ve doğrulama',
    type: 'group',
    fields: [
      { name: 'ga4', label: 'Google Analytics 4 ölçüm kimliği (G-XXXX)', type: 'text', help: 'Ziyaretçi çerez onayı verirse yüklenir (KVKK).' },
      { name: 'clarity', label: 'Microsoft Clarity proje kimliği', type: 'text' },
      { name: 'googleVerification', label: 'Google Search Console doğrulama kodu', type: 'text', help: 'Yalnızca content="…" içindeki değer.' },
      { name: 'bingVerification', label: 'Bing Webmaster doğrulama kodu', type: 'text' },
      { name: 'yandexVerification', label: 'Yandex doğrulama kodu', type: 'text' },
    ],
  },
  {
    name: 'ai',
    label: 'Yapay zekâ',
    type: 'group',
    fields: [
      {
        name: 'allowTrainingBots',
        label: 'Yapay zekâ model eğitimi botlarına izin ver (GPTBot, Google-Extended, CCBot…)',
        type: 'checkbox',
        help: 'Arama botları (ChatGPT Search, Perplexity, Google, Bing) her durumda serbesttir.',
      },
    ],
  },
];

/** Şemadan boş/varsayılan değer üretir. */
export function defaultsFor(fields: Field[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    switch (f.type) {
      case 'group':
        out[f.name] = defaultsFor(f.fields);
        break;
      case 'list':
      case 'tags':
        out[f.name] = [];
        break;
      case 'checkbox':
        out[f.name] = false;
        break;
      case 'image':
        out[f.name] = null;
        break;
      case 'number':
        out[f.name] = 0;
        break;
      case 'select':
        out[f.name] = f.options[0]?.value ?? '';
        break;
      default:
        out[f.name] = '';
    }
  }
  return out;
}
