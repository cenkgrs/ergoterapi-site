import type { APIRoute } from 'astro';
import { abs, IS_PROD } from '../lib/env';
import { getSettings } from '../lib/content';

/* Arama botları serbest; model eğitimi botları panelden açılıp kapatılabilir. */
const TRAINING_BOTS = ['GPTBot', 'Google-Extended', 'CCBot', 'anthropic-ai', 'ClaudeBot', 'Applebot-Extended', 'Bytespider', 'meta-externalagent', 'cohere-ai', 'Diffbot', 'Omgilibot', 'Amazonbot'];
const SEARCH_BOTS = ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User', 'DuckAssistBot', 'Bingbot', 'Googlebot', 'YandexBot'];

export const GET: APIRoute = () => {
  if (!IS_PROD) return new Response('User-agent: *\nDisallow: /\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
  const allowTraining = getSettings().ai.allowTrainingBots;
  const lines = [
    '# Arama motorları ve yapay zekâ arama botları',
    ...SEARCH_BOTS.map((b) => `User-agent: ${b}`),
    'Allow: /',
    'Disallow: /yonetim',
    'Disallow: /api/',
    '',
    '# Model eğitimi botları',
    ...TRAINING_BOTS.map((b) => `User-agent: ${b}`),
    allowTraining ? 'Allow: /' : 'Disallow: /',
    '',
    'User-agent: *',
    'Allow: /',
    'Disallow: /yonetim',
    'Disallow: /api/',
    '',
    `Sitemap: ${abs('/sitemap.xml')}`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
