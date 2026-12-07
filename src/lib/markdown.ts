import { Marked } from 'marked';

/* Ham HTML kapatılır (panel girdisi güvenli kalır); dış bağlantılar yeni sekmede açılır. */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const md = new Marked({ gfm: true, breaks: false });
md.use({
  renderer: {
    html: ({ text }) => esc(text),
    link({ href, title, tokens }) {
      const label = this.parser.parseInline(tokens);
      const safe = /^(javascript|data|vbscript):/i.test(href) ? '#' : href;
      const ext = /^https?:\/\//.test(safe);
      const t = title ? ` title="${esc(title)}"` : '';
      return `<a href="${esc(safe)}"${t}${ext ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`;
    },
  },
});

export function renderMd(src?: unknown): string {
  if (!src || typeof src !== 'string') return '';
  return md.parse(src, { async: false }) as string;
}

export function renderInline(src?: unknown): string {
  if (!src || typeof src !== 'string') return '';
  return md.parseInline(src, { async: false }) as string;
}

/** Düz metin (meta açıklama, schema, llms.txt için). */
export function plain(src?: unknown): string {
  if (!src || typeof src !== 'string') return '';
  return src
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
