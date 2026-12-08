/*
 * Merkezî SEO katmanı: meta etiketleri ve Schema.org JSON-LD @graph üretimi.
 * Yalnızca panelde gerçekten doldurulmuş bilgiler şemaya girer (uydurma veri yok).
 */
import { abs, SITE_URL } from './env';
import { getMediaItem, getPageBySlug, servicePages } from './content';
import { mediaUrl, ogUrl } from './media';
import { plain } from './markdown';
import { pagePath, type Crumb } from './site';
import type { BlockBase, ImageRef, Page, Post, Review, Settings, Source } from './types';

export const ID = {
  org: `${SITE_URL}/#organization`,
  person: `${SITE_URL}/#person`,
  website: `${SITE_URL}/#website`,
};

type Node = Record<string, unknown>;
const clean = <T extends Node>(o: T): T =>
  Object.fromEntries(
    Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0)),
  ) as T;

export interface Meta {
  title: string;
  description: string;
  canonical: string;
  robots: string;
  ogType: 'website' | 'article' | 'profile';
  image?: { url: string; width: number; height: number; alt: string };
  published?: string;
  modified?: string;
}

const INDEX = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
const NOINDEX = 'noindex, follow';

export function imageMeta(ref: ImageRef | undefined, fallbackAlt: string) {
  const m = getMediaItem(ref?.id);
  if (!m) return undefined;
  return { url: abs(ogUrl(m)), width: 1200, height: 630, alt: ref?.alt || m.alt || fallbackAlt };
}

export function defaultImage(s: Settings) {
  return (
    imageMeta(s.site.defaultOgImage, s.site.name) ||
    imageMeta(s.person.photo, s.person.name) ||
    // Panelde görsel yoksa: marka renkleriyle hazırlanmış paylaşım kartı (public/og-default.jpg)
    { url: abs('/og-default.jpg'), width: 1200, height: 630, alt: `${s.person.name} – ${s.site.tagline || s.site.name}` }
  );
}

export function truncate(s: string, n = 160) {
  const t = plain(s);
  if (t.length <= n) return t;
  return t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…';
}

function firstText(blocks: BlockBase[]): string {
  for (const b of blocks) for (const k of ['intro', 'text', 'body']) if (typeof b[k] === 'string' && b[k]) return b[k] as string;
  return '';
}

function heroImage(p: Page) {
  const b = p.blocks.find((x) => x.type === 'hero' || x.type === 'pageHeader');
  return b ? imageMeta(b.image as ImageRef, String(b.title || p.title)) : undefined;
}

export function pageMeta(p: Page, s: Settings): Meta {
  return {
    title: p.seo.title || (p.slug ? `${p.title} | ${s.site.name}` : s.site.name),
    description: truncate(p.seo.description || firstText(p.blocks) || s.site.description),
    canonical: abs(pagePath(p.slug)),
    robots: p.seo.noindex ? NOINDEX : INDEX,
    ogType: p.schemaType === 'AboutPage' ? 'profile' : 'website',
    image: imageMeta(p.seo.ogImage, p.title) || imageMeta(p.card?.image, p.title) || heroImage(p) || defaultImage(s),
    // Sayfalarda tarih gösterilmez (arama sonucunda "x saat önce" çıkmasın); yalnızca blog yazılarında var.
  };
}

export function postMeta(p: Post, s: Settings): Meta {
  return {
    title: p.seo.title || `${p.title} | ${s.site.shortName}`,
    description: truncate(p.seo.description || p.excerpt || p.body),
    canonical: abs(`/blog/${p.slug}`),
    robots: p.seo.noindex ? NOINDEX : INDEX,
    ogType: 'article',
    image: imageMeta(p.seo.ogImage, p.title) || imageMeta(p.cover, p.title) || defaultImage(s),
    published: p.publishedAt,
    modified: p.updatedAt,
  };
}

export function listMeta(s: Settings, o: { title: string; description: string; path: string }): Meta {
  return { ...o, canonical: abs(o.path), robots: INDEX, ogType: 'website', image: defaultImage(s) };
}

/* ---------------- JSON-LD ---------------- */

function imageObject(ref: ImageRef | undefined, caption: string) {
  const m = getMediaItem(ref?.id);
  if (!m) return undefined;
  const u = mediaUrl(m, 1200);
  return clean({ '@type': 'ImageObject', url: abs(u.url), contentUrl: abs(u.url), width: u.width, height: u.height, caption: ref?.alt || m.alt || caption });
}

function sameAs(s: Settings) {
  const x = s.social;
  return [x.instagram, x.googleBusiness, x.facebook, x.youtube, x.tiktok, x.linkedin].filter(Boolean);
}

