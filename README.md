# Patikarne

**Canlı site:** https://beyzanuryavuztr.github.io/patikarne/
**GitHub deposu:** https://github.com/beyzanuryavuztr/patikarne

> Lütfen siteyi canlı adresten inceleyin. Dosyalar bilgisayarda doğrudan açılırsa tarayıcı `data/` klasöründeki JSON dosyalarını okumaya izin vermez (site bu durumu ekranda açıklar). Yerelde VS Code **Live Server** eklentisiyle açabilirsiniz.

Beyzanur Yavuz · RTEÜ Bilgisayar Mühendisliği · CEN303 Web ve Mobil Programlama final projesi

## Amaç

Patikarne, evcil hayvan sahipleri ile veteriner kliniklerini buluşturan iki panelli bir **dijital sağlık karnesidir**. Kâğıt aşı karnesi kaybolur, sonraki doz tarihi unutulur; klinikler hatırlatmaları tek tek telefonla yapar. Patikarne'de sahip aşı, parazit, ilaç, muayene ve tartım kayıtlarını tutar, yaklaşan tarihleri takvimine ekler ve karnesini tek bir bağlantıyla kliniğe gönderir. Klinik, aşısı yaklaşan hastaları tek listede görür ve hazır WhatsApp mesajıyla hatırlatır; muayenede yaptığı işlemi de aynı yoldan sahibe geri gönderir.

Site **saf HTML, CSS ve JavaScript** ile yazılmıştır; hiçbir çerçeve veya kütüphane kullanılmamıştır. Sunucu ve veritabanı yoktur: veriler tarayıcının `localStorage` hafızasında tutulur, iki panel arasındaki veri ise bağlantının `#` kısmında sıkıştırılmış olarak taşınır (bu kısım sunucuya hiç gönderilmez).

## Sayfalar

| Sayfa | Açıklama |
|---|---|
| [`index.html`](index.html) | Tanıtım, rol seçimi (hayvan sahibi / veteriner, seçim hatırlanır), nasıl çalışır, gizlilik |
| [`sahip.html`](sahip.html) | Sahip paneli: birden fazla hayvan, kayıt ekleme, karne arama/filtre, yaklaşan tarihler ve Google Takvim, mama bitiş tahmini, SVG kilo grafiği, köpekler için hava durumuna göre yürüyüş önerisi, karneyi paylaşma, yedekleme |
| [`veteriner.html`](veteriner.html) | Klinik paneli: 7 gün içinde gelen ve geciken uygulamalar için WhatsApp hatırlatmaları, hasta arama/filtre, bugünkü randevular, sahibe kayıt gönderme, klinik adı ve kurumsal rengi (kontrast kontrolüyle) |
| [`karne.html`](karne.html) | Paylaşılan bağlantının açıldığı sayfa: karneyi gösterir, hasta listesine veya sahibin karnesine ekler, A4 yazdırma / PDF |
| [`rehber.html`](rehber.html) | Tehlikeli besinler araması (kaynaklı) ve Vikipedi API'siyle 32 ırklık ırk rehberi |
| [`klinikler.html`](klinikler.html) | Klinikler için tanıtım, sürüm karşılaştırması ve JavaScript ile doğrulanan demo talep formu |

## Gereksinimlerin karşılandığı yerler

Bağlantılar ilgili dosyanın ilgili satırını açar. Her fonksiyonun ayrıntılı açıklaması: [`docs/kod-aciklamasi.md`](docs/kod-aciklamasi.md).

