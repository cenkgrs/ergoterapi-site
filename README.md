# Ergoterapist Şeyma Gürses: web sitesi

Hızlı, SEO/GEO odaklı ve panelden yönetilen kişisel klinik sitesi.

- **Teknoloji:** Astro 7 (sunucu tarafı render, Node), JSON dosya deposu, sharp (görsel işleme).
- **Ziyaretçi tarafı:** Sayfalar sunucuda HTML olarak üretilir ve bellekte önbelleğe alınır. İstemci tarafında ~2 KB JavaScript çalışır. Fontlar Türkçe alt kümeye indirilmiştir (toplam ~54 KB).
- **Panel:** `/yonetim` adresinde.
  - Sayfa ekleme/silme, blok ekleme ve sıralama.
  - Başlık, metin ve görsel düzenleme.
  - Blog yazıları.
  - Görsel kütüphanesi: yüklenen görseller otomatik olarak AVIF/WebP'ye çevrilir ve çoklu boyutta üretilir.
  - İletişim formu mesajları ve site ayarları.

## Geliştirme

```bash
npm install
ADMIN_PASSWORD='en-az-12-karakter' npm run dev
```

- Site: http://localhost:4321
- Panel: http://localhost:4321/yonetim (şifre: `ADMIN_PASSWORD`. Değişken değiştirilince bir sonraki açılışta yeni şifre uygulanır.)

İçerik ilk açılışta `data/` klasörüne yazılır. `data/` silinirse başlangıç içeriği (`src/lib/seed.ts`) geri yüklenir.

## Test

```bash
npm run build && npm test     # duman testleri (tests/smoke.test.mjs)
npm run ci                    # tip kontrolü + derleme + testler (CI'daki ile aynı)
```

Testler derlenmiş sunucuyu geçici bir veri klasörüyle production modunda açar ve şunları kontrol eder:
- sitemap'teki her sayfanın 200 döndüğü ve title, açıklama, canonical, tek H1 ve JSON-LD içerdiği
- kırık iç bağlantı olmadığı
- 301, 404 ve panel koruması
- robots.txt
- güvenlik başlıkları
- panel girişi
- `content-updates/` dosyalarının uygulandığı
- mevzuat taraması: yasaklı tanıtım dili, fiyat, yorum, işaretlenmemiş "mesleki inceleme" iddiası, WhatsApp mesajında sağlık bilgisi

## Canlıya alma

`master` dalına her push'ta GitHub Actions testleri çalıştırır. Testler geçerse imajı derler ve sunucuya deploy eder. Kurulum adımları için **[DEPLOY.md](DEPLOY.md)** dosyasına bakın.

- `SITE_URL` derleme sırasında da kullanılır (canonical ve güvenilir alan adı). CI bunu `SITE_URL` değişkeninden alır.
- `SITE_ENV=production` olmayan her ortam otomatik olarak `noindex` olur ve `robots.txt` ile kapatılır.

## İçerik güncelleme (git ile)

Yeni metin bölümleri `content-updates/*.json` dosyası olarak eklenir ve push edilir. Her dosya canlıda **bir kez** uygulanır; sonraki panel düzenlemeleri ezilmez. Biçim için `content-updates/README.md` dosyasına bakın.

## Şeffaflık alanları

Sayfa ve yazılarda şu alanlar bulunur:
- **Mesleki inceleme:** onay kutusu, tarih ve inceleyen
- **Kaynaklar**
- **Bilgi kutusu** (yalnızca sayfalarda)

Ayarlarda ayrıca **İçerik sorumlusu** alanı vardır. İnceleme kutusu işaretlenmedikçe sitede ve schema'da inceleme iddiası (`reviewedBy`) yer almaz.

## Yedekleme

Tüm içerik, görseller ve mesajlar `data/` klasöründedir (sunucuda `ergoterapi_data` docker volume'u).

- Her kayıtta önceki sürüm `data/backups/` klasörüne kopyalanır (son 40 sürüm saklanır).
- Sunucuda her deploy öncesinde tam yedek alınır (`~/ergoterapi/backups`).

## Yapı

| Yol | İçerik |
|---|---|
| `src/lib/schema.ts` | Panel alanları ve blok türleri. Yeni blok eklerken buradan başlayın. |
| `src/lib/seo.ts` | Meta etiketleri ve Schema.org JSON-LD üretimi (yalnızca doldurulmuş gerçek veriler) |
| `src/lib/seed.ts` | İlk kurulum içerikleri (1. bölüm metinleri; hizmet ve blog metinleri geçici) |
| `src/components/blocks/` | Blokların görünümü |
| `src/pages/` | Rotalar: `sitemap.xml`, `robots.txt`, `llms.txt`, blog, panel ve API |
| `src/middleware.ts` | Önbellek, güvenlik başlıkları (CSP, HSTS), yönlendirmeler, panel koruması |
| `src/lib/updates.ts` | `content-updates/` dosyalarını bir kez uygulayan mekanizma |
| `deploy/` | Sunucu dosyaları: ortak Caddy proxy, compose, `deploy.sh` (yedek + sağlık kontrolü + geri dönüş) |
| `.github/workflows/ci-cd.yml` | Test → imaj → deploy hattı |
| `tests/` | Duman testleri |

## Metinler

Metinleri ChatGPT ile hazırlamak için `CHATGPT-METIN-PROMPTU.md` dosyasındaki promptu kullanın. SEO dokümanları `SEO-*.md` dosyalarındadır.
