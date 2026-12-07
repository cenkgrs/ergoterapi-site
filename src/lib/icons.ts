/* Hafif, satır içi SVG ikon seti (stroke tabanlı, currentColor). */
const p = (d: string) => d;

export const ICONS: Record<string, { label: string; path: string }> = {
  puzzle: { label: 'Yapboz', path: p('M10 3a2 2 0 0 1 4 0v2h4a1 1 0 0 1 1 1v4h-2a2 2 0 0 0 0 4h2v4a1 1 0 0 1-1 1h-4v-2a2 2 0 0 0-4 0v2H6a1 1 0 0 1-1-1v-4h2a2 2 0 0 0 0-4H5V6a1 1 0 0 1 1-1h4z') },
  hand: { label: 'El', path: p('M8 13V5.5a1.5 1.5 0 0 1 3 0V12m0-6.5v-1a1.5 1.5 0 0 1 3 0V12m0-6a1.5 1.5 0 0 1 3 0v6m0-3.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-4.6-2.2L5 15.5a1.6 1.6 0 0 1 2.4-2.1L8 14') },
  brain: { label: 'Beyin', path: p('M9.5 3A2.5 2.5 0 0 0 7 5.5v.1A3 3 0 0 0 5 11a3 3 0 0 0 1 5.2V17a3 3 0 0 0 5 2.2V4.3A2.5 2.5 0 0 0 9.5 3zm5 0A2.5 2.5 0 0 1 17 5.5v.1a3 3 0 0 1 2 5.4 3 3 0 0 1-1 5.2V17a3 3 0 0 1-5 2.2') },
  heart: { label: 'Kalp', path: p('M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9z') },
  pencil: { label: 'Kalem', path: p('M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zm9.5-13.5 4 4') },
  child: { label: 'Çocuk', path: p('M12 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zm-6 3 6 1 6-1M12 11v4m0 0-3 6m3-6 3 6') },
  spoon: { label: 'Kaşık / Beslenme', path: p('M7 3c-1.7 0-3 2-3 4.5S5.3 12 7 12s3-2 3-4.5S8.7 3 7 3zm0 9v9M15 3v6a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3m-2 0v18') },
  balance: { label: 'Denge', path: p('M12 4v16M5 20h14M6 8h12M6 8l-3 6a3 3 0 0 0 6 0L6 8zm12 0-3 6a3 3 0 0 0 6 0l-3-6z') },
  sparkle: { label: 'Parıltı', path: p('M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zm7 12 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z') },
  home: { label: 'Ev', path: p('M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1v-8z') },
  school: { label: 'Okul', path: p('M3 9l9-5 9 5-9 5-9-5zm4 2.5V16c0 1.7 2.2 3 5 3s5-1.3 5-3v-4.5M21 9v6') },
  users: { label: 'Aile', path: p('M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm-6 9a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6 6 0 0 1 3 5.5') },
  target: { label: 'Hedef', path: p('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2z') },
  leaf: { label: 'Yaprak', path: p('M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19l7-7') },
  chat: { label: 'Görüşme', path: p('M4 5h16v11H8l-4 4V5zm4 5h8m-8-3h5') },
  clipboard: { label: 'Değerlendirme', path: p('M9 4h6v3H9V4zM7 5H5v16h14V5h-2M8 12l2.5 2.5L16 9') },
  phone: { label: 'Telefon', path: p('M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z') },
  whatsapp: { label: 'WhatsApp', path: p('M4 20l1.3-4A8 8 0 1 1 8.3 19L4 20zm5.2-11.5c-.3 1.6.7 3.8 2.6 5.3 1.4 1.1 2.8 1.6 3.8 1.2l.7-1.2-2-1-.8.8c-1-.4-2.1-1.4-2.6-2.4l.8-.8-.9-2-1.2.3') },
  pin: { label: 'Konum', path: p('M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z') },
  clock: { label: 'Saat', path: p('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-13v4.5l3 2') },
  mail: { label: 'E-posta', path: p('M3 6h18v12H3V6zm0 0 9 7 9-7') },
  instagram: { label: 'Instagram', path: p('M4 8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8zm8 7.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm5-9h.01') },
  arrow: { label: 'Ok', path: p('M5 12h14m-5-5 5 5-5 5') },
  check: { label: 'Onay', path: p('M5 12.5 10 17l9-10') },
  plus: { label: 'Artı', path: p('M12 5v14M5 12h14') },
  menu: { label: 'Menü', path: p('M4 7h16M4 12h16M4 17h16') },
  close: { label: 'Kapat', path: p('M6 6l12 12M18 6 6 18') },
};

export const ICON_OPTIONS = Object.entries(ICONS).map(([value, v]) => ({ value, label: v.label }));