| Gereksinim | Dosya ve satır |
|---|---|
| En az 3 sayfa ve ortak menü | 6 sayfa; hepsinde aynı menü: [`index.html:39`](index.html#L39), [`sahip.html:40`](sahip.html#L40), [`veteriner.html:40`](veteriner.html#L40), [`rehber.html:39`](rehber.html#L39), [`klinikler.html:39`](klinikler.html#L39), [`karne.html:40`](karne.html#L40) |
| Anlamsal etiketler | header [`index.html:18`](index.html#L18), nav [`index.html:39`](index.html#L39), main [`index.html:55`](index.html#L55), section [`index.html:104`](index.html#L104), article [`index.html:121`](index.html#L121), footer [`index.html:231`](index.html#L231); JS ile üretilen `article`: [`js/rehber.js:95`](js/rehber.js#L95) |
| meta viewport | Her sayfada; ör. [`index.html:5`](index.html#L5), [`sahip.html:5`](sahip.html#L5) |
| Doğrulama nitelikli form | Demo formu [`klinikler.html:199`](klinikler.html#L199): `required` + `minlength` [`klinikler.html:203`](klinikler.html#L203), `type="email"` [`klinikler.html:215`](klinikler.html#L215); diğer formlarda `min`/`max`/`step` [`sahip.html:240`](sahip.html#L240), `pattern` [`sahip.html:394`](sahip.html#L394) |
| Görsellerde anlamlı alt metni | [`index.html:79`](index.html#L79), [`klinikler.html:72`](klinikler.html#L72); JS'de [`js/sahip.js:178`](js/sahip.js#L178), [`js/rehber.js:274`](js/rehber.js#L274) |
| Tek harici CSS dosyası | [`index.html:10`](index.html#L10) — projede `<style>` etiketi ve `style=""` niteliği yok |
| Flexbox | [`css/style.css:387`](css/style.css#L387) (`display: flex` [`css/style.css:178`](css/style.css#L178)), [`css/style.css:634`](css/style.css#L634) |
| CSS Grid | [`css/style.css:1157`](css/style.css#L1157), [`css/style.css:1197`](css/style.css#L1197), [`css/style.css:1909`](css/style.css#L1909), sütunlar [`css/style.css:3290`](css/style.css#L3290) |
| En az 2 kırılma noktalı medya sorgusu | tablet [`css/style.css:2996`](css/style.css#L2996), masaüstü [`css/style.css:3215`](css/style.css#L3215) |
| Mobilde açılıp kapanan menü | düğme [`index.html:33`](index.html#L33), CSS [`css/style.css:487`](css/style.css#L487), JS [`js/ortak.js:254`](js/ortak.js#L254) |
| CSS değişkenleri (:root) | [`css/style.css:70`](css/style.css#L70), koyu tema [`css/style.css:132`](css/style.css#L132), JS ile değişen klinik rengi [`js/ortak.js:488`](js/ortak.js#L488) |
| Geçiş (transition) ve animasyon | [`css/style.css:124`](css/style.css#L124), [`css/style.css:939`](css/style.css#L939), [`css/style.css:907`](css/style.css#L907); hareketi azalt tercihi [`css/style.css:3314`](css/style.css#L3314) |
| :hover ve :focus | [`css/style.css:598`](css/style.css#L598), [`css/style.css:256`](css/style.css#L256), [`css/style.css:709`](css/style.css#L709) |
| Harici .js, satır içi olay yok | ör. [`index.html:12`](index.html#L12); HTML'de `onclick` vb. hiç yok |
| addEventListener ile en az 3 farklı olay | click [`js/ortak.js:268`](js/ortak.js#L268), keydown [`js/ortak.js:273`](js/ortak.js#L273), submit [`js/klinikler.js:90`](js/klinikler.js#L90), input [`js/rehber.js:141`](js/rehber.js#L141), change [`js/sahip.js:460`](js/sahip.js#L460), focusout [`js/ortak.js:450`](js/ortak.js#L450), reset [`js/sahip.js:463`](js/sahip.js#L463), resize [`js/sahip.js:870`](js/sahip.js#L870), hashchange [`js/karne.js:305`](js/karne.js#L305) |
| Dizi/JSON'dan createElement ile dinamik öğe | yardımcı [`js/ortak.js:55`](js/ortak.js#L55); JSON'dan kartlar [`js/rehber.js:94`](js/rehber.js#L94), [`js/rehber.js:183`](js/rehber.js#L183), [`js/veteriner.js:200`](js/veteriner.js#L200); SVG grafik [`js/sahip.js:889`](js/sahip.js#L889) |
| Arama veya filtreleme | [`js/rehber.js:83`](js/rehber.js#L83), [`js/sahip.js:274`](js/sahip.js#L274), [`js/veteriner.js:192`](js/veteriner.js#L192); Türkçe karakterli arama [`js/ortak.js:69`](js/ortak.js#L69) |
| classList ile görünüm değiştirme | menü [`js/ortak.js:263`](js/ortak.js#L263), koyu tema [`js/ortak.js:302`](js/ortak.js#L302), sekmeler [`js/sahip.js:349`](js/sahip.js#L349), hatalı alan [`js/ortak.js:392`](js/ortak.js#L392) |
| fetch ve async/await | data.json: [`js/rehber.js:59`](js/rehber.js#L59), [`js/veteriner.js:90`](js/veteriner.js#L90); anahtarsız API: Vikipedi [`js/rehber.js:219`](js/rehber.js#L219), Open-Meteo [`js/sahip.js:1078`](js/sahip.js#L1078) |
| Yükleniyor ve hata durumları | [`js/ortak.js:214`](js/ortak.js#L214), [`js/ortak.js:226`](js/ortak.js#L226); 404 kontrolü [`js/rehber.js:60`](js/rehber.js#L60) |
| localStorage | [`js/ortak.js:20`](js/ortak.js#L20), [`js/ortak.js:33`](js/ortak.js#L33); tema tercihi [`js/tema.js:12`](js/tema.js#L12), form taslağı [`js/klinikler.js:21`](js/klinikler.js#L21) |
| Gönderimde JS doğrulama (preventDefault) | [`js/klinikler.js:42`](js/klinikler.js#L42); kurallar [`js/ortak.js:330`](js/ortak.js#L330), formda `novalidate` [`klinikler.html:199`](klinikler.html#L199) |
| Hata mesajı ilgili alanın yanında | [`js/ortak.js:383`](js/ortak.js#L383) (`<alan id>-hata` paragrafına yazar), ör. [`klinikler.html:216`](klinikler.html#L216) |
| Başarılı gönderimde geri bildirim | [`js/klinikler.js:78`](js/klinikler.js#L78), panel [`klinikler.html:268`](klinikler.html#L268), bildirim [`js/ortak.js:191`](js/ortak.js#L191) |
| Kullanıcı girdisi textContent ile (innerHTML yok) | [`js/ortak.js:61`](js/ortak.js#L61); ör. [`js/klinikler.js:71`](js/klinikler.js#L71). Projede `innerHTML` hiç kullanılmadı; gelen veri ayrıca temizlenir [`js/kopru.js:73`](js/kopru.js#L73) |
| API anahtarı yok | Vikipedi [`js/rehber.js:231`](js/rehber.js#L231), Open-Meteo [`js/sahip.js:1083`](js/sahip.js#L1083) — ikisi de anahtarsız |
| GitHub deposu ve anlamlı commit'ler | [github.com/beyzanuryavuztr/patikarne](https://github.com/beyzanuryavuztr/patikarne) — 26 commit, Türkçe ve konu odaklı mesajlar |
| Düzenli klasör yapısı | `css/`, `js/`, `img/`, ek olarak `data/`, `fonts/`, `docs/` |

**Ek olarak (artı puan):** koyu tema, yazdırma CSS'i, erişilebilirlik (etiketler, `aria-*`, klavye ile kullanım, WCAG AA kontrast), `<dialog>` pencereler, kütüphanesiz SVG grafik, tarayıcının kendi `CompressionStream` özelliğiyle sıkıştırılmış paylaşım bağlantısı, Web Share API, yedekleme/geri yükleme, kendi sunucumuzdan yazı tipleri.

## Kullanılan API'ler ve dış kaynaklar

| Kaynak | Ne için | Anahtar |
|---|---|---|
| [Vikipedi REST API](https://www.mediawiki.org/wiki/API:REST_API) (`/api/rest_v1/page/summary/`) | Irk açıklaması ve görseli; metin CC BY-SA 4.0, görseller Wikimedia Commons lisanslarıyla | Gerekmez |
| [Open-Meteo](https://open-meteo.com/) forecast ve geocoding | Anlık hava durumu ve şehir arama (CC BY 4.0, kaynak gösterimi sayfada) | Gerekmez |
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
├─ css/style.css            tek stil dosyası (değişkenler, düzen, bileşenler, medya sorguları, yazdırma)
├─ js/tema.js               temayı sayfa çizilmeden uygular (<head> içinde, defer'siz)
├─ js/ortak.js              menü, tema, depo, tarih/metin araçları, bildirimler, form doğrulama, klinik rengi
├─ js/kopru.js              veri temizleme, paylaşım bağlantısı (sıkıştırma), WhatsApp, Google Takvim, dosya indirme
├─ js/anasayfa.js  js/sahip.js  js/veteriner.js  js/karne.js  js/rehber.js  js/klinikler.js
├─ data/                    besinler.json, irklar.json, demo-hastalar.json
├─ fonts/                   woff2 yazı tipleri ve lisansları
├─ img/                     logo, fotograflar/, readme/ (ekran görüntüleri)
└─ docs/kod-aciklamasi.md   kodun dosya dosya açıklaması
```

## Test

Her geliştirme adımından sonra site gerçek bir tarayıcıda (Chrome) otomatik senaryolarla denendi: 6 sayfa, telefon/tablet/masaüstü genişlikleri, açık ve koyu tema; formların boş ve hatalı gönderimi; arama ve filtreler; veri alınamadığında hata kutusu; yükleniyor durumu; sahipten veterinere ve veterinerden sahibe paylaşım bağlantısının uçtan uca akışı; bozuk bağlantı; zararlı metin denemesi (`<img onerror>` düz yazı olarak görünür); yedek indirme ve geri yükleme; yatay taşma kontrolü. Renk çiftlerinin WCAG kontrast oranları hesaplandı (hepsi en az 4,5:1).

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
