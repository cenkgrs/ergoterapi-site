# SEO denetimi

## Başlangıç durumu
Proje sıfırdan kuruldu; denetlenecek mevcut bir site yoktu. Bu yüzden mimari en baştan "SEO önce gelir" yaklaşımıyla tasarlandı. Aşağıdaki riskler kurulum sırasında tespit edildi ve giderildi.

## Bulgular ve çözümler

| Önem | Konu | Çözüm | Durum |
|---|---|---|---|
| Critical | SPA/CSR kaynaklı içerik görünmezliği | Tüm sayfalar sunucuda HTML olarak üretiliyor. İçerik ve bağlantılar JavaScript olmadan da görünüyor. | ✅ |
| Critical | Staging'in indekslenmesi | `SITE_ENV≠production` iken `noindex` meta etiketi, `X-Robots-Tag` başlığı ve `Disallow: /` birlikte devreye giriyor. | ✅ |
| Critical | Sağlık reklam mevzuatı (YMYL ve yönetmelik) | Seed metinlerinde ve ChatGPT promptunda fiyat, yorum, "en iyi" ve garanti dili yasaklandı. Panelde uyarı var. | ✅ |
| High | Canonical, trailing slash ve çift slash | Tek canonical biçim kullanılıyor (`/yol`, sonda `/` yok). Diğer biçimler 301 ile yönleniyor. | ✅ |
| High | www/non-www ve http→https | Caddy tek adımda (zincirsiz) 301 yapıyor. HSTS etkin. | ✅ (deploy ile) |
| High | Yerel SEO verisi | MedicalBusiness şeması (NAP, saatler, konum, hizmet bölgeleri) panelden besleniyor. Boş alanlar şemaya yazılmıyor. | ✅ |
| High | Kişi aramaları ("Şeyma Gürses") | `Person` entity'si oluşturuldu: `sameAs` (Instagram), Hakkımda sayfası (`AboutPage`) ve marka adında uzman adı. | ✅ |
| High | Doğru 404 durum kodu | Bilinmeyen URL'ler gerçek 404 döndürüyor (soft 404 yok). | ✅ |
| Medium | Görsel performansı | Görseller AVIF/WebP formatında, `srcset` ile, `width/height` tanımlı ve LCP preload'lu sunuluyor. | ✅ |
| Medium | Font kaynaklı CLS/LCP | Türkçe alt küme (~54 KB) kullanılıyor; `size-adjust` ayarlı yedek fontlar ve preload var. | ✅ |
| Medium | Sosyal önizleme (Instagram/WhatsApp) | Her görsel için 1200×630 JPEG OG görseli otomatik üretiliyor. | ✅ |
| Medium | AI crawler politikası | Arama botlarına izin var. Eğitim botları varsayılan olarak kapalı ve panelden açılabiliyor. | ✅ |
| Low | Sıkıştırma (gzip/zstd) | Node sıkıştırma yapmıyor; Caddy `encode zstd gzip` ile yapıyor. Lighthouse'taki "document latency" uyarısı yalnızca yerel testte görülüyor. | ✅ (deploy ile) |
| Low | Kullanılmayan CSS | Tek ve küçük bir CSS dosyası (~7 KB gzip) satır içi veriliyor. Bilinçli olarak tercih edildi: ek istek yok. | Kabul |

## Kalan işler (proje dışı)
- Gerçek içeriklerin girilmesi (ChatGPT promptu hazır).
- Gerçek NAP bilgileri, fotoğraflar ve eğitim bilgilerinin girilmesi.
- Google Business Profile, Search Console ve Bing Webmaster kurulumları (`SEO-CHECKLIST.md`).
- KVKK metninin bir hukukçu tarafından gözden geçirilmesi.
- Kurumun ruhsat türünün kontrol edilmesi: serbest meslek mi, sağlık kuruluşu mu? Tabelada ve sitede "klinik" ifadesinin kullanılabilirliği buna bağlıdır. Site adı bu nedenle "Ergoterapist Şeyma Gürses" olarak ayarlandı.
