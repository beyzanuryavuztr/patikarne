# Patikarne

**Canlı site:** https://beyzanuryavuztr.github.io/patikarne/
**GitHub deposu:** https://github.com/beyzanuryavuztr/patikarne

> Lütfen siteyi canlı adresten inceleyin. Dosyalar bilgisayarda doğrudan açılırsa tarayıcı `data/` klasöründeki JSON dosyalarını okumaya izin vermez (site bu durumu ekranda açıklar). Yerelde VS Code **Live Server** eklentisiyle açabilirsiniz.

Beyzanur Yavuz · RTEÜ Bilgisayar Mühendisliği · CEN303 Web ve Mobil Programlama final projesi

## Amaç

Patikarne, evcil hayvan sahipleri ile veteriner kliniklerini buluşturan iki panelli bir **dijital sağlık karnesidir**. Kâğıt aşı karnesi kaybolur, sonraki doz tarihi unutulur; klinikler hatırlatmaları tek tek telefonla yapar. Patikarne'de sahip aşı, parazit, ilaç, muayene ve tartım kayıtlarını tutar, yaklaşan tarihleri takvimine ekler ve karnesini tek bir bağlantıyla kliniğe gönderir. Klinik, aşısı yaklaşan hastaları tek listede görür ve hazır WhatsApp mesajıyla hatırlatır; muayenede yaptığı işlemi de aynı yoldan sahibe geri gönderir.

Site **saf HTML, CSS ve JavaScript** ile yazılmıştır; hiçbir çerçeve veya kütüphane kullanılmamıştır. Sunucu ve veritabanı yoktur: veriler tarayıcının `localStorage` hafızasında tutulur, iki panel arasındaki veri ise bağlantının `#` kısmında sıkıştırılmış olarak taşınır (bu kısım sunucuya hiç gönderilmez).

## Ürün ve iş modeli

Patikarne ders projesi olarak başladı ama satılabilir bir ürün olarak tasarlandı. **Hayvan sahibi ücretsiz kullanır, veteriner kliniği aylık abonelik öder.** Klinik açısından değer önerisi ölçülebilir: hatırlatılan ve geri dönen hasta, kliniğe gelirdir.

- **Dağıtım:** Klinik, panelinden kendi **davet bağlantısını** ve QR kodlu **tezgâh afişini** alır. Müşteri QR'ı okutunca Patikarne kliniğin adı ve kurumsal rengiyle açılır (white-label); "Kliniğim" kartından kliniğe tek dokunuşla yazar, arar, karnesini gönderir.
- **Kanıt:** Klinik panelindeki **"Bu ay"** özeti gönderilen hatırlatmayı, geri dönen hastayı ve tahmini ek geliri gösterir; klinikler sayfasındaki **kazanç hesaplayıcı** kliniğin kendi rakamlarıyla potansiyeli hesaplar.
- **Bağlılık ve yayılma:** Yürüyüş havası, mama bitiş tahmini, kilo grafiği, bakıcı notu ve QR'lı kayıp ilanı sahibin uygulamaya geri dönmesini sağlar; her afiş ürünü yeni kişilere tanıtır.
- **Güven:** Sunucu yok; veriler kullanıcının cihazında. Gizlilik ve aydınlatma metni, kullanım koşulları ve "doğrulanmadı" etiketli klinik kayıtları ürünün içinde.
- **Sonraki sürüm (sunucu ile):** hesaplar ve cihazlar arası senkronizasyon, dijital imzalı klinik kayıtları, otomatik WhatsApp/SMS hatırlatmaları, ödeme altyapısı.

## Sayfalar

