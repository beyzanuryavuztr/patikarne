# Patikarne

**Canlı site:** https://beyzanuryavuztr.github.io/patikarne/
**GitHub deposu:** https://github.com/beyzanuryavuztr/patikarne

> Lütfen siteyi canlı adresten inceleyin. Dosyalar bilgisayarda doğrudan açılırsa tarayıcı `data/` klasöründeki JSON dosyalarını okumaya izin vermez (site bu durumu ekranda açıklar). Yerelde VS Code **Live Server** eklentisiyle açabilirsiniz.

Beyzanur Yavuz · RTEÜ Bilgisayar Mühendisliği · CEN303 Web ve Mobil Programlama final projesi

## Amaç

> **Kedinin, köpeğinin sağlık karnesi cebinde: aşı gününü kaçırma, veterinerinle tek bağlantıyla paylaş.**

Kâğıt aşı karnesi kaybolur, sonraki doz tarihi unutulur. Patikarne'de hayvan sahibi aşı, parazit, ilaç, muayene ve tartım kayıtlarını tutar, yaklaşan tarihleri takvimine ekler ve karnesini tek bir bağlantıyla veterinerine gönderir. Veteriner kliniği aşısı yaklaşan hastaları tek listede görür, hazır WhatsApp mesajıyla hatırlatır ve muayenede yaptığı işlemi aynı yoldan sahibe geri gönderir.

Site **saf HTML, CSS ve JavaScript** ile yazılmıştır; hiçbir çerçeve veya kütüphane kullanılmamıştır. Sunucu ve veritabanı yoktur: veriler tarayıcının `localStorage` hafızasında tutulur, iki panel arasındaki veri ise bağlantının `#` kısmında sıkıştırılmış olarak taşınır (bu kısım sunucuya hiç gönderilmez).

**Tasarım ilkesi:** Çok işlev, sakin ekran. Ana iş (karne, yaklaşan tarihler, paylaşım) her zaman önde durur. Yürüyüş havası, mama takibi, bakıcı notu, kayıp ilanı ve yedekleme gibi yardımcılar "Araçlar" sekmesinde, dokununca açılan kartlarda toplanır. Hareketli ikonlar ve sayfaların altında yürüyen kedi ile köpek siteye canlılık katar; işletim sisteminde "hareketi azalt" açıksa hepsi durur.

## Sayfalar

| Sayfa | Açıklama |
|---|---|
| [`index.html`](index.html) | Tanıtım, "Patikarne'de neler var?" özellik karoları (her biri ilgili sekmeye götürür), nasıl çalışır, rol seçimi (hayvan sahibi / veteriner; seçim hatırlanır), gizlilik özeti |
| [`sahip.html`](sahip.html) | Sahip paneli. Sekmeler: **Özet** (yaklaşan tarihler, Google/iPhone takvimine ekleme, SVG kilo grafiği, Kliniğim kartı) · **Karne** (arama ve tür filtresi) · **Kayıt ekle** · **Paylaş** (veterinere bağlantı) · **Araçlar** (yürüyüş havası, mama takibi, bakıcı notu, kayıp ilanı, yedek ve veriler) |
| [`veteriner.html`](veteriner.html) | Klinik paneli: bu ayın özeti, WhatsApp hatırlatma listesi (sırayla gönderme), hasta arama/filtre, bugünkü randevular, paylaşılan karneyi açma, sahibe kayıt gönderme; "Klinik araçları" kartlarında müşteri daveti, CSV ile hasta aktarımı ve klinik ayarları (kurumsal renk, kontrast kontrolüyle) |
| [`karne.html`](karne.html) | Paylaşılan bağlantının açıldığı sayfa: karne, klinik kaydı veya bakıcı notu; hasta listesine ya da sahibin karnesine ekleme, A4 yazdırma / PDF |
| [`rehber.html`](rehber.html) | Tehlikeli besinler araması (risk gruplarına ayrılmış, kaynaklı) ve Vikipedi API'siyle 32 ırklık ırk rehberi |
| [`iletisim.html`](iletisim.html) | JavaScript ile doğrulanan iletişim formu (soru, hata bildirimi, kliniğiyle denemek isteyen veteriner) |
| [`afis.html`](afis.html) | Yazdırılabilir A4 afişler: fotoğraflı kayıp ilanı ve QR'lı klinik tezgâh afişi |
| [`gizlilik.html`](gizlilik.html) | Aydınlatma metni, dış hizmetler, KVKK hakları ve kullanım koşulları |
| [`404.html`](404.html) | Yanlış adreslerde gösterilen markalı sayfa |

