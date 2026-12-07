import type { APIRoute } from 'astro';
import { addMessage, archiveNotice, publishedPages } from '../../lib/content';
import { CONSENTS } from '../../lib/consent';
import { rateLimit } from '../../lib/auth';

const json = (data: unknown, status = 200) => Response.json(data, { status });
const str = (v: FormDataEntryValue | null, max: number) => String(v ?? '').trim().slice(0, max);

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!rateLimit(`contact:${clientAddress}`, 5, 60 * 60_000)) return json({ error: 'Çok fazla deneme yapıldı. Lütfen daha sonra tekrar deneyin veya telefonla ulaşın.' }, 429);
  const fd = await request.formData();
  if (str(fd.get('website'), 100)) return json({ message: 'Teşekkürler.' }); // bot tuzağı
  const name = str(fd.get('name'), 80);
  const phone = str(fd.get('phone'), 30);
  const email = str(fd.get('email'), 120);
  const message = str(fd.get('message'), 2000);
  if (!name || !phone || !message) return json({ error: 'Lütfen ad, telefon ve mesaj alanlarını doldurun.' }, 400);
  if (CONSENTS.some((c) => !fd.get(c.name))) return json({ error: 'Devam etmek için aydınlatma metnini onaylayın.' }, 400);
  if (!/^[+\d\s()-]{7,}$/.test(phone)) return json({ error: 'Telefon numarası geçerli görünmüyor.' }, 400);
  const kvkk = publishedPages().find((p) => p.slug === 'kvkk');
  const consent = { at: new Date().toISOString(), ip: clientAddress, texts: CONSENTS.map((c) => c.text), kvkkVersion: kvkk?.updatedAt ?? '', kvkkHash: archiveNotice(kvkk) };
  addMessage({ name, phone, email, message, page: str(fd.get('page'), 200), consent });
  return json({ message: 'Mesajınız alındı. En kısa sürede size dönüş yapılacaktır.' });
};