| Sayfa | Açıklama |
|---|---|
| [`index.html`](index.html) | Tanıtım, rol seçimi (hayvan sahibi / veteriner, seçim hatırlanır; uygulama olarak açılınca doğrudan panele geçer), nasıl çalışır, gizlilik özeti |
| [`sahip.html`](sahip.html) | Sahip paneli: birden fazla hayvan, kayıt ekleme, karne arama/filtre, yaklaşan tarihler ve Google Takvim, mama bitiş tahmini, SVG kilo grafiği, köpekler için hava durumuna göre yürüyüş önerisi, Google Takvim ve iPhone takvimi (.ics), Kliniğim kartı, karneyi paylaşma, bakıcı notu, kayıp ilanı, yedekleme, uygulama olarak kurulum |
| [`veteriner.html`](veteriner.html) | Klinik paneli: aylık özet (hatırlatma, geri dönen hasta, tahmini gelir), WhatsApp hatırlatmaları, hasta arama/filtre, bugünkü randevular, sahibe kayıt gönderme, müşteri davet bağlantısı, klinik adı ve kurumsal rengi (kontrast kontrolüyle) |
| [`karne.html`](karne.html) | Paylaşılan bağlantının açıldığı sayfa: karne, klinik kaydı veya bakıcı notu; hasta listesine ya da sahibin karnesine ekleme, A4 yazdırma / PDF |
| [`rehber.html`](rehber.html) | Tehlikeli besinler araması (kaynaklı) ve Vikipedi API'siyle 32 ırklık ırk rehberi |
| [`klinikler.html`](klinikler.html) | Klinikler için tanıtım, kazanç hesaplayıcı, sürüm karşılaştırması ve JavaScript ile doğrulanan demo talep formu |
| [`afis.html`](afis.html) | Yazdırılabilir A4 afişler: QR'lı klinik tezgâh afişi ve fotoğraflı kayıp ilanı |
| [`gizlilik.html`](gizlilik.html) | Aydınlatma metni, dış hizmetler, KVKK hakları ve kullanım koşulları |
| [`404.html`](404.html) | Yanlış adreslerde gösterilen markalı sayfa |

## Gereksinimlerin karşılandığı yerler

Bağlantılar ilgili dosyanın ilgili satırını açar. Her fonksiyonun ayrıntılı açıklaması: [`docs/kod-aciklamasi.md`](docs/kod-aciklamasi.md).