## Gereksinimlerin karşılandığı yerler

Bağlantılar ilgili dosyanın ilgili satırını açar. Her fonksiyonun ayrıntılı açıklaması: [`docs/kod-aciklamasi.md`](docs/kod-aciklamasi.md).

| Gereksinim | Dosya ve satır |
|---|---|
| En az 3 sayfa ve ortak menü | 9 sayfa; ana sayfaların hepsinde aynı menü: [`index.html:54`](index.html#L54), [`sahip.html:55`](sahip.html#L55), [`veteriner.html:55`](veteriner.html#L55), [`rehber.html:54`](rehber.html#L54), [`iletisim.html:54`](iletisim.html#L54), [`karne.html:55`](karne.html#L55) |
| Anlamsal etiketler | header [`index.html:33`](index.html#L33), nav [`index.html:54`](index.html#L54), main [`index.html:70`](index.html#L70), section [`index.html:138`](index.html#L138), article [`index.html:101`](index.html#L101) ve [`index.html:237`](index.html#L237), footer [`index.html:296`](index.html#L296) |
| meta viewport | Her sayfada; ör. [`index.html:5`](index.html#L5), [`sahip.html:5`](sahip.html#L5) |
| Doğrulama nitelikli form | İletişim formu [`iletisim.html:105`](iletisim.html#L105): `required` + `minlength` [`iletisim.html:109`](iletisim.html#L109), `type="email"` [`iletisim.html:115`](iletisim.html#L115), `required` + `minlength="20"` [`iletisim.html:139`](iletisim.html#L139); diğer formlarda `min`/`max`/`step` [`sahip.html:213`](sahip.html#L213), `pattern` [`sahip.html:553`](sahip.html#L553) |
| Görsellerde anlamlı alt metni | [`index.html:93`](index.html#L93), [`index.html:241`](index.html#L241); JS'de [`js/sahip.js:183`](js/sahip.js#L183), [`js/rehber.js:306`](js/rehber.js#L306) |
| Tek harici CSS dosyası | [`index.html:25`](index.html#L25), [`iletisim.html:25`](iletisim.html#L25) — projede `<style>` etiketi ve `style=""` niteliği yok |
| Flexbox | `display: flex` [`css/style.css:413`](css/style.css#L413) (üst bant), [`css/style.css:525`](css/style.css#L525) (menü listesi) |
| CSS Grid | [`css/style.css:1148`](css/style.css#L1148), [`css/style.css:1209`](css/style.css#L1209), sütunlar [`css/style.css:3618`](css/style.css#L3618), [`css/style.css:4691`](css/style.css#L4691) |
| En az 2 kırılma noktalı medya sorgusu | tablet [`css/style.css:3508`](css/style.css#L3508), masaüstü [`css/style.css:3778`](css/style.css#L3778) |
| Mobilde açılıp kapanan menü | düğme [`index.html:48`](index.html#L48), CSS [`css/style.css:501`](css/style.css#L501) ve [`css/style.css:516`](css/style.css#L516), JS [`js/ortak.js:288`](js/ortak.js#L288) |
| CSS değişkenleri (:root) | [`css/style.css:70`](css/style.css#L70), koyu tema [`css/style.css:167`](css/style.css#L167), JS ile değişen klinik rengi [`js/ortak.js:522`](js/ortak.js#L522) |
| Geçiş (transition) ve animasyon | transition [`css/style.css:513`](css/style.css#L513), [`css/style.css:605`](css/style.css#L605); bakan kedi animasyonu [`css/style.css:3988`](css/style.css#L3988), [`css/style.css:4026`](css/style.css#L4026); hareketi azalt tercihi [`css/style.css:3884`](css/style.css#L3884) |
| :hover ve :focus | :hover [`css/style.css:291`](css/style.css#L291), [`css/style.css:1224`](css/style.css#L1224); :focus [`css/style.css:738`](css/style.css#L738), [`css/style.css:352`](css/style.css#L352) |
| Harici .js, satır içi olay yok | ör. [`index.html:27`](index.html#L27), [`iletisim.html:28`](iletisim.html#L28); HTML'de `onclick` vb. hiç yok |
| addEventListener ile en az 3 farklı olay | click [`js/ortak.js:302`](js/ortak.js#L302), keydown [`js/ortak.js:307`](js/ortak.js#L307), submit [`js/iletisim.js:93`](js/iletisim.js#L93), input [`js/rehber.js:173`](js/rehber.js#L173), change [`js/sahip.js:476`](js/sahip.js#L476), focusout [`js/ortak.js:484`](js/ortak.js#L484), reset [`js/sahip.js:479`](js/sahip.js#L479), resize [`js/sahip.js:886`](js/sahip.js#L886), hashchange [`js/karne.js:381`](js/karne.js#L381) |
| Dizi/JSON'dan createElement ile dinamik öğe | yardımcı [`js/ortak.js:59`](js/ortak.js#L59); JSON'dan öğeler [`js/rehber.js:96`](js/rehber.js#L96), [`js/rehber.js:215`](js/rehber.js#L215), [`js/veteriner.js:405`](js/veteriner.js#L405) |
| Arama veya filtreleme | [`js/rehber.js:83`](js/rehber.js#L83), [`js/sahip.js:290`](js/sahip.js#L290), [`js/veteriner.js:397`](js/veteriner.js#L397); Türkçe karakterli arama [`js/ortak.js:73`](js/ortak.js#L73) |
| classList ile görünüm değiştirme | menü [`js/ortak.js:297`](js/ortak.js#L297), koyu tema [`js/ortak.js:336`](js/ortak.js#L336), sekmeler [`js/sahip.js:365`](js/sahip.js#L365), hatalı alan [`js/ortak.js:426`](js/ortak.js#L426) |
| fetch ve async/await | data.json: [`js/rehber.js:55`](js/rehber.js#L55) (`async function`), [`js/rehber.js:59`](js/rehber.js#L59), [`js/veteriner.js:94`](js/veteriner.js#L94); anahtarsız API: Vikipedi [`js/rehber.js:264`](js/rehber.js#L264), Open-Meteo [`js/sahip.js:1092`](js/sahip.js#L1092) |
| Yükleniyor ve hata durumları | [`js/ortak.js:248`](js/ortak.js#L248), [`js/ortak.js:260`](js/ortak.js#L260); 404 kontrolü [`js/rehber.js:60`](js/rehber.js#L60) |
| localStorage | [`js/ortak.js:26`](js/ortak.js#L26), [`js/ortak.js:39`](js/ortak.js#L39); tema tercihi [`js/tema.js:12`](js/tema.js#L12), form taslağı [`js/iletisim.js:26`](js/iletisim.js#L26) |
| Gönderimde JS doğrulama (preventDefault) | [`js/iletisim.js:42`](js/iletisim.js#L42); kurallar [`js/ortak.js:364`](js/ortak.js#L364), formda `novalidate` [`iletisim.html:105`](iletisim.html#L105) |
| Hata mesajı ilgili alanın yanında | [`js/ortak.js:417`](js/ortak.js#L417) (`<alan id>-hata` paragrafına yazar), ör. [`iletisim.html:116`](iletisim.html#L116) |
| Başarılı gönderimde geri bildirim | panel [`iletisim.html:162`](iletisim.html#L162), gösterilmesi [`js/iletisim.js:81`](js/iletisim.js#L81), bildirim [`js/ortak.js:195`](js/ortak.js#L195) |
| Kullanıcı girdisi textContent ile (innerHTML yok) | [`js/ortak.js:65`](js/ortak.js#L65); ör. [`js/iletisim.js:74`](js/iletisim.js#L74). Projede `innerHTML` hiç kullanılmadı; gelen veri ayrıca temizlenir [`js/kopru.js:53`](js/kopru.js#L53) |
| API anahtarı yok | Vikipedi [`js/rehber.js:263`](js/rehber.js#L263), Open-Meteo [`js/sahip.js:1090`](js/sahip.js#L1090) — ikisi de anahtarsız |
| GitHub deposu ve anlamlı commit'ler | [github.com/beyzanuryavuztr/patikarne](https://github.com/beyzanuryavuztr/patikarne) — 80'den fazla küçük commit, Türkçe ve konu odaklı mesajlar |
| Düzenli klasör yapısı | `css/`, `js/`, `img/`, ek olarak `data/`, `fonts/`, `docs/` |

**Notlar:**
- Ödev belgesindeki tek `data.json` yerine veriler konularına göre `data/` klasöründe üç JSON dosyasına ayrıldı (`besinler.json`, `irklar.json`, `demo-hastalar.json`); üçü de `fetch` + `async/await` ile okunur. Ayrıca anahtarsız iki dış API (Vikipedi, Open-Meteo) kullanılır.
- HTML'de `style=""` niteliği yoktur. JavaScript yalnızca klinik rengi ve belirme gecikmesi için `style.setProperty` ile **CSS değişkeni** yazar; görünümün kendisi `css/style.css`'tedir.
- `404.html`'deki `<base href="/patikarne/">` bilerek kök yoldur: GitHub Pages yanlış adreslerde bu sayfayı hangi klasörde olursa olsun gösterir; göreli yolların doğru çalışması için gereklidir.

**Ek olarak (artı puan):** uygulama olarak kurulum ve çevrimdışı çalışma (PWA: [`manifest.webmanifest`](manifest.webmanifest), [`sw.js`](sw.js)), koyu tema, yazdırma CSS'i, erişilebilirlik (etiketler, `aria-*`, klavye ile kullanım, WCAG AA kontrast), `<dialog>` pencereler, kütüphanesiz SVG grafik, tarayıcının kendi `CompressionStream` özelliğiyle sıkıştırılmış paylaşım bağlantısı, Web Share API, yedekleme/geri yükleme, kendi sunucumuzdan yazı tipleri, şekil listelerinden çizilen hareketli ikonlar ve gezen kedi-köpek (`createElementNS`), JavaScript gerektirmeyen tek-açık `<details name>` kartları.

## Kullanılan API'ler ve dış kaynaklar

| Kaynak | Ne için | Anahtar |
|---|---|---|
| [Vikipedi REST API](https://www.mediawiki.org/wiki/API:REST_API) (`/api/rest_v1/page/summary/`) | Irk açıklaması ve görseli; metin CC BY-SA 4.0, görseller Wikimedia Commons lisanslarıyla | Gerekmez |
| [Open-Meteo](https://open-meteo.com/) forecast ve geocoding | Anlık hava durumu ve şehir arama (CC BY 4.0, kaynak gösterimi sayfada) | Gerekmez |
| [api.qrserver.com](https://goqr.me/api/) | Tezgâh afişi ve kayıp ilanındaki QR kodları; yalnızca herkese açık bilgi (davet bağlantısı, ilandaki telefon) | Gerekmez |
| Google Takvim şablon bağlantısı | Yaklaşan tarihi takvime ekleme (yalnızca bağlantı) | Gerekmez |
| WhatsApp `wa.me` bağlantısı | Hatırlatma ve paylaşım mesajı (yalnızca bağlantı) | Gerekmez |
| `data/besinler.json` | 25 tehlikeli besin; kaynaklar dosyada (ASPCA, Pet Poison Helpline, MSD Veterinary Manual, VCA, AKC) | — |
| `data/irklar.json`, `data/demo-hastalar.json` | Irk listesi ve örnek klinik verisi (tarihler bugüne göre hesaplanır) | — |
| Yazı tipleri | Nunito ve Onest, SIL Open Font License 1.1 (`fonts/`) | — |
| İkonlar | Lucide (ISC lisansı), SVG olarak | — |
| Fotoğraflar | Unsplash ve Pexels lisanslı; ayrıntı [`img/fotograflar/kaynaklar.md`](img/fotograflar/kaynaklar.md) | — |

## Ekran görüntüleri

### Masaüstü
<img src="img/readme/ana-sayfa-masaustu.webp" alt="Ana sayfa masaüstü görünümü" width="640">
<img src="img/readme/ana-sayfa-ozellikler.webp" alt="Ana sayfadaki hareketli ikonlu özellik karoları" width="640">
<img src="img/readme/sahip-ozet-masaustu.webp" alt="Sahip paneli özet: hayvan kartı, sekmeler ve yaklaşan tarihler" width="640">
<img src="img/readme/sahip-karne-masaustu.webp" alt="Sahip paneli karne listesi, arama ve filtre" width="640">
<img src="img/readme/sahip-araclar-masaustu.webp" alt="Araçlar sekmesi: dokununca açılan araç kartları" width="640">
<img src="img/readme/sahip-araclar-acik.webp" alt="Açılmış mama takibi kartı" width="640">
<img src="img/readme/sahip-paylas.webp" alt="Karneyi paylaşım bağlantısına dönüştürme" width="640">
<img src="img/readme/karne-masaustu.webp" alt="Paylaşılan karne sayfası" width="640">
<img src="img/readme/veteriner-masaustu.webp" alt="Klinik paneli: aylık özet ve hatırlatma listesi" width="640">
<img src="img/readme/rehber-besin-arama.webp" alt="Tehlikeli besin araması" width="640">
<img src="img/readme/rehber-irk-vikipedi.webp" alt="Vikipedi'den gelen ırk bilgisi" width="640">
<img src="img/readme/iletisim-masaustu.webp" alt="İletişim sayfası" width="640">
<img src="img/readme/iletisim-form-hatalari.webp" alt="İletişim formunda alan yanında hata mesajları" width="640">

### Telefon
<img src="img/readme/ana-sayfa-telefon.webp" alt="Ana sayfa telefon görünümü" width="260"> <img src="img/readme/mobil-menu.webp" alt="Telefonda açılan menü" width="260"> <img src="img/readme/sahip-telefon-koyu.webp" alt="Sahip paneli telefonda koyu tema" width="260">
<img src="img/readme/sahip-araclar-telefon.webp" alt="Araçlar sekmesi telefonda koyu tema" width="260"> <img src="img/readme/form-hatalari-telefon.webp" alt="Telefonda form hataları" width="260"> <img src="img/readme/karne-telefon.webp" alt="Telefonda karne, tablo karta dönüşür" width="260"> <img src="img/readme/veteriner-telefon.webp" alt="Klinik paneli telefonda" width="260">

### Durumlar
<img src="img/readme/sahip-bos-durum.webp" alt="Henüz hayvan eklenmemişken boş durum" width="640">
<img src="img/readme/yukleniyor-durumu.webp" alt="Veri yüklenirken iskelet görünümü" width="640">
<img src="img/readme/hata-durumu.webp" alt="Veri alınamadığında hata kutusu ve tekrar dene düğmesi" width="640">

## Klasör yapısı

```
patikarne/
├─ index.html  sahip.html  veteriner.html  karne.html  rehber.html  iletisim.html
├─ afis.html  gizlilik.html  404.html
├─ manifest.webmanifest     uygulama adı, simgeleri, kısayolları (PWA)
├─ sw.js                    service worker: önce ağ, bağlantı yoksa önbellek (çevrimdışı çalışma)
├─ css/style.css            tek stil dosyası (değişkenler, düzen, bileşenler, medya sorguları, yazdırma)
├─ js/tema.js               temayı sayfa çizilmeden uygular (<head> içinde, defer'siz)
├─ js/ortak.js              menü, tema, depo, tarih/metin araçları, bildirimler, form doğrulama, klinik rengi, hareketli ikonlar, gezen kedi-köpek
├─ js/kopru.js              veri temizleme, paylaşım bağlantısı (sıkıştırma), WhatsApp, Google Takvim, dosya indirme
├─ js/anasayfa.js  js/sahip.js  js/veteriner.js  js/karne.js  js/rehber.js  js/iletisim.js  js/afis.js
├─ data/                    besinler.json, irklar.json, demo-hastalar.json
├─ fonts/                   woff2 yazı tipleri ve lisansları
├─ img/                     logo, ikonlar/ (uygulama simgeleri), fotograflar/, readme/, paylasim.jpg (bağlantı önizlemesi)
└─ docs/kod-aciklamasi.md   kodun dosya dosya açıklaması
```

## Test

Her geliştirme adımından sonra site gerçek bir tarayıcıda (Chrome) otomatik senaryolarla denendi: 9 sayfa, telefon/tablet/masaüstü genişlikleri, açık ve koyu tema; formların boş ve hatalı gönderimi; arama ve filtreler; veri alınamadığında hata kutusu; yükleniyor durumu; sahipten veterinere ve veterinerden sahibe paylaşım bağlantısının uçtan uca akışı; bozuk bağlantı; zararlı metin denemesi (`<img onerror>` düz yazı olarak görünür); yedek indirme ve geri yükleme; yatay taşma kontrolü; internet kesikken açılış (service worker); klinik daveti, afişler, bakıcı notu ve .ics dosyası (CRLF, 75 bayt satır katlama). Sayfalar geliştirme boyunca W3C HTML doğrulayıcısıyla denetlendi; son düzenlemeden sonra dokuz sayfanın etiket dengesi, tekrarlı id ve içerik kuralları (ör. başlığın yalnızca izin verilen yerde olması) otomatik olarak yeniden kontrol edildi. Kendi yazdığımız erişilebilirlik denetimi (etiket, alt metni, erişilebilir ad, başlık sırası, tekrarlı id ve görünen her metnin gerçek kontrast oranı) açık ve koyu temada, telefon ve masaüstünde sıfır sorunla sonuçlandı. Site zip'ten (`file://`) açıldığında da çalıştığı, veri dosyası gereken bölümlerin nedenini açıklayan bir mesaj gösterdiği doğrulandı.

## Yapay zekâ kullanım beyanı

Bu projede **Anthropic'in Claude** yapay zekâ asistanından (Claude Code) yararlandım. Nerede ve nasıl kullandığım:

- **Planlama:** Hocanın ödev belgesini gereksinim listeme göre karşılaştırma, fikrin değerlendirilmesi, benzer uygulamaların ve anahtarsız API'lerin araştırılması, sayfa planı ve takvim.
- **Kod:** HTML, CSS ve JavaScript dosyalarının tamamı benim yönlendirmemle Claude tarafından yazıldı. Ne yapılacağına, özelliklere ve tasarıma ben karar verdim; tasarımı birkaç kez beğenmeyip değiştirttim, son aşamada sitenin amacını netleştirip satış bölümlerini çıkarttım ve araçları sadeleştirttim.
- **İçerik:** `data/besinler.json` (kaynaklarıyla), `data/irklar.json` ve `data/demo-hastalar.json` verilerinin hazırlanması; Vikipedi sayfa adlarının doğrulanması.
- **Görseller:** Unsplash/Pexels'tan lisanslı fotoğrafların seçilmesi, kırpılması ve WebP'ye çevrilmesi.
- **Test ve belgeler:** Otomatik tarayıcı testleri, bu README ve [`docs/kod-aciklamasi.md`](docs/kod-aciklamasi.md). Son aşamada Claude'un yardımcı ajanları kullanılmayan kodu taradı, ödev maddelerini dosyalara karşı tek tek denetledi ve bu tablodaki satır numaralarını doğruladı.

Kodun her bölümünü `docs/kod-aciklamasi.md` kılavuzuyla inceledim ve siteyi kendi telefonumda denedim. Hazır şablon veya eğitim videosu kullanılmadı.

## Önemli not

Patikarne tıbbi tavsiye vermez; kesin bilgi için veterinerinize danışın. Resmî kimlik ve aşı kaydı Tarım ve Orman Bakanlığı'nın PETVET sistemindedir. Klinik demo verilerindeki adlar kurgusaldır.
