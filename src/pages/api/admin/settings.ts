import type { APIRoute } from 'astro';
import { saveSettings, getSettings } from '../../../lib/content';
import type { Settings } from '../../../lib/types';

const isUrl = (u: string) => !u || /^https:\/\/[^\s]+$/.test(u);

export const POST: APIRoute = async ({ request }) => {
  const s = (await request.json()) as Settings;
  for (const [k, v] of Object.entries(s.social || {})) {
    if (!isUrl(String(v || ''))) return Response.json({ error: `Sosyal medya > ${k}: adres https:// ile başlamalı.` }, { status: 400 });
  }
  if (s.business?.lat && isNaN(Number(s.business.lat))) return Response.json({ error: 'Enlem sayı olmalı (örn. 41.0345).' }, { status: 400 });
  if (s.business?.lng && isNaN(Number(s.business.lng))) return Response.json({ error: 'Boylam sayı olmalı (örn. 28.6721).' }, { status: 400 });
  if (s.tracking?.ga4 && !/^G-[A-Z0-9]+$/.test(s.tracking.ga4)) return Response.json({ error: 'GA4 kimliği G-XXXXXXX biçiminde olmalı.' }, { status: 400 });
  saveSettings(s);
  return Response.json({ ok: true, doc: getSettings() });
};
