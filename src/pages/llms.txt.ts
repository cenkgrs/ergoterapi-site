import type { APIRoute } from 'astro';
import { getSettings, publishedPages, publishedPosts, servicePages } from '../lib/content';
import { abs } from '../lib/env';
import { plain } from '../lib/markdown';
import { fullAddress, pagePath } from '../lib/site';
import { DAY_TR } from '../lib/schema';

/* llms.txt: yapay zekâ asistanlarına sitenin özetini sunan deneysel standart (llmstxt.org). */
export const GET: APIRoute = () => {
  const s = getSettings();
  const b = s.business;
  const others = publishedPages().filter((p) => p.kind !== 'service' && !p.seo.noindex);
  const facts = [
    `Uzman: ${s.person.name} (${s.person.jobTitle})`,
    b.areaServed.length && `Hizmet bölgeleri: ${b.areaServed.join(', ')} / ${b.city}`,
    fullAddress(s) && `Adres: ${fullAddress(s)}`,
    b.phone && `Telefon: ${b.phone}`,
    b.email && `E-posta: ${b.email}`,
    ...b.hours.filter((h) => h.days?.length).map((h) => `Çalışma saatleri: ${h.days.map((d) => DAY_TR[d] || d).join(', ')} ${h.opens}–${h.closes}`),
    b.hoursNote && `Not: ${b.hoursNote}`,
    s.person.alumniOf.length && `Eğitim: ${s.person.alumniOf.join('; ')}`,
    s.person.credentials.length && `Eğitimler/sertifikalar: ${s.person.credentials.join('; ')}`,
    s.social.instagram && `Instagram: ${s.social.instagram}`,
  ].filter(Boolean);
  const body = [
    `# ${s.site.name}`,
    '',
    `> ${s.site.description}`,
    '',
    ...facts.map((f) => `- ${f}`),
    '',
    '## Hizmetler',
    ...servicePages().map((p) => `- [${p.title}](${abs(pagePath(p.slug))}): ${plain(p.card?.summary)}`),
    '',
    '## Sayfalar',
    ...others.map((p) => `- [${p.nav.label || p.title}](${abs(pagePath(p.slug))}): ${plain(p.seo.description)}`),
    '',
    '## Blog',
    ...publishedPosts().map((p) => `- [${p.title}](${abs(`/blog/${p.slug}`)}): ${plain(p.excerpt)}`),
    '',
    '## Not',
    '- Sitedeki içerikler bilgilendirme amaçlıdır; tanı ve tedavi yerine geçmez. Tanı hekim tarafından konur.',
    '',
  ].join('\n');
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
