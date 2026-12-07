# SEO kontrol listesi

## ✅ Kodda tamamlananlar
- [x] SSR HTML: sayfaya özel title, description ve canonical; robots; OG ve Twitter etiketleri
- [x] JSON-LD @graph: MedicalBusiness, Person, WebSite, WebPage, FAQPage, Breadcrumb, Service, BlogPosting
- [x] Dinamik sitemap.xml (görseller dahil), robots.txt, llms.txt, RSS, manifest
- [x] 404, 301 ve trailing slash kuralları; staging ortamında noindex
- [x] AVIF/WebP, responsive görseller, LCP preload, CLS 0
- [x] Mobil sabit WhatsApp/Ara çubuğu, erişilebilirlik (Lighthouse 100)
- [x] KVKK uyumlu çerez onayı; GA4 ve Clarity yalnızca onay sonrası yükleniyor; dönüşüm olayları (`whatsapp_click`, `phone_click`, `email_click`, `generate_lead`)
- [x] Panelde SEO önizlemesi (Google snippet ve karakter sayacı) ve yayın kontrol listesi

## 🔧 Manuel yapılacaklar

### Yayından önce
- [x] 1. bölüm metinleri (ana sayfa, Hakkımda, Ergoterapi nedir, Hizmetler, SSS, İletişim) siteye aktarıldı.
- [ ] 2–4. bölümler: 7 hizmet sayfası ve blog yazıları. Hizmet sayfalarındaki metinler hâlâ geçicidir.
- [ ] Ruhsattaki resmî işletme adını kontrol et. Sitede "Ergoterapist Şeyma Gürses Özel Sağlık Meslek Hizmet Birimi" kullanılıyor (Panel > Ayarlar > Resmî unvan).
- [ ] Şeyma Hanım tüm metinleri okusun. Okuduğu sayfalarda Panel > sayfa > **Mesleki inceleme** kutusunu işaretleyip tarih girsin; işaretlenmeyen sayfada inceleme bilgisi gösterilmez.
- [ ] Panel > Ayarlar > **İçerik sorumlusu** alanlarını doldur.
- [ ] Çalışılan yaş aralığı, telefon, WhatsApp, e-posta ve açılış/kapanış saatlerini gir.
- [ ] Uzaktan sağlık hizmeti izni yoksa online görüşme tanıtımı yapılmamalı (şu an yapılmıyor).
- [ ] Profesyonel fotoğraflar çek: Şeyma Hanım'ın portresi, terapi odası, materyaller. Veli izni olmadan çocuk yüzü kullanma.
- [ ] Panel > Ayarlar'ı eksiksiz doldur. NAP bilgileri, Google Business Profile ile **harfi harfine** aynı olmalı.
- [ ] Alan adları: `ergoterapistseyma.com` (ana, www'siz) ve `seymagurses.com` (301). Kurulum için DEPLOY.md'ye bak.
- [ ] Logo ve 1200×630 paylaşım görseli yükle.
- [ ] KVKK metnini bir hukukçuya kontrol ettir.

### Google Business Profile (yerel aramada en belirleyici adım)
- [ ] Profil aç. Kategori: "Ergoterapist" (Occupational therapist).
- [ ] Adres, telefon ve saatleri sitedekiyle aynı gir. Web sitesi alanına ana sayfa URL'sini yaz.
- [ ] Hizmetleri ekle (sitedeki hizmet adlarıyla aynı). Açıklamayı ChatGPT çıktısından al.
- [ ] En az 10 fotoğraf yükle: dış cephe, giriş, oda.
- [ ] Doğrulamayı tamamla (video veya posta).
- [ ] Profil linkini Panel > Ayarlar > Sosyal medya > Google Business Profile alanına gir.
- [ ] Not: Google yorumlarını organik olarak toplamak serbesttir, ancak yorumları sitede reklam amaçlı yayınlamak yasaktır.

### Search Console ve Bing
- [ ] Search Console'da Domain property ekle (DNS TXT ile) ve `sitemap.xml` gönder.
- [ ] Bing Webmaster Tools'a Search Console'dan içe aktar.
- [ ] URL denetimiyle ana sayfa ve Hakkımda için indeksleme iste.

### Instagram ve isim araması
- [ ] Bio'ya site linkini koy. Kullanıcı adı `erg.seymayilmaz` olduğu için profildeki **İsim** alanına mutlaka "Şeyma Gürses | Ergoterapist" yaz; isim araması bu alanla eşleşir.
- [x] Instagram profil URL'si girildi. Schema'daki `sameAs` bağlantısı, Google'ın site ile Instagram'ı aynı kişi olarak eşleştirmesine yardım eder.
- [ ] Reklam linklerinde UTM kullan (örn. `?utm_source=instagram&utm_medium=paid`). Canonical etiketi bu parametreleri zaten temizler.

### Yayından sonra
- [ ] PageSpeed Insights'ı gerçek alan adıyla çalıştır.
- [ ] Rich Results Test ve Schema Markup Validator ile ana sayfa, bir hizmet ve bir blog sayfasını kontrol et.
- [ ] `https://alanadi.com/robots.txt` adresinde "Disallow: /" **olmadığını** doğrula. `SITE_ENV=production` olmalı.
- [ ] http, non-www ve sonda `/` olan adreslerin tek adımda 301 verdiğini kontrol et.
- [ ] İletişim formundan test mesajı gönder ve panelde görüldüğünü kontrol et.

## Takip planı
- **Haftalık:**
  - Panelde mesajları kontrol et.
  - 1 blog yazısı yayınla.
  - Instagram'da yazıyı paylaş.
- **Aylık:**
  - Search Console'da sorgular, CTR ve indeksleme hatalarına bak.
  - Düşük CTR'li sayfaların SEO başlığını güncelle.
  - GBP'ye en az 2 gönderi ekle.
- **3 ayda bir:**
  - Rakip kontrolü yap.
  - İçerik planını Search Console verisiyle güncelle.
  - Yedekleri kontrol et (`data/`).
