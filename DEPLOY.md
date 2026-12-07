# Kurulum ve otomatik yayın (Turhost VPS + Cloudflare + GitHub Actions)

```
git push (master)
   └─ GitHub Actions
        ├─ Test: tip kontrolü → derleme → duman testleri (tests/)
        └─ Deploy (yalnızca testler geçerse)
             ├─ Docker imajı → ghcr.io (özel paket)
             ├─ SSH → sunucu: ~/ergoterapi/deploy.sh
             │     ├─ ortak Caddy proxy'yi hazırla (HTTPS otomatik)
             │     ├─ veriyi yedekle (~/ergoterapi/backups, son 20)
             │     ├─ yeni sürümü aç, sağlık kontrolü
             │     └─ başarısızsa önceki sürüme dön
             └─ Canlı kontrol: https://ergoterapistseyma.com
```

İlk kurulumdan sonra sunucuya girmeniz gerekmez. Kod veya metin değişikliği `master`'a push edildiğinde 3–5 dakikada yayına çıkar. Panelden yapılan değişiklikler ise deploy beklemeden anında yayına girer.

---

## 1. Turhost VPS (bir kez, ~15 dk)

Paneldeki işletim sistemi seçiminde **Ubuntu 24.04 LTS** seçin. Aşağıdaki komutları kendi bilgisayarınızın terminalinde çalıştırın; `SUNUCU_IP` yerine VPS'in IP adresini, `PORT` yerine Turhost'un verdiği SSH portunu yazın (Turhost genelde 22 dışında bir port verir).

**1.1 Deploy anahtarı.** GitHub Actions'ın sunucuya bağlanacağı, yalnızca bu iş için kullanılan anahtar. Kendi bilgisayarınızda oluşturun:

```bash
ssh-keygen -t ed25519 -N "" -C "github-actions-deploy" -f ~/.ssh/ergoterapi_deploy
```

Kendi girişiniz için anahtarınız yoksa onu da oluşturun:

```bash
ssh-keygen -t ed25519 -C "kisisel"
```

**1.2 Sunucu hazırlığı.** Turhost'un verdiği root şifresiyle bağlanın:

```bash
ssh -p PORT root@SUNUCU_IP
```

Sunucuda (root olarak) sırayla:

```bash
apt update && apt -y upgrade
apt -y install docker.io docker-compose-v2 ufw unattended-upgrades
systemctl enable --now docker
adduser --disabled-password --gecos "" deploy
usermod -aG docker deploy
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
```

Güvenlik duvarı (SSH, HTTP, HTTPS ve HTTP/3). SSH için **Turhost'un verdiği portu** açın; `ufw allow OpenSSH` yalnızca 22'yi açar ve port farklıysa sizi sunucunun dışında bırakır:

```bash
ufw allow PORT/tcp && ufw allow 80/tcp && ufw allow 443/tcp && ufw allow 443/udp && ufw --force enable
```

Sunucudan çıkın (`exit`).

**1.3 Anahtarları yükleyin.** Kendi bilgisayarınızdan:

```bash
cat ~/.ssh/ergoterapi_deploy.pub ~/.ssh/id_ed25519.pub | ssh -p PORT root@SUNUCU_IP "cat >> /home/deploy/.ssh/authorized_keys && chown deploy:deploy /home/deploy/.ssh/authorized_keys && chmod 600 /home/deploy/.ssh/authorized_keys"
```

Anahtarla girebildiğinizi kontrol edin. Şifre sormadan girmeli ve `docker ps` boş bir tablo göstermeli:

```bash
ssh -p PORT deploy@SUNUCU_IP docker ps
```

**1.4 (Önerilir) Şifreyle girişi kapatın.** Bunu ancak 1.3'teki anahtarla giriş çalıştıktan sonra yapın:

```bash
ssh -p PORT root@SUNUCU_IP "printf 'PasswordAuthentication no\nPermitRootLogin prohibit-password\n' > /etc/ssh/sshd_config.d/90-hardening.conf && systemctl reload ssh"
```

> Not: `docker` grubundaki kullanıcı sunucuda root yetkisine denk erişime sahiptir. Bu yüzden `deploy` anahtarını yalnızca GitHub secret olarak saklayın, başka yerde kullanmayın.

