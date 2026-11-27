# Patikarne

**Canlı site:** https://beyzanuryavuztr.github.io/patikarne/
**GitHub deposu:** https://github.com/beyzanuryavuztr/patikarne

> Lütfen siteyi canlı adresten inceleyin. Bilgisayarda dosyayı doğrudan açarsanız tarayıcı `data/` klasöründeki JSON dosyalarını okumaya izin vermez; yerelde VS Code Live Server kullanın.

Evcil hayvan sahipleri ile veteriner kliniklerini buluşturan iki panelli dijital sağlık karnesi. CEN303 Web ve Mobil Programlama final projesi; saf HTML, CSS ve JavaScript ile, hiçbir çerçeve veya kütüphane kullanılmadan hazırlanmıştır.

> Bu README geliştirme sürerken güncellenmektedir. Gereksinimlerin dosya ve satır eşleşmeleri, ekran görüntüleri ve yapay zekâ kullanım beyanı teslimden önce eklenecektir.

## Sayfalar

| Sayfa | Amaç |
|---|---|
| `index.html` | Tanıtım, rol seçimi (hayvan sahibi / veteriner), gizlilik |
| `sahip.html` | Hayvan sahibinin sağlık karnesi paneli |
| `veteriner.html` | Klinik paneli: aşısı yaklaşan hastalar, hatırlatmalar |
| `rehber.html` | Tehlikeli besinler araması ve ırk rehberi (Vikipedi API) |
| `klinikler.html` | Klinikler için tanıtım ve doğrulamalı demo talep formu |
| `karne.html` | Bağlantıyla paylaşılan karnenin görüntülendiği sayfa |

## Kullanılan dış kaynaklar

- **Vikipedi REST API** (`/api/rest_v1/page/summary/`): anahtarsız; ırk açıklamaları ve görselleri. Metin CC BY-SA 4.0.
- **Yazı tipleri:** Bricolage Grotesque ve Onest (SIL Open Font License 1.1), `fonts/` klasöründen sunulur.
- **İkonlar:** Lucide (ISC lisansı), SVG olarak sayfalara eklenmiştir.
- **Fotoğraflar:** Unsplash ve Pexels lisanslı; ayrıntılar `img/fotograflar/kaynaklar.md` dosyasında.
- **Tehlikeli besinler verisi:** ASPCA, Pet Poison Helpline ve diğer kaynaklar; ayrıntılar `data/besinler.json` içinde.
