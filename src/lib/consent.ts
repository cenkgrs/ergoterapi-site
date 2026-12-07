/*
 * İletişim formu onayı. Formda gösterilen metin ile kayda geçen metin aynı
 * kaynaktan gelir; metin değişirse eski kayıtlar o anki metni korur.
 * Yurt dışına aktarım dahil ayrıntılar aydınlatma metninde (/kvkk) yer alır;
 * onaylanan aydınlatma metninin tam hâli de onay kaydıyla birlikte arşivlenir.
 */
export const CONSENTS = [
  {
    name: 'kvkk',
    text: 'Aydınlatma metnini okudum, onaylıyorum.',
  },
] as const;
