# Discoorp

Discord sunucularını keşfetme, listeleme ve `/up` botu. Arayüz React + TypeScript,
Vite ve Tailwind CSS ile geliştirilir. Express, sayfaları sunucuda HTML olarak üretir;
React tarayıcıda arama penceresi, filtreler, önizleme ve mikro animasyonları etkinleştirir.

## Çalıştırma

Node.js 22.12 veya üzeri gerekir.

```bash
npm install
npm run web
```

Site `http://localhost:3000` adresinde açılır. `npm run web` ve `npm start`
önce arayüzün tarayıcı ve sunucu paketlerini derler.

- `npm start`: web ve Discord botunu birlikte çalıştırır.
- `npm run web`: yalnızca web sitesini çalıştırır.
- `npm run bot`: botu ayrı çalıştırır; web panelinin bot bağlantısını paylaşmaz.
- `npm run build`: Vite tarayıcı ve sunucu çıktılarını üretir.
- `npm run check`: TypeScript kontrolü.
- `npm test`: tip kontrolü, derleme ve sayfa/form sözleşmesi testleri.

Kaynak kod değişince `npm run build` çalıştırıp web sürecini yeniden başlatın.
`dist/` otomatik üretilir ve Git'e eklenmez.

## Discord bağlantısı

`.env.example` dosyasını `.env` olarak kopyalayın. Bot ve giriş için `DISCORD_TOKEN`,
`CLIENT_ID`, `CLIENT_SECRET` ve rastgele bir `SESSION_SECRET` ayarlayın.
Developer Portal OAuth2 yönlendirmesi yerelde `http://localhost:3000/auth/callback` olmalıdır.
Canlı ortamda `SITE_URL` ile yönlendirmeyi aynı alan adına göre ayarlayın.

Botu başka bir Discord uygulamasına taşırken yalnızca `.env` içindeki `DISCORD_TOKEN`,
`CLIENT_ID` ve `CLIENT_SECRET` değerlerini değiştirmek yeterlidir; kodda sabit uygulama kimliği yoktur.
Bot açıldığında slash komutlarını yeni uygulamaya global olarak yeniden kaydeder, eski global
komutların yerine yazar ve sunuculara özel kalmış eski komutları siler. `CLIENT_ID` tokenın
uygulamasıyla eşleşmezse konsolda uyarı verir.
Davet bağlantısı şu izinleri ister: Davet Oluştur, Kanalları Görüntüle, Mesaj Gönder,
Bağlantı Yerleştir ve Uygulama Komutlarını Kullan.

Sunucu ekleme ve düzenleme için web ve botu `npm start` ile aynı süreçte çalıştırın.
Discord bilgileri olmadan herkese açık sayfalar ve giriş ekranı incelenebilir.
Giriş ekranı, yapılandırılana kadar Discord girişini kullanılamaz gösterir.

## Proje yapısı

- `frontend/src/pages/`: keşif, profil, yönetim paneli ve sunucu editörü.
- `frontend/src/components/ui/`: shadcn temelli arayüz bileşenleri.
- `frontend/src/components/motion/`: ortak gezinme ve seçili durum hareketleri.
- `frontend/src/styles.css`: renkler, tipografi, yerleşimler ve azaltılmış hareket desteği.
- `src/web/server.js`: HTTP rotaları, Discord OAuth ve yetki kontrolleri.
- `src/web/app-shell.js`: sunucuda React HTML üretimi ve güvenli başlangıç verisi.
- `src/bot/bot.js`: `/up`, `/giveaway-badge`, `/stats`.
- `src/db/store.js`: `data/discoorp.json` dosyasında kalıcı veri.
- `src/assets.js`: web ve botun paylaştığı marka görselleri.

Ana sayfa, `/tag/:tag`, `/server/:id`, `/dashboard` ve yayın sonucu sayfası React ile
sunucuda oluşturulur. Mevcut POST form adresleri ve `/join/:id` tıklama ölçümü korunur.
Sayaçlar davet tıklamasını ölçer; Discord'a gerçekten katılımı doğrulamaz.
Çekiliş rozeti yöneticinin beyanıdır, otomatik çekiliş sistemi değildir.

## Arayüz bileşenleri

```bash
npx shadcn@latest add button input badge select dialog textarea separator label @magicui/bento-grid @magicui/animated-grid-pattern
```

Motion Primitives'in AnimatedBackground yapısından esinlenen ActiveSurface,
mevcut bağlantı davranışlarını koruyarak ortak layoutId animasyonu kullanır.
Tasarımda Impeccable'ın tipografi, içerik hiyerarşisi, kontrast ve hareket ilkeleri referans alınır.
Üçüncü taraf bileşenlerin kaynakları `THIRD_PARTY_NOTICES.md` dosyasındadır.

Giriş gerektiren ekranları gerçek Discord oturumu oluşturmadan incelemek için,
derlemeden sonra `node scripts/preview-fixtures.cjs` çalıştırılabilir.
Bu ayrı önizleme yalnızca `127.0.0.1:3001` üzerinde dinler, örnek veri kullanır ve
tüm POST işlemlerini reddeder. Ana uygulamada test oturumu veya yetki atlama yolu açmaz.

## Mevcut sınırlar

İlk açılışta logolu altı örnek sunucu oluşturulur. Mevcut bir veri dosyasına yeni
örnekleri eklemek için `node scripts/seed-samples.cjs` çalıştırılabilir; komut mevcut
ilanları değiştirmez. Örnek kartlar açıkça etiketlenir, davet ve değerlendirme işlemleri
kapalıdır ve canlı platform istatistiklerine dahil edilmez. JSON depolama,
oturum süreleri, OAuth güvenlik iyileştirmeleri ve bot hatırlatmalarının yeniden
başlatmalarda korunması ayrı backend çalışmalarıdır; arayüz yenilemesi bunları değiştirmez.
