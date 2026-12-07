# Teknik SEO raporu

## Rendering stratejisi
- **Astro 7 SSR (Node standalone):** Her istek sunucuda HTML olarak üretilir. Botlar içeriğin tamamını ilk yanıtta alır; hydration yoktur.
- **Bellek içi HTML önbelleği:** Önbellekte bulunan sayfalar ~1–5 ms TTFB ile sunulur. Panelden herhangi bir kayıt yapıldığında önbellek tamamen temizlenir, değişiklik anında yayına girer.
- **İstemci JS:** Tek modül, ~2 KB. Menü, çerez onayı, ölçüm olayları, form ve tıklayınca yüklenen harita içerir.

## Metadata altyapısı (`src/lib/seo.ts`)
- Her sayfaya özgü olanlar:
  - title ve meta açıklama (panelden girilir, girilmezse otomatik üretilir ve 160 karakterde kesilir)
  - canonical
  - robots (`max-image-preview:large`)
  - OG ve Twitter kartları
  - `article:*` etiketleri
- Sitenin tamamında: `lang="tr"`, `og:locale=tr_TR`, theme-color, manifest, ikonlar, RSS ve Search Console / Bing / Yandex doğrulama etiketleri (panelden).

## Structured data (JSON-LD @graph, tutarlı @id'ler)

| Düğüm | Nerede | Not |
|---|---|---|
| `MedicalBusiness` (`/#organization`) | Tüm sayfalar | NAP, geo, saatler, areaServed, sameAs, makesOffer. Yalnızca dolu alanlar yazılır. |
| `Person` (`/#person`) | Tüm sayfalar | jobTitle, alumniOf, hasCredential, memberOf, knowsAbout, sameAs |
| `WebSite` (`/#website`) | Tüm sayfalar | alternateName = uzman adı |
| `WebPage` / `AboutPage` / `ContactPage` / `CollectionPage` | Sayfa türüne göre | SSS bloğu varsa tür `[…, "FAQPage"]` olur ve soru-cevaplar `mainEntity`'ye eklenir |
| `BreadcrumbList` | Ana sayfa hariç | Görünür breadcrumb ile aynıdır |
| `Service` | Hizmet sayfaları | provider → organization, areaServed |
| `BlogPosting` | Blog yazıları | author → person, publisher → organization, tarih bilgileri, wordCount |

Not: Google, FAQ zengin sonuçlarını 2023'ten beri yalnızca devlet ve sağlık otoritesi sitelerinde gösteriyor. FAQPage verisi bu yüzden zengin sonuç için değil, anlam bütünlüğü ve AI aramaları için tutuluyor.

## Taranabilirlik
- `/sitemap.xml`: dinamik; lastmod ve image:image içerir, noindex sayfaları dışarıda bırakır.
- `/robots.txt`: dinamik; sitemap satırı içerir. Staging ortamında `Disallow: /` döner.
- `/llms.txt`: deneysel; sıralama faktörü değildir.
- `/blog/rss.xml`
- Panel (`/yonetim`) ve API: `noindex` + `X-Robots-Tag` + `Disallow`.
- Durum kodları: 200, 404 (gerçek), 301 (slash/www/https), 302 (panel girişi).

## Performans optimizasyonları
- Kritik CSS satır içinde (render-blocking istek yok). Fontlar alt kümelere ayrılmış ve preload edilmiş; `font-display: swap` + metrik ayarlı yedek font kullanılıyor.
- LCP görseli `<link rel=preload imagesrcset>` ve `fetchpriority=high` ile yükleniyor. Diğer görseller lazy.
- Görsellerde AVIF (q55) ve WebP (q78) kullanılıyor; 400/800/1200/1600/2000 px genişlikler üretiliyor. Dominant renk arka plan olarak veriliyor.
- `/_astro`, `/fonts` ve `/media` için 1 yıl `immutable` cache uygulanıyor.
- Google Haritalar iframe'i tıklanınca yükleniyor. GA4 ve Clarity yalnızca çerez onayından sonra yükleniyor.

## Güvenlik
- Başlıklar: CSP (`script-src 'self'` + GA/Clarity), HSTS (preload), X-Content-Type-Options, Referrer-Policy, Permissions-Policy, X-Frame-Options, COOP.
- Panel: scrypt şifre, HMAC imzalı httpOnly/SameSite=Strict/Secure çerez, giriş deneme sınırı, origin kontrolü (Astro `checkOrigin` + API kontrolü).
- Reverse proxy başlıklarına yalnızca `allowedDomains` için güvenilir; bu, IP sahteciliğine karşı korur.

## Ölçümler (Lighthouse 13, yerel, production modu, sıkıştırmasız)

| Sayfa | Mobil Perf | A11y | BP | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms |
| `/hizmetler/duyu-butunleme` | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms |
| `/blog/duyu-butunleme-bozuklugu-belirtileri` | 100 | 100 | 100 | 100 | 1.0 s | 0 | 0 ms |
| `/iletisim` | 100 | 100 | 100 | 100 | 0.8 s | 0 | 0 ms |
| `/` (desktop) | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms |

> Bunlar laboratuvar ölçümleridir. Gerçek kullanıcı verileri (CrUX ve Search Console'daki Core Web Vitals raporu) yayından ~28 gün sonra oluşur. Lighthouse puanı sıralama garantisi değildir.