const areas = (s: Settings) => s.business.areaServed.map((a) => ({ '@type': 'AdministrativeArea', name: `${a}, ${s.business.city || 'İstanbul'}` }));

export function businessNode(s: Settings): Node {
  const b = s.business;
  const address =
    b.street || b.district
      ? clean({ '@type': 'PostalAddress', streetAddress: b.street, addressLocality: b.district, addressRegion: b.city, postalCode: b.postalCode, addressCountry: b.country || 'TR' })
      : undefined;
  const logo = imageObject(s.site.logo, s.site.name);
  return clean({
    '@type': b.schemaType || 'MedicalBusiness',
    '@id': ID.org,
    name: s.site.name,
    alternateName: s.site.shortName !== s.site.name ? s.site.shortName : undefined,
    legalName: b.legalName,
    description: s.site.description,
    slogan: s.site.tagline,
    url: abs('/'),
    logo,
    image: imageObject(s.person.photo, s.person.name) || logo || defaultImage(s)?.url,
    telephone: b.phone,
    email: b.email,
    address,
    geo: b.lat && b.lng ? { '@type': 'GeoCoordinates', latitude: Number(b.lat), longitude: Number(b.lng) } : undefined,
    hasMap: b.mapsUrl,
    areaServed: areas(s),
    openingHoursSpecification: b.hours
      .filter((h) => h.days?.length && h.opens && h.closes)
      .map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.days.map((d) => `https://schema.org/${d}`), opens: h.opens, closes: h.closes })),
    priceRange: b.priceRange,
    foundingDate: b.foundingDate,
    founder: { '@id': ID.person },
    employee: { '@id': ID.person },
    knowsAbout: s.person.knowsAbout,
    sameAs: sameAs(s),
    makesOffer: servicePages().map((p) => ({ '@type': 'Offer', itemOffered: { '@id': `${abs(pagePath(p.slug))}#service` } })),
  });
}

export function personNode(s: Settings): Node {
  const about = getPageBySlug('hakkimda');
  return clean({
    '@type': 'Person',
    '@id': ID.person,
    name: s.person.name,
    jobTitle: s.person.jobTitle,
    description: s.person.shortBio,
    url: about ? abs('/hakkimda') : abs('/'),
    image: imageObject(s.person.photo, s.person.name),
    worksFor: { '@id': ID.org },
    hasOccupation: clean({ '@type': 'Occupation', name: s.person.jobTitle || 'Ergoterapist', occupationLocation: s.business.city ? { '@type': 'City', name: s.business.city } : undefined }),
    alumniOf: s.person.alumniOf.map((name) => ({ '@type': 'EducationalOrganization', name })),
    hasCredential: s.person.credentials.map((name) => ({ '@type': 'EducationalOccupationalCredential', name })),
    memberOf: s.person.memberOf.map((name) => ({ '@type': 'Organization', name })),
    knowsAbout: s.person.knowsAbout,
    knowsLanguage: 'tr',
    sameAs: [s.social.instagram, s.social.linkedin].filter(Boolean),
  });
}

function websiteNode(s: Settings): Node {
  const alt = [s.person.name, s.site.shortName].filter((x, i, a) => x && a.indexOf(x) === i && x !== s.site.name);
  return clean({ '@type': 'WebSite', '@id': ID.website, url: abs('/'), name: s.site.name, alternateName: alt, description: s.site.description, inLanguage: 'tr-TR', publisher: { '@id': ID.org } });
}