---

## 2. Cloudflare DNS

### ergoterapistseyma.com

| Tür | Ad | İçerik | Proxy |
|---|---|---|---|
| A | `@` | SUNUCU_IP | **DNS only (gri bulut)**, ilk deploy'a kadar |
| A | `www` | SUNUCU_IP | **DNS only (gri bulut)**, ilk deploy'a kadar |

Turhost IPv6 adresi verdiyse aynı iki kaydı `AAAA` olarak da ekleyin.

İlk deploy bitip `https://ergoterapistseyma.com` açıldıktan sonra (Caddy sertifikayı almış olur):

1. İki kaydı **Proxied (turuncu bulut)** yapın.
2. **SSL/TLS → Overview → Full (strict)** ayarını seçin. "Flexible" seçmeyin, sonsuz yönlendirme döngüsüne girer.
3. **SSL/TLS → Edge Certificates → Always Use HTTPS** ayarını açın.
4. **Speed → Optimization** altında **Rocket Loader**'ı kapalı tutun. **Scrape Shield** altında **Email Address Obfuscation**'ı kapatın. İkisi de sayfaya script ekler ve sitenin güvenlik politikası (CSP) bunları engeller.
5. **Security → Bots / AI Crawl Control** ayarlarına bakın. Cloudflare'in "Managed robots.txt" özelliği açıksa kapatın; sitenin kendi `robots.txt`'si zaten arama botlarına izin verip eğitim botlarını engelliyor. Arama motorlarının ve AI arama botlarının (OAI-SearchBot, PerplexityBot, Claude-SearchBot) **engellenmediğinden** emin olun.

### seymagurses.com → ergoterapistseyma.com (301)

1. seymagurses.com'u Cloudflare'de ayrı bir site olarak ekleyin.
2. DNS kayıtları: `A @ 192.0.2.1` ve `A www 192.0.2.1`, ikisi de **Proxied**. Bu IP bir yer tutucudur; istekleri Cloudflare karşılar.
3. **Rules → Redirect Rules → Create rule** adımlarını izleyin:
   - **If:** "All incoming requests"
   - **Then:** Dynamic. Expression: `concat("https://ergoterapistseyma.com", http.request.uri.path)`
   - **Status code:** 301
   - **Preserve query string:** açık

İleride seymagurses.com'u kişisel site yapmak isterseniz bu kuralı silip yeni bir site kurmanız yeterli.

### (İsteğe bağlı) Kurumsal e-posta

**Email → Email Routing** ile `iletisim@ergoterapistseyma.com` adresini mevcut bir posta kutusuna ücretsiz yönlendirebilirsiniz. Adresi sitede yayınlamak isterseniz Panel → Ayarlar → E-posta alanına girin.

---

## 3. GitHub

**3.1 Depoyu oluşturun ve gönderin.** GitHub'da **özel (private)** bir depo oluşturun, örneğin `ergoterapi-site`. Proje klasöründe:

```bash
git init -b master
git add -A
git commit -m "İlk sürüm"
git remote add origin git@github.com:KULLANICI/ergoterapi-site.git
```

> `data/`, `.env` ve `node_modules/` `.gitignore`'da olduğu için depoya gitmez. İçerikler ve panel şifresi yalnızca sunucuda tutulur.

Secret'ları (3.2) girmeden push etmeyin; aksi hâlde ilk deploy "secret tanımlı değil" hatasıyla durur. Bu hata zararsızdır ve sonradan **Re-run** ile tekrar çalıştırılabilir.

**3.2 Secrets ve Variables.** Repo → **Settings → Secrets and variables → Actions**:

| Tür | Ad | Değer |
|---|---|---|
| Secret | `SSH_HOST` | SUNUCU_IP |
| Secret | `SSH_USER` | `deploy` |
| Secret | `SSH_PRIVATE_KEY` | `cat ~/.ssh/ergoterapi_deploy` çıktısının tamamı (BEGIN/END satırları dahil) |
| Secret | `SSH_KNOWN_HOSTS` | `ssh-keyscan -p PORT -t ed25519 SUNUCU_IP` çıktısı (satır `[SUNUCU_IP]:PORT ssh-ed25519 …` biçiminde olmalı) |
| Secret | `ADMIN_PASSWORD` | Panel şifresi. En az 12 karakter; her karakter kullanılabilir. |
| Secret | `SSH_PORT` | Turhost'un SSH portu. 22 ise boş bırakın. Secret olarak girilir ki herkese açık repoda Actions loglarında görünmesin. |
| Variable | `SITE_URL` | `https://ergoterapistseyma.com` |

