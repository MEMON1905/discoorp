# Discoorp — Next-Gen Discord Server Discovery & Growth Platform

Top.gg tarzı modern karanlık arayüzlü **Discord Sunucu Keşif Sitesi + `/bump` Botu**.

## ✨ Disboard'dan Öne Geçiren Özellikler
- **⚡ Anında Yayın (`/list-server` & Dashboard):** Haftalarca onay bekleme yok!
- **🎉 Live Giveaways Sekmesi (`/giveaway-badge`):** Aktif Nitro/Boost çekilişi olan sunucular parlayan rozetle özel sekmede öne çıkar.
- **📊 Canlı Join Tıklama Analitiği (`/stats` & Dashboard):** Sunucuna Discoorp'tan toplam ve bugün kaç kişinin tıkladığını canlı gösterir.
- **⏰ 2 Saatlik Otomatik Bump Hatırlatıcısı (`/bump`):** Sunucuyu sitede 1. sıraya taşır ve 2 saat sonra aynı kanala otomatik hatırlatma atar.
- **🔍 Google SEO Etiket Sayfaları (`/tag/j4j`, `/tag/giveaways` vb.):** Her etiket için ayrı paylaşılabilir sayfa.

## 🚀 Hızlı Başlatma (Kendi Bilgisayarında Test)

1. `discoorp` klasöründe `.env.example` dosyasını kopyalayıp adını `.env` yap:
   - Sadece siteyi görmek için hiçbir token girmeden bile çalışır!
   - Botu ve Discord ile Giriş'i aktif etmek için [Discord Developer Portal](https://discord.com/developers/applications)'dan yeni bir **Discoorp** uygulaması açıp `DISCORD_TOKEN`, `CLIENT_ID`, `CLIENT_SECRET` bilgilerini `.env` içine yapıştır.
   - Developer Portal → **OAuth2 → Redirects** kısmına şunu ekle:
     - Yerel test için: `http://localhost:3000/auth/callback`
     - Canlı `.com` domain için: `https://discoorp.com/auth/callback`
2. Terminalde çalıştır:
   ```bash
   npm install
   npm start
   ```
3. Tarayıcıdan **`http://localhost:3000`** adresini aç — **Discoorp** anında karşında!

## 🌐 `.com` Domain ile Canlıya Alma (Ücretsiz / Ucuz)
1. Kodu GitHub'a yükle ve **Render.com** (Web Service) veya **Railway**'e bağla.
2. Environment Variables kısmına `.env` değişkenlerini gir (`SITE_URL=https://discoorp.com`).
3. Render/Railway → **Custom Domain** kısmından satın aldığın `discoorp.com` domainini bağla (otomatik ücretsiz SSL/HTTPS verir!).
4. Discord Developer Portal → OAuth2 Redirect URI kısmına `https://discoorp.com/auth/callback` ekle — **Discoorp.com** dünya çapında yayında!