function breadcrumbNode(url: string, crumbs: Crumb[]): Node | undefined {
  if (crumbs.length < 2) return undefined;
  return { '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })) };
}

const qa = (list: { q: string; a: string }[]) =>
  list.filter((x) => x.q && x.a).map((x) => ({ '@type': 'Question', name: plain(x.q), acceptedAnswer: { '@type': 'Answer', text: plain(x.a) } }));

const base = (s: Settings) => [businessNode(s), personNode(s), websiteNode(s)];
const graph = (nodes: (Node | undefined)[]) => ({ '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) });

/** İnceleme yalnızca işaretlendiyse ve tarihi varsa gösterilir / schema'ya yazılır. */
export function reviewInfo(r: Review | undefined, s: Settings) {
  if (!r?.reviewed || !r.date) return null;
  const name = (r.name || '').trim() || s.person.name;
  const isPerson = !r.name || r.name.trim() === s.person.name;
  return { name, title: (r.title || '').trim() || (isPerson ? s.person.jobTitle : ''), date: r.date.slice(0, 10), isPerson };
}
export const safeSources = (list?: Source[]) =>
  (list || []).filter((x) => x?.title?.trim() && /^https?:\/\//i.test(x.url || '')).map((x) => ({ ...x, title: x.title.trim(), publisher: (x.publisher || '').trim() }));

function reviewSchema(r: Review | undefined, s: Settings) {
  const rv = reviewInfo(r, s);
  if (!rv) return {};
  return {
    reviewedBy: rv.isPerson ? { '@id': ID.person } : clean({ '@type': 'Person', name: rv.name, jobTitle: rv.title || undefined }),
    lastReviewed: rv.date,
  };
}
const citations = (list?: Source[]) => {
  const c = safeSources(list).map((x) => clean({ '@type': 'CreativeWork', name: x.title, url: x.url, publisher: x.publisher ? { '@type': 'Organization', name: x.publisher } : undefined }));
  return c.length ? c : undefined;
};

export function pageGraph(p: Page, s: Settings, meta: Meta, crumbs: Crumb[]): Node {
  const url = meta.canonical;
  const faqs = qa(p.blocks.filter((b) => b.type === 'faq').flatMap((b) => (b.items as { q: string; a: string }[]) || []));
  const types: string[] = [p.schemaType || 'WebPage'];
  if (faqs.length && !types.includes('FAQPage')) types.push('FAQPage');
  const isService = p.kind === 'service';
  return graph([
    ...base(s),
    clean({
      '@type': types.length === 1 ? types[0] : types,
      '@id': `${url}#webpage`,
      url,
      name: meta.title,
      description: meta.description,
      inLanguage: 'tr-TR',
      isPartOf: { '@id': ID.website },
      about: p.schemaType === 'AboutPage' ? { '@id': ID.person } : isService ? { '@id': `${url}#service` } : { '@id': ID.org },
      mainEntity: faqs.length ? faqs : p.schemaType === 'AboutPage' ? { '@id': ID.person } : undefined,
      primaryImageOfPage: meta.image ? { '@type': 'ImageObject', url: meta.image.url } : undefined,
      breadcrumb: crumbs.length > 1 ? { '@id': `${url}#breadcrumb` } : undefined,
      author: { '@id': ID.person },
      ...reviewSchema(p.review, s),
      citation: citations(p.sources),
    }),
    breadcrumbNode(url, crumbs),
    isService
      ? clean({
          '@type': 'Service',
          '@id': `${url}#service`,
          name: p.title,
          serviceType: p.title,
          description: plain(p.card?.summary) || meta.description,
          url,
          provider: { '@id': ID.org },
          areaServed: areas(s),
          audience: { '@type': 'PeopleAudience', audienceType: 'Çocuklar ve aileleri' },
        })
      : undefined,
  ]);
}

export function postGraph(p: Post, s: Settings, meta: Meta, crumbs: Crumb[]): Node {
  const url = meta.canonical;
  const faqs = qa(p.faq);
  const words = plain(p.body).split(/\s+/).length;
  return graph([
    ...base(s),
    clean({ '@type': faqs.length ? ['WebPage', 'FAQPage'] : 'WebPage', '@id': `${url}#webpage`, url, name: meta.title, description: meta.description, inLanguage: 'tr-TR', isPartOf: { '@id': ID.website }, breadcrumb: { '@id': `${url}#breadcrumb` }, mainEntity: faqs.length ? faqs : undefined, ...reviewSchema(p.review, s) }),
    breadcrumbNode(url, crumbs),
    clean({
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      headline: p.title,
      description: meta.description,
      url,
      mainEntityOfPage: { '@id': `${url}#webpage` },
      image: imageObject(p.cover, p.title) || meta.image?.url,
      datePublished: p.publishedAt,
      dateModified: p.updatedAt,
      author: { '@id': ID.person },
      publisher: { '@id': ID.org },
      inLanguage: 'tr-TR',
      wordCount: words,
      citation: citations(p.sources),
      timeRequired: `PT${Math.max(1, Math.round(words / 200))}M`,
    }),
  ]);
}

export function listGraph(s: Settings, meta: Meta, type: string, crumbs: Crumb[], extra: Node = {}): Node {
  const url = meta.canonical;
  return graph([
    ...base(s),
    clean({ '@type': type, '@id': `${url}#webpage`, url, name: meta.title, description: meta.description, inLanguage: 'tr-TR', isPartOf: { '@id': ID.website }, breadcrumb: crumbs.length > 1 ? { '@id': `${url}#breadcrumb` } : undefined, ...extra }),
    breadcrumbNode(url, crumbs),
  ]);
}

/** JSON-LD'yi <script> içine güvenle gömmek için "<" karakterini kaçırır. */
const LT = '\\' + 'u003c';
export const ldJson = (o: unknown) => JSON.stringify(o).replace(/</g, LT);
