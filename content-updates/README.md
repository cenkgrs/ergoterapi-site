# İçerik güncellemeleri (git ile)

Bu klasördeki `*.json` dosyaları sunucu açılışında **ad sırasıyla** ve her biri **yalnızca bir kez** uygulanır.
Uygulananların listesi sunucuda `data/applied-updates.json` dosyasında tutulur.

- Dosya adı sıralamayı belirler: `2026-12-15-01-hizmet-metinleri.json` gibi tarihle başlayın.
- Her dosyanın benzersiz bir `"id"` alanı olmalıdır. Uygulanmış bir dosyayı **değiştirmeyin**; düzeltme için yeni dosya ekleyin.
- Sayfalar `id` ile eşleşir (adres içindeki `/` yerine `-`; ana sayfa `home`). Var olan sayfada yalnızca verilen alanlar değişir; `blocks` verilirse blok listesi tümüyle değişir.
- Uygulanan sayfanın "son güncelleme" tarihi otomatik olarak uygulama anına ayarlanır.
- Hatalı dosya uygulanmaz, sonrakiler bekler; hata sunucu loguna yazılır. CI testleri dosyaları deploy'dan önce doğrular.

Biçim için `src/lib/updates.ts` dosyasının başındaki açıklamaya bakın.