`SSH_KNOWN_HOSTS` için `ssh-keyscan` çıktısındaki parmak izini, sunucuya ilk bağlandığınızda görülen parmak iziyle karşılaştırabilirsiniz.

**3.3 Push edin:**

```bash
git push -u origin master
```

Repo → **Actions** sekmesinde "CI/CD" çalışmasını izleyin. Test ve Deploy yeşil olduğunda site yayındadır. İlk deploy'da Caddy SSL sertifikasını alır; DNS kayıtları yeni girildiyse yayılması birkaç dakika sürebilir. "Canlı kontrol" adımı bu yüzden başarısız olursa birkaç dakika sonra **Re-run failed jobs** deyin.

**3.4 İlk giriş:** `https://ergoterapistseyma.com/yonetim` adresine `ADMIN_PASSWORD` ile girin.
- **Ayarlar** bölümünde telefon, WhatsApp, e-posta, saatler, harita bağlantısı ve İçerik sorumlusu alanlarını doldurun.
- Panel ana sayfasındaki kontrol listesindeki eksikleri tamamlayın.

---

## 4. Gece yedekleri (özel GitHub deposu, ücretsiz)

Sunucudaki veri (panel içerikleri, görseller, mesajlar, KVKK onay kayıtları) her gece 03:30'da şifrelenip (AES-256) ayrı ve **özel** bir GitHub deposuna gönderilir. Son 30 yedek tutulur; depo her gece tek commit'e indirildiği için büyümez.

1. GitHub'da **özel (private)** bir depo oluşturun, örn. `ergoterapi-yedek`.
2. Yalnızca bu depoya yazabilen bir anahtar oluşturun ve ekleyin:
   ```bash
   ssh-keygen -t ed25519 -N "" -C "ergoterapi-site-backup" -f ./yedek_anahtar
   gh repo deploy-key add ./yedek_anahtar.pub -R KULLANICI/ergoterapi-yedek --allow-write --title "ergoterapi-site gece yedeği"
   gh secret set BACKUP_REPO_KEY -R KULLANICI/ergoterapi-site < ./yedek_anahtar
   printf '%s' KULLANICI/ergoterapi-yedek | gh secret set BACKUP_REPO -R KULLANICI/ergoterapi-site
   rm ./yedek_anahtar ./yedek_anahtar.pub
   ```
3. Yedek şifresi belirleyin (en az 16 karakter) ve **şifre yöneticinize kaydedin**. Bu şifre olmadan yedekler açılamaz:
   ```bash
   gh secret set BACKUP_PASSPHRASE -R KULLANICI/ergoterapi-site
   ```
4. İlk yedeği elle başlatın: Actions → **Yedek** → **Run workflow**. Yeşil olduktan sonra yedek deposunun `yedekler/` klasöründe dosyayı görürsünüz.

Yedek başarısız olursa GitHub size e-posta gönderir. Not: GitHub, 60 gün boyunca hiç commit gelmeyen herkese açık depolarda zamanlanmış iş akışlarını durdurur ve öncesinde e-posta ile uyarır; uyarı gelirse Actions sekmesinden yeniden etkinleştirin.

### Yedekten geri yükleme
1. Yedek deposunda `yedekler/` klasöründen istediğiniz tarihli `.tgz.enc` dosyasını indirin (dosya → **Download raw file**).
2. Şifresini çözün (şifreyi sorar):
   ```bash
   openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in ergoterapi-data-TARIH.tgz.enc -out data.tgz
   ```