| Gereksinim | Dosya ve satır |
|---|---|
| En az 3 sayfa ve ortak menü | 6 sayfa; hepsinde aynı menü: [`index.html:54`](index.html#L54), [`sahip.html:55`](sahip.html#L55), [`veteriner.html:55`](veteriner.html#L55), [`rehber.html:54`](rehber.html#L54), [`klinikler.html:54`](klinikler.html#L54), [`karne.html:55`](karne.html#L55) |
| Anlamsal etiketler | header [`index.html:33`](index.html#L33), nav [`index.html:54`](index.html#L54), main [`index.html:70`](index.html#L70), section [`index.html:119`](index.html#L119), article [`index.html:136`](index.html#L136), footer [`index.html:246`](index.html#L246); JS ile üretilen `article`: [`js/rehber.js:95`](js/rehber.js#L95) |
| meta viewport | Her sayfada; ör. [`index.html:5`](index.html#L5), [`sahip.html:5`](sahip.html#L5) |
| Doğrulama nitelikli form | Demo formu [`klinikler.html:262`](klinikler.html#L262): `required` + `minlength` [`klinikler.html:266`](klinikler.html#L266), `type="email"` [`klinikler.html:278`](klinikler.html#L278); diğer formlarda `min`/`max`/`step` [`sahip.html:262`](sahip.html#L262), `pattern` [`sahip.html:518`](sahip.html#L518) |
| Görsellerde anlamlı alt metni | [`index.html:94`](index.html#L94), [`klinikler.html:87`](klinikler.html#L87); JS'de [`js/sahip.js:183`](js/sahip.js#L183), [`js/rehber.js:274`](js/rehber.js#L274) |
| Tek harici CSS dosyası | [`index.html:25`](index.html#L25) — projede `<style>` etiketi ve `style=""` niteliği yok |
| Flexbox | [`css/style.css:387`](css/style.css#L387) (`display: flex` [`css/style.css:178`](css/style.css#L178)), [`css/style.css:634`](css/style.css#L634) |
| CSS Grid | [`css/style.css:1157`](css/style.css#L1157), [`css/style.css:1197`](css/style.css#L1197), [`css/style.css:1909`](css/style.css#L1909), sütunlar [`css/style.css:3796`](css/style.css#L3796) |
| En az 2 kırılma noktalı medya sorgusu | tablet [`css/style.css:3484`](css/style.css#L3484), masaüstü [`css/style.css:3721`](css/style.css#L3721) |
| Mobilde açılıp kapanan menü | düğme [`index.html:48`](index.html#L48), CSS [`css/style.css:487`](css/style.css#L487), JS [`js/ortak.js:255`](js/ortak.js#L255) |
| CSS değişkenleri (:root) | [`css/style.css:70`](css/style.css#L70), koyu tema [`css/style.css:132`](css/style.css#L132), JS ile değişen klinik rengi [`js/ortak.js:489`](js/ortak.js#L489) |
| Geçiş (transition) ve animasyon | [`css/style.css:124`](css/style.css#L124), [`css/style.css:939`](css/style.css#L939), [`css/style.css:907`](css/style.css#L907); hareketi azalt tercihi [`css/style.css:3820`](css/style.css#L3820) |
| :hover ve :focus | [`css/style.css:598`](css/style.css#L598), [`css/style.css:256`](css/style.css#L256), [`css/style.css:709`](css/style.css#L709) |
| Harici .js, satır içi olay yok | ör. [`index.html:27`](index.html#L27); HTML'de `onclick` vb. hiç yok |
| addEventListener ile en az 3 farklı olay | click [`js/ortak.js:269`](js/ortak.js#L269), keydown [`js/ortak.js:274`](js/ortak.js#L274), submit [`js/klinikler.js:125`](js/klinikler.js#L125), input [`js/rehber.js:141`](js/rehber.js#L141), change [`js/sahip.js:476`](js/sahip.js#L476), focusout [`js/ortak.js:451`](js/ortak.js#L451), reset [`js/sahip.js:479`](js/sahip.js#L479), resize [`js/sahip.js:886`](js/sahip.js#L886), hashchange [`js/karne.js:381`](js/karne.js#L381) |
| Dizi/JSON'dan createElement ile dinamik öğe | yardımcı [`js/ortak.js:56`](js/ortak.js#L56); JSON'dan kartlar [`js/rehber.js:94`](js/rehber.js#L94), [`js/rehber.js:183`](js/rehber.js#L183), [`js/veteriner.js:287`](js/veteriner.js#L287); SVG grafik [`js/sahip.js:905`](js/sahip.js#L905) |
| Arama veya filtreleme | [`js/rehber.js:83`](js/rehber.js#L83), [`js/sahip.js:290`](js/sahip.js#L290), [`js/veteriner.js:279`](js/veteriner.js#L279); Türkçe karakterli arama [`js/ortak.js:70`](js/ortak.js#L70) |
| classList ile görünüm değiştirme | menü [`js/ortak.js:264`](js/ortak.js#L264), koyu tema [`js/ortak.js:303`](js/ortak.js#L303), sekmeler [`js/sahip.js:365`](js/sahip.js#L365), hatalı alan [`js/ortak.js:393`](js/ortak.js#L393) |
| fetch ve async/await | data.json: [`js/rehber.js:59`](js/rehber.js#L59), [`js/veteriner.js:92`](js/veteriner.js#L92); anahtarsız API: Vikipedi [`js/rehber.js:219`](js/rehber.js#L219), Open-Meteo [`js/sahip.js:1094`](js/sahip.js#L1094) |
| Yükleniyor ve hata durumları | [`js/ortak.js:215`](js/ortak.js#L215), [`js/ortak.js:227`](js/ortak.js#L227); 404 kontrolü [`js/rehber.js:60`](js/rehber.js#L60) |
| localStorage | [`js/ortak.js:21`](js/ortak.js#L21), [`js/ortak.js:34`](js/ortak.js#L34); tema tercihi [`js/tema.js:12`](js/tema.js#L12), form taslağı [`js/klinikler.js:22`](js/klinikler.js#L22) |
| Gönderimde JS doğrulama (preventDefault) | [`js/klinikler.js:43`](js/klinikler.js#L43); kurallar [`js/ortak.js:331`](js/ortak.js#L331), formda `novalidate` [`klinikler.html:262`](klinikler.html#L262) |
| Hata mesajı ilgili alanın yanında | [`js/ortak.js:384`](js/ortak.js#L384) (`<alan id>-hata` paragrafına yazar), ör. [`klinikler.html:279`](klinikler.html#L279) |
| Başarılı gönderimde geri bildirim | [`js/klinikler.js:79`](js/klinikler.js#L79), panel [`klinikler.html:331`](klinikler.html#L331), bildirim [`js/ortak.js:192`](js/ortak.js#L192) |
| Kullanıcı girdisi textContent ile (innerHTML yok) | [`js/ortak.js:62`](js/ortak.js#L62); ör. [`js/klinikler.js:72`](js/klinikler.js#L72). Projede `innerHTML` hiç kullanılmadı; gelen veri ayrıca temizlenir [`js/kopru.js:76`](js/kopru.js#L76) |
| API anahtarı yok | Vikipedi [`js/rehber.js:231`](js/rehber.js#L231), Open-Meteo [`js/sahip.js:1099`](js/sahip.js#L1099) — ikisi de anahtarsız |
| GitHub deposu ve anlamlı commit'ler | [github.com/beyzanuryavuztr/patikarne](https://github.com/beyzanuryavuztr/patikarne) — 45 commit, Türkçe ve konu odaklı mesajlar |
| Düzenli klasör yapısı | `css/`, `js/`, `img/`, ek olarak `data/`, `fonts/`, `docs/` |

**Ek olarak (artı puan):** uygulama olarak kurulum ve çevrimdışı çalışma (PWA: [`manifest.webmanifest`](manifest.webmanifest), [`sw.js`](sw.js)), koyu tema, yazdırma CSS'i, erişilebilirlik (etiketler, `aria-*`, klavye ile kullanım, WCAG AA kontrast), `<dialog>` pencereler, kütüphanesiz SVG grafik, tarayıcının kendi `CompressionStream` özelliğiyle sıkıştırılmış paylaşım bağlantısı, Web Share API, yedekleme/geri yükleme, kendi sunucumuzdan yazı tipleri.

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
| Yazı tipleri | Bricolage Grotesque ve Onest, SIL Open Font License 1.1 (`fonts/`) | — |
| İkonlar | Lucide (ISC lisansı), SVG olarak | — |
| Fotoğraflar | Unsplash ve Pexels lisanslı; ayrıntı [`img/fotograflar/kaynaklar.md`](img/fotograflar/kaynaklar.md) | — |

## Ekran görüntüleri

### Masaüstü
<img src="img/readme/ana-sayfa-masaustu.webp" alt="Ana sayfa masaüstü görünümü" width="640">
<img src="img/readme/sahip-ozet-masaustu.webp" alt="Sahip paneli özet: yaklaşan tarihler, yürüyüş havası, mama takibi ve kilo grafiği" width="640">
<img src="img/readme/sahip-karne-masaustu.webp" alt="Sahip paneli karne listesi, arama ve filtre" width="640">
<img src="img/readme/sahip-paylas.webp" alt="Karneyi paylaşım bağlantısına dönüştürme" width="640">
<img src="img/readme/karne-masaustu.webp" alt="Paylaşılan karne sayfası" width="640">
<img src="img/readme/karne-yazdirma.webp" alt="Karnenin yazdırma görünümü" width="640">
<img src="img/readme/veteriner-masaustu.webp" alt="Klinik paneli hatırlatma listesi" width="640">
<img src="img/readme/veteriner-kayit-gonder.webp" alt="Klinik panelinden sahibe kayıt gönderme" width="640">
<img src="img/readme/rehber-besin-arama.webp" alt="Tehlikeli besin araması" width="640">
<img src="img/readme/rehber-irk-vikipedi.webp" alt="Vikipedi'den gelen ırk bilgisi" width="640">
<img src="img/readme/klinikler-masaustu.webp" alt="Klinikler için sayfası" width="640">
<img src="img/readme/klinikler-form-hatalari.webp" alt="Demo formunda alan yanında hata mesajları" width="640">

### Ürün özellikleri
<img src="img/readme/veteriner-ozet-davet.webp" alt="Klinik paneli: aylık özet ve hatırlatma listesi" width="640">
<img src="img/readme/kazanc-hesaplayici.webp" alt="Klinikler için kazanç hesaplayıcı" width="640">
<img src="img/readme/afis-klinik.webp" alt="QR kodlu klinik tezgâh afişi" width="640">
<img src="img/readme/klinigim-telefon.webp" alt="Sahip panelinde Kliniğim kartı" width="390"> <img src="img/readme/bakici-notu-telefon.webp" alt="Bakıcıya gönderilen bakım notu" width="390"> <img src="img/readme/afis-kayip-telefon.webp" alt="Kayıp ilanı" width="390">

### Telefon
<img src="img/readme/ana-sayfa-telefon.webp" alt="Ana sayfa telefon görünümü" width="390"> <img src="img/readme/mobil-menu.webp" alt="Telefonda açılan menü" width="390"> <img src="img/readme/sahip-telefon-koyu.webp" alt="Sahip paneli telefonda koyu tema" width="390">
<img src="img/readme/form-hatalari-telefon.webp" alt="Telefonda form hataları" width="390"> <img src="img/readme/karne-telefon.webp" alt="Telefonda karne, tablo karta dönüşür" width="390"> <img src="img/readme/veteriner-telefon.webp" alt="Klinik paneli telefonda" width="390">

### Durumlar
<img src="img/readme/sahip-bos-durum.webp" alt="Henüz hayvan eklenmemişken boş durum" width="640">
<img src="img/readme/yukleniyor-durumu.webp" alt="Veri yüklenirken iskelet görünümü" width="640">
<img src="img/readme/hata-durumu.webp" alt="Veri alınamadığında hata kutusu ve tekrar dene düğmesi" width="640">

## Klasör yapısı

```
patikarne/
├─ index.html  sahip.html  veteriner.html  karne.html  rehber.html  klinikler.html
├─ afis.html  gizlilik.html  404.html
├─ manifest.webmanifest     uygulama adı, simgeleri, kısayolları (PWA)
├─ sw.js                    service worker: önce ağ, bağlantı yoksa önbellek (çevrimdışı çalışma)
├─ css/style.css            tek stil dosyası (değişkenler, düzen, bileşenler, medya sorguları, yazdırma)
├─ js/tema.js               temayı sayfa çizilmeden uygular (<head> içinde, defer'siz)
├─ js/ortak.js              menü, tema, depo, tarih/metin araçları, bildirimler, form doğrulama, klinik rengi
├─ js/kopru.js              veri temizleme, paylaşım bağlantısı (sıkıştırma), WhatsApp, Google Takvim, dosya indirme
├─ js/anasayfa.js  js/sahip.js  js/veteriner.js  js/karne.js  js/rehber.js  js/klinikler.js  js/afis.js
├─ data/                    besinler.json, irklar.json, demo-hastalar.json
├─ fonts/                   woff2 yazı tipleri ve lisansları
├─ img/                     logo, ikonlar/ (uygulama simgeleri), fotograflar/, readme/, paylasim.jpg (bağlantı önizlemesi)
└─ docs/kod-aciklamasi.md   kodun dosya dosya açıklaması
```

## Test

Her geliştirme adımından sonra site gerçek bir tarayıcıda (Chrome) otomatik senaryolarla denendi: 6 sayfa, telefon/tablet/masaüstü genişlikleri, açık ve koyu tema; formların boş ve hatalı gönderimi; arama ve filtreler; veri alınamadığında hata kutusu; yükleniyor durumu; sahipten veterinere ve veterinerden sahibe paylaşım bağlantısının uçtan uca akışı; bozuk bağlantı; zararlı metin denemesi (`<img onerror>` düz yazı olarak görünür); yedek indirme ve geri yükleme; yatay taşma kontrolü; internet kesikken açılış (service worker); klinik daveti, afişler, bakıcı notu ve .ics dosyası (CRLF, 75 bayt satır katlama). Bütün sayfalar W3C HTML doğrulayıcısından hatasız ve uyarısız geçti. Kendi yazdığımız erişilebilirlik denetimi (etiket, alt metni, erişilebilir ad, başlık sırası, tekrarlı id ve görünen her metnin gerçek kontrast oranı) açık ve koyu temada, telefon ve masaüstünde sıfır sorunla sonuçlandı. Site zip'ten (`file://`) açıldığında da çalıştığı, veri dosyası gereken bölümlerin nedenini açıklayan bir mesaj gösterdiği doğrulandı.

## Yapay zekâ kullanım beyanı

Bu projede **Anthropic'in Claude** yapay zekâ asistanından (Claude Code) yararlandım. Nerede ve nasıl kullandığım:

- **Planlama:** Hocanın ödev belgesini gereksinim listeme göre karşılaştırma, fikrin değerlendirilmesi, benzer uygulamaların ve anahtarsız API'lerin araştırılması, sayfa planı ve takvim.
- **Kod:** HTML, CSS ve JavaScript dosyalarının tamamı benim yönlendirmemle Claude tarafından yazıldı. Ne yapılacağına, özelliklere ve tasarıma ben karar verdim; tasarımı iki kez beğenmeyip değiştirttim.
- **İçerik:** `data/besinler.json` (kaynaklarıyla), `data/irklar.json` ve `data/demo-hastalar.json` verilerinin hazırlanması; Vikipedi sayfa adlarının doğrulanması.
- **Görseller:** Unsplash/Pexels'tan lisanslı fotoğrafların seçilmesi, kırpılması ve WebP'ye çevrilmesi.
- **Test ve belgeler:** Otomatik tarayıcı testleri, bu README ve [`docs/kod-aciklamasi.md`](docs/kod-aciklamasi.md).

Kodun her bölümünü `docs/kod-aciklamasi.md` kılavuzuyla inceledim ve siteyi kendi telefonumda denedim. Hazır şablon veya eğitim videosu kullanılmadı.

## Önemli not

Patikarne tıbbi tavsiye vermez; kesin bilgi için veterinerinize danışın. Resmî kimlik ve aşı kaydı Tarım ve Orman Bakanlığı'nın PETVET sistemindedir. Klinik demo verilerindeki adlar kurgusaldır.
