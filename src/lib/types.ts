/* Tüm içerik modelinin tek kaynağı. Panel ve site aynı tipleri kullanır. */

export type ImageRef = { id: string; alt?: string } | null;

export interface Cta {
  label: string;
  href: string;
}

export interface Seo {
  title?: string;
  description?: string;
  ogImage?: ImageRef;
  noindex?: boolean;
}

export interface BlockBase {
  _id: string;
  type: string;
  [key: string]: unknown;
}

/** Bilimsel / resmî kaynak (sayfa ve yazı sonunda listelenir, schema citation) */
export interface Source {
  title: string;
  publisher?: string;
  url: string;
}

/** Mesleki içerik incelemesi. Yalnızca gerçekten yapıldıysa işaretlenir. */
export interface Review {
  reviewed: boolean;
  date?: string;
  /** Boşsa sitedeki uzman (Ayarlar > Uzman) */
  name?: string;
  title?: string;
}

export type PageKind = 'page' | 'service';
export type SchemaKind = 'WebPage' | 'AboutPage' | 'ContactPage' | 'FAQPage' | 'CollectionPage';

export interface Page {
  id: string;
  /** '' = ana sayfa, 'hakkimda', 'hizmetler/duyu-butunleme' */
  slug: string;
  title: string;
  kind: PageKind;
  schemaType: SchemaKind;
  status: 'published' | 'draft';
  seo: Seo;
  nav: { show: boolean; label?: string; order: number };
  /** Hizmet kartlarında kullanılan kısa özet + ikon */
  card?: { summary?: string; icon?: string; image?: ImageRef };
  blocks: BlockBase[];
  /** Sayfa sonunda yazar, güncelleme tarihi, inceleme ve kaynak kutusu */
  showInfo?: boolean;
  review?: Review;
  sources?: Source[];
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  cover: ImageRef;
  body: string;
  faq: { q: string; a: string }[];
  review?: Review;
  sources?: Source[];
  status: 'published' | 'draft';
  seo: Seo;
  publishedAt: string;
  updatedAt: string;
  createdAt: string;
}

export interface Hours {
  days: string[]; // 'Monday'...
  opens: string; // '09:00'
  closes: string;
}

export interface Settings {
  site: {
    name: string;
    shortName: string;
    tagline: string;
    description: string;
    defaultOgImage: ImageRef;
    logo: ImageRef;
    announcement: string;
  };
  person: {
    name: string;
    jobTitle: string;
    shortBio: string;
    photo: ImageRef;
    alumniOf: string[];
    credentials: string[];
    memberOf: string[];
    knowsAbout: string[];
  };
  business: {
    legalName: string;
    schemaType: string;
    phone: string;
    whatsapp: string;
    whatsappMessage: string;
    email: string;
    street: string;
    district: string;
    city: string;
    postalCode: string;
    country: string;
    lat: string;
    lng: string;
    mapsUrl: string;
    areaServed: string[];
    hours: Hours[];
    hoursNote: string;
    priceRange: string;
    foundingDate: string;
  };
  editorial: {
    name: string;
    role: string;
    email: string;
  };
  social: {
    instagram: string;
    facebook: string;
    youtube: string;
    linkedin: string;
    tiktok: string;
    googleBusiness: string;
  };
  tracking: {
    ga4: string;
    clarity: string;
    googleVerification: string;
    bingVerification: string;
    yandexVerification: string;
  };
  ai: {
    allowTrainingBots: boolean;
  };
}

export interface MediaItem {
  id: string;
  name: string;
  alt: string;
  width: number;
  height: number;
  widths: number[];
  formats: string[];
  /** Ortalama renk – görsel yüklenirken arka plan (CLS/LCP dostu) */
  color: string;
  size: number;
  createdAt: string;
}

export interface Message {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  page: string;
  createdAt: string;
  read: boolean;
  consent?: ConsentProof;
}

/** Formdaki onay kutularının kanıtı: ne zaman, hangi metinler, hangi aydınlatma metni sürümü. */
export interface ConsentProof {
  at: string;
  ip: string;
  texts: string[];
  kvkkVersion: string;
  /** data/consent-notices.json içindeki, onaylanan aydınlatma metninin tam hâlinin anahtarı */
  kvkkHash?: string;
}

/** Mesaj silinse de saklanan onay kaydı. */
export interface ConsentRecord extends ConsentProof {
  id: string;
  messageId: string;
  name: string;
  phone: string;
}