3. Sunucuya gönderip veriyi değiştirin. Bu işlem mevcut veriyi siler; önce `deploy.sh` gibi bir yedek alınır:
   ```bash
   scp -P PORT data.tgz deploy@SUNUCU_IP:ergoterapi/restore.tgz
   ssh -p PORT deploy@SUNUCU_IP 'cd ~/ergoterapi && IMG=$(cat .image) \
     && docker run --rm --user root --entrypoint tar -v ergoterapi_data:/data:ro -v "$PWD/backups":/b "$IMG" czf "/b/geri-yukleme-oncesi-$(date +%Y%m%d-%H%M%S).tgz" -C /data . \
     && docker stop ergoterapi \
     && docker run --rm --user root --entrypoint sh -v ergoterapi_data:/data -v "$PWD":/b "$IMG" -c "find /data -mindepth 1 -delete && tar xzf /b/restore.tgz -C /data && chown -R node:node /data" \
     && docker start ergoterapi && rm restore.tgz'
   ```

---

## 5. Kesinti alarmı (UptimeRobot, ücretsiz)

1. uptimerobot.com'da ücretsiz hesap açın.
2. **+ New monitor**:
   - Monitor type: **HTTP(s)**
   - URL: `https://ergoterapistseyma.com/robots.txt` (hafif bir adres; site ayaktaysa 200 döner)
   - Interval: 5 dakika
   - Alert contacts: e-posta adresiniz (isterseniz Telegram veya mobil uygulama bildirimi de ekleyin)
3. İsteğe bağlı ikinci monitör: Monitor type **Keyword**, URL `https://ergoterapistseyma.com/`, keyword `Şeyma Gürses`, "alert when keyword not exists". Sayfa açılıp içerik bozulursa da haber verir.

---

## Günlük kullanım

| İş | Nasıl |
|---|---|
| Metin, görsel, blog yazısı | Panelden. Kaydedince anında yayında, deploy gerekmez. |
| Toplu metin güncellemesi (yeni bölümler) | `content-updates/` klasörüne JSON ekleyip push edin. Açılışta bir kez uygulanır; ayrıntılar klasördeki README'de. |
| Tasarım veya kod değişikliği | Push edin. Testler geçerse otomatik yayına çıkar, geçmezse canlı site etkilenmez. |
| Panel şifresini değiştirmek | Panel → Şifre (kalıcıdır). Ya da `ADMIN_PASSWORD` secret'ını değiştirip yeniden deploy edin: secret değişince yeni şifre uygulanır. |
| Önceki sürüme dönmek | `git revert` ile geri alıp push edin. Ya da Actions'ta eski bir başarılı çalıştırmayı açıp **Re-run all jobs** deyin. |
| Logları görmek | `ssh -p PORT deploy@SUNUCU_IP docker logs --tail 100 ergoterapi` |
| Yedek | Her gece 03:30'da şifreli olarak özel yedek deposuna (son 30 gün) ve her deploy öncesinde sunucuya (`~/ergoterapi/backups`, son 20) otomatik alınır. Elle almak için: Actions → **Yedek** → **Run workflow**. |

### Aynı sunucuya başka API eklemek
1. API konteynerini `web` docker ağına bağlayın (compose'da `networks: [web]` ve `web: external: true`).
2. Sunucuda `~/proxy/sites/api.caddy` dosyasını oluşturun:
   ```
   api.alanadi.com {
   	reverse_proxy api-konteyner-adi:8080
   }
   ```
3. Caddy'yi yeniden yükleyin: `docker exec caddy caddy reload --config /etc/caddy/Caddyfile`.

Bu sitenin deploy'u yalnızca `~/proxy/sites/ergoterapi.caddy` dosyasını günceller; diğer dosyalarınıza dokunmaz.

### Sorun giderme
- **Deploy "Sağlık kontrolü başarısız" verdi:** Yeni sürüm açılmamış ve önceki sürüm otomatik olarak geri gelmiştir. Actions logunun sonunda konteyner logları yer alır.
- **Sertifika alınamıyor:** DNS kayıtlarının gri bulutta olduğunu ve 80/443 portlarının açık olduğunu kontrol edin (`ufw status`).
- **SSH bağlantısı reddediliyor / zaman aşımı:** `SSH_PORT` değişkeninin girildiğinden ve `ufw`'de bu portun açık olduğundan emin olun.
- **"Too many redirects":** Cloudflare SSL modu Flexible kalmıştır. Full (strict) yapın.
