# Patikarne kod açıklaması: çalışma kılavuzu

Bu belge Patikarne projesinin kodunu baştan sona, sade bir dille anlatır. Amacı, kodun her parçasını anlayıp gerektiğinde yazılı olarak kendi cümlelerimle açıklayabilmemdir.

---

## 1. Bu belge nasıl okunur

- Önce **2. Büyük resim** bölümünü okuyun. Sitenin genel çalışma mantığını orada anlattım; ayrıntılar ancak bu resim kafada oturunca anlam kazanıyor.
- Bir terimi bilmiyorsanız **3. Temel kavramlar sözlüğü** bölümüne bakın. Her kavramın yanında bu projeden küçük bir örnek var.
- **4. Dosya dosya açıklama** bölümü, her JavaScript dosyasını fonksiyon fonksiyon anlatır. Fonksiyon adları koddaki adların aynısıdır; kodda arama yaparak (Ctrl+F) hemen bulabilirsiniz.
- **5. Gereksinim → nerede** tablosu, ödev belgesindeki her maddenin hangi dosyada ve hangi fonksiyon ya da seçicide karşılandığını gösterir. Satır numarası yerine ad verdim, çünkü satır numaraları kod değiştikçe kayar.
- **6. Hoca sorarsa** bölümü, sınavda gelebilecek sorulara birinci tekil şahısla yazılmış örnek cevaplardır.
- **7. Kendini sına** bölümü cevapsız sorulardan oluşur; belgeyi bitirdikten sonra kendimi denemek için.

Kod alıntıları `bu biçimde` gösterilir ve en fazla birkaç satırdır.

---

## 2. Büyük resim

Patikarne, evcil hayvan sahipleri ile veteriner kliniklerini buluşturan bir dijital sağlık karnesidir. Sitenin tek cümlelik amacı: *kedinin, köpeğinin sağlık karnesi cebinde; aşı gününü kaçırma, veterinerinle tek bağlantıyla paylaş.* Site dokuz HTML sayfasından oluşur. Ana altı sayfa: tanıtım ve rol seçimi için `index.html`, hayvan sahibi paneli `sahip.html`, klinik paneli `veteriner.html`, tehlikeli besinler ve ırklar için `rehber.html`, doğrulamalı iletişim formu için `iletisim.html`, paylaşılan karnenin açıldığı `karne.html`. Yardımcı üç sayfa: yazdırılabilir afişler `afis.html`, gizlilik ve kullanım koşulları `gizlilik.html`, yanlış adresler için `404.html`.

Sitenin bir sunucusu ve veritabanı yoktur. GitHub Pages yalnızca dosyaları tarayıcıya gönderir; bütün işlem kullanıcının tarayıcısında JavaScript ile yapılır. Kullanıcının verileri (hayvanlar, aşı kayıtları, klinik ayarları, tema tercihi) tarayıcının `localStorage` adlı küçük kalıcı hafızasında, başına `patikarne:` eklenmiş anahtarlarla ve JSON metni olarak saklanır. Bu yüzden sayfa yenilense ya da tarayıcı kapatılıp açılsa da veriler durur; ama başka bir cihazda görünmez.

İki panel vardır. **Sahip paneli**nde (menüde adı "Karnem") kullanıcı hayvan ekler; aşı, parazit, ilaç, muayene ve tartım kayıtları girer; yaklaşan tarihleri görür; mama paketinin ne zaman biteceğini ve kilo grafiğini izler; köpeği varsa hava durumuna göre yürüyüş önerisi alır. Panel beş sekmeden oluşur: **Özet · Kayıtlar · Ekle · Paylaş · Araçlar**. **Klinik paneli**nde veteriner aşısı yaklaşan hastaları, hasta listesini ve randevuları görür, klinik adını ve kurumsal rengini ayarlar. Rol seçildikten sonra menüdeki panel bağlantısının adı da role göre "Karnem" ya da "Klinik paneli" olur.

İki panel birbirine sunucu olmadan **paylaşım bağlantısı** ile bağlanır. Sahip "Paylaş" dediğinde karnesi JSON'a çevrilir, tarayıcının kendi `CompressionStream` özelliğiyle sıkıştırılır, base64url denen bağlantıya uygun bir metne çevrilir ve `karne.html#veri=z.<kod>` biçiminde bir adresin içine yazılır. Bu bağlantı WhatsApp ile kliniğe gönderilir. Klinik bağlantıyı açınca `karne.html` adresin `#` sonrasındaki kısmını okur, çözer, güvenlik için temizler ve "Hasta listeme ekle" düğmesi sunar. Klinik muayenede yaptığı işlemi de aynı yoldan sahibe geri gönderir; sahip "Karneme ekle" der. Adresin `#` işaretinden sonraki kısmı tarayıcı tarafından sunucuya hiç gönderilmez, bu yüzden veri GitHub Pages sunucusuna ulaşmaz.

Dış servisler şu yerlerde kullanılır. Rehber sayfasında bir ırkın açıklaması ve fotoğrafı **Vikipedi REST özet API**'sinden `fetch` ile alınır. Sahip panelindeki yürüyüş kartı, hava durumunu **Open-Meteo hava tahmini API**'sinden, yazılan şehir adının koordinatını ise **Open-Meteo konum arama (geocoding) API**'sinden alır. Bu üç servis de anahtar (API key) istemez. Ayrıca iki hazır bağlantı biçimi kullanılır: yaklaşan tarihi takvime eklemek için **Google Takvim şablon bağlantısı** (`calendar.google.com/calendar/render?action=TEMPLATE...`) ve mesaj göndermek için **wa.me bağlantısı**. Bu ikisi veri çekmez, yalnızca kullanıcıyı hazır doldurulmuş bir sayfaya götüren bağlantılardır. Projenin kendi veri dosyaları (`data/besinler.json`, `data/irklar.json`, `data/demo-hastalar.json`) da `fetch` ile okunur.

---

## 3. Temel kavramlar sözlüğü

**HTML elemanı ve etiket.** HTML, sayfanın iskeletidir. `<p>` bir etikettir; `<p>Merhaba</p>` bütünü bir elemandır (açılış etiketi, içerik, kapanış etiketi). Örnek: `<nav id="ana-menu" class="ana-menu">` sayfanın ana menüsüdür.

**Nitelik (attribute).** Etiketin içine yazılan ek bilgidir. `<input required minlength="3">` içindeki `required` ve `minlength="3"` niteliktir. Klinikler formunda `type="email"` niteliği alanın e-posta olması gerektiğini söyler.

**CSS seçici.** Stilin hangi elemanlara uygulanacağını seçen ifadedir. `.dugme` "class'ı dugme olan her şey", `#icerik` "id'si icerik olan eleman", `.ana-menu.acik` "hem ana-menu hem acik class'ına sahip eleman" demektir.

**CSS değişkeni (custom property).** `--` ile başlayan, bir kere tanımlanıp her yerde kullanılan değerdir. `:root { --renk-vurgu: ...; }` ile tanımlanır, `color: var(--renk-vurgu);` ile kullanılır. Koyu temada yalnızca değişkenlerin değeri değişir, kuralların kendisi değişmez.

**Flexbox.** Elemanları tek bir satır ya da sütun boyunca dizen düzen yöntemidir (`display: flex`). Örnek: üst banttaki logo ve menü `.ust-bant__ic { display: flex; justify-content: space-between; }` ile iki uca yaslanır.

**Grid.** Elemanları satır ve sütunlardan oluşan bir ızgaraya yerleştirir (`display: grid`). Örnek: `.irk-listesi` telefonda tek sütun, tablette `repeat(2, 1fr)`, masaüstünde `repeat(4, 1fr)` olur.

**Medya sorgusu.** Ekran genişliği gibi koşullara göre farklı CSS uygular. `@media (min-width: 40em) { ... }` ancak ekran en az 640 piksel genişse çalışır. Projede iki kırılma noktası var: 40em (tablet) ve 64em (masaüstü).

**DOM.** Tarayıcının HTML'den oluşturduğu, JavaScript ile okunup değiştirilebilen ağaç yapısıdır. `document.getElementById("besin-listesi")` DOM'dan bir elemanı bulur.

**Olay (event) ve addEventListener.** Olay, tıklama, yazma, form gönderme gibi kullanıcı hareketleridir. `oge.addEventListener("click", fonksiyon)` "bu elemana tıklanınca şu fonksiyonu çalıştır" demektir. Projede 14 farklı tarayıcı olayı kullanılır: `click`, `input`, `change`, `submit`, `keydown`, `focusout`, `focus`, `reset`, `resize`, `hashchange`, `close` (pencere kapanınca), `error` (QR görseli yüklenemezse), `beforeinstallprompt` (uygulama kurulabilir olunca), `transitionend` (belirme geçişi bitince). Bunlara ek olarak `ortak.js`'in kendi ürettiği bir özel olay vardır: `kurulum-hazir` (`document.dispatchEvent(new Event("kurulum-hazir"))`).

**Olay temsilciliği (event delegation).** Her düğmeye ayrı dinleyici eklemek yerine, düğmelerin ortak kapsayıcısına tek dinleyici eklenir. Tıklama olayı içten dışa doğru "kabarcıklanır" (bubbling); kapsayıcı olayı yakalar, `olay.target.closest(".kayit__sil")` ile hangi düğmeye basıldığını bulur. Liste sürekli yeniden çizildiği için bu yöntem şarttır: yeni çizilen düğmelere tek tek dinleyici eklemeye gerek kalmaz. Örnek: sahip panelindeki `kayit-listesi` kapsayıcısı.

**createElement / textContent / replaceChildren.** `document.createElement("article")` boş bir eleman üretir. `oge.textContent = metin` metni **düz yazı** olarak koyar; içinde `<script>` yazsa bile HTML olarak yorumlanmaz. Projede metni HTML olarak yorumlayan hiçbir yöntem kullanılmaz. `kapsayici.replaceChildren(a, b, c)` kapsayıcının eski içeriğini silip yerine verilen elemanları koyar. Projede bu üçlü `ogeOlustur` yardımcısında birleşir.

**classList.** Bir elemanın class listesini yönetir. `classList.add("tema-koyu")`, `classList.remove(...)`, `classList.toggle("secili", seciliMi)`, `classList.contains("acik")`. Görünüm değişikliklerinin çoğu bu yolla yapılır; stilin kendisi CSS'te kalır.

**dataset (data-* nitelikleri).** HTML'de `data-` ile başlayan nitelikler elemana veri iliştirir. `<button data-rol-sec="sahip">` için JavaScript'te `dugme.dataset.rolSec` "sahip" verir (tireli ad otomatik olarak camelCase olur).

**localStorage ve JSON.stringify/parse.** `localStorage` yalnızca metin saklar. Dizi ya da nesne saklamak için `JSON.stringify(deger)` ile metne çevrilir, okurken `JSON.parse(metin)` ile geri nesneye dönüştürülür. Projede bu işi `depoYaz` ve `depoOku` yapar.

**fetch.** Bir adresten veri isteyen tarayıcı fonksiyonudur. `fetch("data/besinler.json")` bir yanıt döndürür; `yanit.json()` yanıtın gövdesini JavaScript nesnesine çevirir. Projede her istek `fetch(adres, zamanAsimi())` biçiminde yazılır: yanıt 8 saniyede gelmezse istek iptal edilir (bkz. `ortak.js` → `zamanAsimi`).

**Promise.** "Sonucu ileride gelecek bir iş"i temsil eden nesnedir. `fetch` hemen bir Promise döndürür; veri geldiğinde Promise "yerine getirilir", hata olursa "reddedilir".

**async/await.** Promise'lerle çalışmayı okunur hâle getirir. `async function` içinde `await fetch(...)` yazınca fonksiyon o satırda sonucu bekler, ama tarayıcıyı dondurmaz. Örnek: `besinleriYukle`.

**try/catch.** Hata çıkabilecek kodu `try` içine koyarız; hata olursa `catch` bloğu çalışır ve sayfa çökmez. Projede her `fetch` ve her `localStorage` erişimi try/catch içindedir.

**novalidate ve validity.** Formdaki `novalidate` niteliği, tarayıcının kendi uyarı baloncuklarını kapatır; ama `required`, `minlength` gibi nitelikler çalışmaya devam eder. Tarayıcı her alan için bir `validity` nesnesi tutar: `validity.typeMismatch` (e-posta biçimi yanlış), `validity.rangeOverflow` (sayı ya da tarih çok büyük), `validity.patternMismatch` (desene uymuyor) gibi. Ben bu bilgileri okuyup kendi Türkçe mesajımı alanın altına yazıyorum.

**defer.** `<script src="..." defer>` betiğin HTML okunurken paralel indirilmesini, ama HTML tamamen okunduktan sonra ve sayfadaki sırasıyla çalıştırılmasını sağlar. Böylece JavaScript çalıştığında bütün elemanlar DOM'da hazırdır ve `ortak.js` her zaman sayfaya özel dosyadan önce çalışır.

**`<dialog>` ve showModal.** `<dialog>` tarayıcının yerleşik açılır pencere elemanıdır. `pencere.showModal()` pencereyi açar, arkasını karartır (`::backdrop`), odağı içine alır ve Escape tuşuyla kapanmasını sağlar. `pencere.close()` kapatır. Örnek: rehberdeki `irk-penceresi`. Projedeki bütün pencereler `class="pencere"` taşır ve `ortak.js` → `pencereleriKur` hepsine aynı kapatma davranışını verir.

**SVG ve createElementNS.** SVG, çizgilerden ve şekillerden oluşan vektörel görsel biçimidir; HTML içine yazılabilir. SVG elemanları HTML'den farklı bir "ad alanına" (namespace) aittir, bu yüzden `createElement` ile değil `document.createElementNS("http://www.w3.org/2000/svg", "line")` ile üretilir. Aksi hâlde eleman oluşur ama ekranda çizilmez. Örnek: kilo grafiği.

**base64url.** İkili veriyi (baytları) yalnızca harf, rakam ve birkaç işaretten oluşan metne çevirme yöntemidir. Normal base64 `+`, `/` ve `=` kullanır; bunlar adreslerde sorun çıkarır. base64url'de `+` yerine `-`, `/` yerine `_` kullanılır ve sondaki `=` dolgu işaretleri atılır.

**CompressionStream.** Tarayıcının yerleşik sıkıştırma aracıdır (bir kütüphane değildir). `new CompressionStream("deflate-raw")` metni zip dosyalarındakine benzer biçimde küçültür. Tersi `DecompressionStream`'dir. Paylaşım bağlantısının kısa olmasını sağlar.

**Hash (#) ve neden sunucuya gitmediği.** Adresin `#` işaretinden sonraki kısmına "parça" (fragment) ya da hash denir. Tarayıcı sunucudan sayfayı isterken yalnızca `#` öncesini gönderir; `#` sonrası yalnızca tarayıcıda kalır ve `window.location.hash` ile okunur. Bu yüzden `karne.html#veri=...` açıldığında sunucu yalnızca "karne.html" isteğini görür.

**WCAG kontrast oranı.** WCAG, web erişilebilirlik kurallarıdır. İki rengin parlaklıkları formülle hesaplanır ve oranlanır; sonuç 1:1 (aynı renk) ile 21:1 (siyah-beyaz) arasındadır. Normal metin için en az 4.5:1 gerekir. Projede klinik renginin okunaklı olup olmadığı `kontrastOrani` ile bu formülle kontrol edilir.

---

## 4. Dosya dosya açıklama

Her HTML sayfası JavaScript dosyalarını şu sırayla yükler: önce `tema.js` (defer olmadan), sonra `ortak.js` (defer), gerekiyorsa `kopru.js` (defer), en son sayfaya özel dosya (defer). Bütün dosyalar sıradan betik (script) olarak yüklendiği için bir dosyada tanımlanan fonksiyonlar sonraki dosyalarda doğrudan kullanılabilir.

### 4.1 `js/tema.js`

**Amacı.** Kullanıcının seçtiği temayı (açık ya da koyu) sayfa ekrana çizilmeden önce uygulamak. Tema düğmesinin kendisi bu dosyada değil, `ortak.js` içindedir.

**`kayitliTemayiUygula()`** Girdi almaz, değer döndürmez.
- `localStorage.getItem("patikarne:tema")` ile kayıtlı temayı okur. Burada `depoOku` kullanılamaz, çünkü `ortak.js` henüz yüklenmemiştir; bu yüzden anahtarın tamamı (`patikarne:` öneki dahil) elle yazılmıştır. Değer `depoYaz` tarafından JSON olarak yazıldığı için `JSON.parse` ile okunur.
- Okuma try/catch içindedir: gizli sekmede ya da kapatılmış depolamada hata çıkarsa sessizce devam eder.
- Kayıt "acik" ya da "koyu" değilse işletim sisteminin tercihine bakar: `window.matchMedia("(prefers-color-scheme: dark)").matches`.
- Sonuç "koyu" ise `document.documentElement.classList.add("tema-koyu")` ile `<html>` etiketine class ekler. CSS'teki `:root.tema-koyu` kuralı renk değişkenlerini değiştirir.

**Neden `defer` yok?** `defer`'lı bir betik HTML tamamen okunduktan sonra çalışır; o ana kadar tarayıcı sayfayı açık temayla çizmeye başlamış olur ve koyu tema seçen kullanıcı bir an beyaz bir parlama görür. `tema.js` `<head>` içinde defer'sız olduğu için tarayıcı onu hemen, `<body>` çizilmeden önce çalıştırır. Bu dosya yalnızca `<html>` elemanına dokunur ve `<html>` o anda zaten vardır, bu yüzden erken çalışması sorun değildir. Dosya çok küçük olduğu için sayfa açılışını da yavaşlatmaz.

### 4.2 `js/ortak.js`

**Amacı.** Bütün sayfalarda kullanılan ortak araçlar. Dosya 12 bölümdür: (1) localStorage yardımcıları, (2) eleman oluşturma ve metin araçları, (3) tarih araçları, (4) bildirim/yükleniyor/hata kutuları, (5) menü, tema düğmesi ve panel bağlantısı, (6) form doğrulama, (7) klinik rengi, (8) uygulama olarak kurulum, (9) ekrana girerken belirme, (10) gezen kedi ve köpek, (11) hareketli ikonlar, (12) uçan martı ve kutlama yağmuru. Dosyanın sonunda şu fonksiyonlar sırayla hemen çağrılır: `bildirimAlaniniHazirla()`, `pencereleriKur()`, `menuyuKur()`, `temaDugmesiniKur()`, `panelBaglantisiniAyarla()`, `kayitliKlinikRenginiUygula()`, `servisCalisaniniKaydet()`, `belirmeAnimasyonunuKur()`, `gezenHayvanlariEkle()`, `ikonlariCiz()`, `martiyiEkle()`.

Dört sabit vardır: `DEPO_ONEKI = "patikarne:"` (bütün anahtarların öneki, aynı tarayıcıdaki başka sitelerin verisiyle karışmasın diye), `CANLI_SITE` (canlı sitenin adresi), `TUR_ADLARI` (`kedi` → "Kedi", `kopek` → "Köpek") ve `CINSIYET_ADLARI` (`disi` → "Dişi", `erkek` → "Erkek"). Son ikisi yalnızca burada tanımlıdır; sahip, klinik, karne ve rehber sayfaları aynı listeyi kullanır.

#### localStorage yardımcıları

- **`turAdi(deger)`** Bir değerin türünü adıyla verir: dizi ise `"dizi"`, `null` ise `"yok"`, değilse `typeof` sonucu (`"object"`, `"string"` …). `typeof []` de `"object"` verdiği için diziyi ayrı ayırt etmek gerekir.
- **`depoOku(anahtar, varsayilanDeger, beklenenTur)`** Önekli anahtarı okur, `JSON.parse` ile nesneye çevirir. Kayıt yoksa (`null`) ya da metin bozuksa varsayılan değeri döndürür. Ayrıca okunan değerin **türünü** kontrol eder: beklenen tür varsayılandan anlaşılır (`depoOku("hayvanlar", [])` bir dizi bekler); varsayılanı `null` olan anahtarlarda üçüncü parametreyle verilir (`depoOku("rol", null, "string")`, `depoOku("klinik", null, "object")`). Tür uymuyorsa (ör. liste yerine metin kaydedilmişse) varsayılan döner; böylece elle bozulmuş bir kayıt sayfayı çökertmez.
- **`depoYaz(anahtar, deger)`** Değeri `JSON.stringify` ile metne çevirip yazar. Başarılıysa `true`, hafıza doluysa (QuotaExceededError) `false` döner. Çağıran kod bu sonuca bakarak kullanıcıyı uyarır.
- **`depoyuTemizle()`** "Bütün verileri sil" için. `Object.keys(localStorage)` ile bütün anahtarları dolaşır, `patikarne:` ile başlayanları siler; yalnızca tema tercihini (`patikarne:tema`) bırakır.
- **`depoSil(anahtar)`** Tek bir kaydı siler; hata olursa sessiz kalır.

#### Eleman ve metin araçları

- **`ogeOlustur(etiketAdi, sinifAdi, metin)`** Projenin en çok kullanılan fonksiyonu. `createElement` ile eleman üretir, varsa class'ı ve metni ekler, elemanı döndürür. Metin her zaman `textContent` ile yazılır. Örnek: `ogeOlustur("p", "kucuk-metin", "Merhaba")`.
- **`aramaMetni(metin)`** Aramayı kolaylaştırmak için metni sadeleştirir: `toLocaleLowerCase("tr")` ile Türkçe kurallarla küçük harfe çevirir (normal `toLowerCase` "I" harfini "i" yapar, Türkçede doğrusu "ı"dır), sonra ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u, â/î/û gibi harfleri dönüştürür ve baştaki/sondaki boşlukları atar. Böylece "Çikolata", "çikolata" ve "cikolata" aynı sonucu verir.
- **`guvenliAdresMi(adres)`** Adres metin mi ve `https://` ile mi başlıyor, kontrol eder. JSON dosyasından ya da Vikipedi'den gelen bir adres bağlantıya konmadan önce bu kontrolden geçer; böylece `javascript:` gibi tehlikeli adresler bağlantı olamaz.
- **`telefonuDuzenle(telefon)`** Türk cep telefonunu WhatsApp biçimine çevirir. Önce rakam dışındaki her şeyi atar (`replace(/\D/g, "")`), başta "90" ya da "0" varsa çıkarır, kalan 10 haneli ve "5" ile başlıyorsa başına "90" ekler. Örnek: "0532 123 45 67" → "905321234567". Geçersizse boş metin döner.
- **`kimlikUret()`** Kayıtlar ve hayvanlar için benzersiz kimlik üretir. Tarayıcı destekliyorsa `crypto.randomUUID()`, desteklemiyorsa zaman damgası ile rastgele sayıdan oluşan bir metin kullanır.
- **`zamanAsimi()`** `fetch(adres, zamanAsimi())` biçiminde kullanılır. `{ signal: AbortSignal.timeout(8000) }` döndürür: yanıt 8 saniyede gelmezse istek iptal edilir ve `catch` bloğu çalışır. Böylece "yükleniyor" durumu sonsuza kadar sürmez, hata kutusu gösterilir. `AbortSignal.timeout`'u tanımayan eski tarayıcılarda boş nesne döner (zaman aşımı olmaz ama kod çalışır).

#### Tarih araçları

Tarihler her yerde `"YYYY-AA-GG"` metni olarak saklanır (ör. "2026-12-01"). Bu biçimin güzel yanı, metin olarak alfabetik sıralandığında tarih sırasına da girmesidir; bu yüzden kodda `a.tarih.localeCompare(b.tarih)` ile sıralama yapılabilir.

- **`ikiHane(sayi)`** Sayıyı iki haneye tamamlar: 5 → "05".
- **`tarihMetni(tarih)`** Date nesnesini yerel saate göre "YYYY-AA-GG" metnine çevirir. `getMonth()` 0'dan başladığı için `+ 1` eklenir.
  - **Neden `toISOString` kullanılmıyor?** `toISOString` tarihi UTC'ye (Greenwich saati) çevirir. Türkiye UTC+3 olduğu için gece 00:00 ile 03:00 arasında `new Date().toISOString()` bir önceki günü verir. Biri gece 01:00'de aşı kaydı eklese tarih dün olarak kaydedilirdi. `getFullYear/getMonth/getDate` yerel saati kullandığı için bu sorun olmaz.
- **`bugunMetni()`** Bugünün tarihini "YYYY-AA-GG" olarak verir.
- **`tarihAyristir(metin)`** Metni yerel Date nesnesine çevirir. Önce düzenli ifade ile biçimi kontrol eder (`/^\d{4}-\d{2}-\d{2}$/`), sonra `new Date(yil, ay - 1, gun)` oluşturur. JavaScript "31 Şubat"ı hata vermeden 3 Mart'a çevirir; bu yüzden oluşan tarihin yıl, ay ve günü girilenle aynı mı diye bakılır, değilse `null` döner.
- **`gunEkle(metin, gunSayisi)`** ve **`ayEkle(metin, aySayisi)`** Tarihe gün ya da ay ekler (eksi sayı çıkarır). `setDate` ve `setMonth` ay ve yıl geçişlerini kendisi halleder: `gunEkle("2026-12-30", 3)` → "2027-01-02".
- **`gunFarki(metin)`** Verilen tarihin bugünden kaç gün sonra olduğunu verir; geçmiş tarihler için eksi sayı döner. İki Date nesnesi çıkarılınca milisaniye farkı çıkar; 86.400.000'e (bir gündeki milisaniye) bölünür.
  - **Neden `Math.round`?** Yaz saati uygulanan bölgelerde saatin ileri ya da geri alındığı gün 23 ya da 25 saattir. O günü kapsayan iki gece yarısı arasındaki fark tam katı çıkmaz (ör. 4,96 gün). `Math.round` sonucu en yakın tam güne yuvarlayarak bu küçük sapmayı yok eder. Türkiye'de şu an yaz saati uygulaması olmasa da kod her saat diliminde doğru çalışır.
- **`tarihGoster(metin)`** "2026-12-01" metnini "1 Aralık 2026" gibi okunur Türkçe biçime çevirir (`toLocaleDateString("tr-TR", ...)`).
- **`sonrakiDurumu(tarih)`** Sahip ve klinik paneli ortak kullanır. Kalan güne göre rozet metni ve rengi verir: geçmişse "5 gün gecikti" (kırmızı, `yuksek`), bugünse "Bugün", 7 gün içindeyse "3 gün sonra" (turuncu, `orta`), daha uzaksa yeşil (`dusuk`).
- **`tarihBloguOlustur(tarihMetni)`** Takvim yaprağı görünümlü küçük tarih bloğu üretir ("29 / Ara"). Süs olduğu için `aria-hidden="true"` verilir; tarih yanındaki metinde zaten yazılıdır. Sahip panelindeki yaklaşan tarihler ve klinikteki hatırlatma kartları bunu kullanır.

#### Bildirim, yükleniyor ve hata kutuları

- **`bildirimAlaniniHazirla()`** Sayfa açılırken boş bir `.bildirim-alani` ekler ve ona `role="status"` ile `aria-live="polite"` verir. Neden açılışta? Ekran okuyucular yalnızca **önceden var olan** bir "canlı bölgedeki" değişiklikleri okur; alan ilk mesajla birlikte eklenseydi o ilk mesaj okunmazdı.
- **`bildirimGoster(mesaj, tur)`** Ekranın altında birkaç saniye görünen kısa mesaj (toast) gösterir. Mesajı `bildirimAlaniniHazirla`'nın verdiği alana ekler. `tur` "hata" ise kırmızı görünüm için `bildirim--hata` class'ı eklenir; değilse başına küçük, zıplayan bir kalp süsü (`aria-hidden`) konur. Aynı anda en fazla iki bildirim kalır; her biri 4,5 saniye sonra `setTimeout` ile silinir.
- **`sayarakGoster(oge)`** Bir öğedeki sayıyı (ör. "%61") 0'dan gerçek değerine kadar `requestAnimationFrame` ile sayarak gösterir; sayının önündeki ve arkasındaki yazı aynen kalır. "Hareketi azalt" açıksa sayı doğrudan yazılır. Klinik panelindeki aylık özet kutuları bunu kullanır.
- **`yukleniyorGoster(kapsayici, kutuSayisi)`** Verinin geleceği yere gri, yanıp sönen "iskelet" kutular koyar. Görme engelli kullanıcı için görünmez bir "Yükleniyor…" metni ekler ve kapsayıcıya `aria-busy="true"` verir. Animasyon CSS'teki `iskelet-parilti` ile yapılır.
- **`hataKutusuGoster(kapsayici, aciklama, tekrarDeneFonksiyonu)`** Veri alınamazsa kapsayıcının içine açıklama ve isteğe bağlı "Tekrar dene" düğmesi koyar (`role="alert"`). Özel bir durum: sayfa bilgisayardan dosya olarak açıldıysa (`window.location.protocol === "file:"`), tarayıcı güvenlik nedeniyle `fetch` ile yerel JSON okumaya izin vermez. Bu durumda kullanıcıya bunu açıklayan bir metin ve aynı sayfanın canlı sitedeki adresine giden bir bağlantı gösterilir.

#### Açılır pencereler

- **`pencereleriKur()`** Sayfadaki bütün `<dialog class="pencere">` elemanlarına tek tip kapatma davranışı verir. Her pencereye bir `click` dinleyicisi eklenir: tıklanan eleman pencerenin kendisiyse (`olay.target === pencere`, yani içerik kutusuna değil arkadaki karartılmış alana tıklanmışsa) ya da `data-pencere-kapat` niteliği olan bir düğmeyse (`closest("[data-pencere-kapat]")`) pencere `close()` ile kapanır. Escape tuşunu tarayıcı kendisi işler. Böylece rehberdeki ırk penceresi, sahip panelindeki hayvan penceresi ve klinikteki iki pencere için ayrı ayrı kapatma kodu yazılmaz.

#### Menü, tema düğmesi ve panel bağlantısı

- **`menuyuKur()`** Telefondaki açılır menüyü çalıştırır. İçindeki **`menuyuAyarla(acilsinMi)`** yardımcısı üç şeyi birlikte yapar: menüye `acik` class'ını verir ya da kaldırır (`classList.toggle("acik", acilsinMi)`), düğmenin `aria-expanded` niteliğini günceller, düğmenin görünmez metnini "Menüyü aç"/"Menüyü kapat" yapar. Üç dinleyici vardır: düğmeye `click` menüyü açar/kapatır; belgeye `keydown` ile Escape tuşu menüyü kapatıp odağı düğmeye geri verir; menüye `click` ile bir bağlantıya tıklanınca menü kapanır (`olay.target.closest("a")`). Menünün görünmesi ve kaybolması CSS'te `.ana-menu.acik` kuralıyla, geçiş efektiyle olur. Düğmenin ikonu da CSS'te `[aria-expanded="true"]` seçicisiyle hamburgerden çarpıya döner.
- **`temaDugmesiniKur()`** Tema düğmesine tıklanınca `classList.toggle("tema-koyu")` çalışır. `toggle` class eklendiyse `true`, kaldırıldıysa `false` döndürdüğü için sonuç doğrudan "koyu mu" bilgisi olarak kullanılır ve `depoYaz("tema", ...)` ile kaydedilir. İçteki **`dugmeyiGuncelle()`** düğmenin `aria-pressed` niteliğini ve metnini günceller.
- **`panelBaglantisiniAyarla()`** Menüdeki panel bağlantısı (`data-panel-linki` niteliğine sahip olan) normalde ana sayfadaki rol seçimine (`index.html#rol`) gider. Kayıtlı rol "sahip" ise adresi `sahip.html`, metni "Karnem" olur; "veteriner" ise adresi `veteriner.html`, metni "Klinik paneli" olur. Metin `textContent` ile değiştirilir. Rol `depoOku("rol", null, "string")` ile okunur.

#### Form doğrulama

Bütün formlar bu fonksiyonları ortak kullanır. Kural şu: bir alanın hata mesajı, id'si `<alan id'si>-hata` olan `<p>` etiketine yazılır (radyo düğmelerinde `<name>-hata`). Örnek: `id="eposta"` alanının hatası `id="eposta-hata"` paragrafına gider.

- **`alanHatasiniBul(alan)`** Bir alanın hata mesajını üretir; hata yoksa boş metin döner. Sırasıyla bakar: onay kutusu işaretli mi; radyo grubunda seçim var mı; `validity.badInput` (sayı alanına harf gibi); zorunlu alan boş mu; isteğe bağlı alan boşsa sorun yok; `minLength`'ten kısa mı (mesajda o anki uzunluğu da söyler); e-posta biçimi (`validity.typeMismatch`); telefon (`telefonuDuzenle` boş dönerse); en büyük/en küçük değer (`rangeOverflow`/`rangeUnderflow`, tarih alanlarında tarihi okunur biçimde yazar); ondalık basamak (`stepMismatch`); desen (`patternMismatch`). Bazı alanlarda HTML'de özel mesaj tanımlıdır ve `dataset` ile okunur: `data-zorunlu-mesaji`, `data-max-mesaji`, `data-desen-mesaji`.
- **`alaniDogrula(alan)`** `alanHatasiniBul`'un mesajını ilgili `-hata` paragrafına `textContent` ile yazar, alanı saran `.alan` kutusuna `alan--hatali` class'ını verir ya da kaldırır (kırmızı kenarlık CSS'ten gelir), `aria-invalid` niteliğini ayarlar. Geçerliyse `true` döner.
- **`formuDogrula(form)`** Formun bütün alanlarını (`form.elements`) dolaşır. Adı olmayan, devre dışı, dosya seçici, düğme ve gizli (`[hidden]`) bir bölümün içindeki alanları atlar. Gizli alanları atlamak önemli: örneğin "Kilo" alanı zorunludur ama yalnızca kayıt türü "Tartım" seçilince görünür; görünmediği sürece doğrulamaya girmez. Radyo gruplarının her birine bir kez bakar. İlk hatalı alanı döndürür (çağıran kod odağı oraya taşır); hepsi doğruysa `null` döner.
- **`formHatalariniTemizle(form)`** Formdaki bütün hata metinlerini, `alan--hatali` class'larını ve `aria-invalid` niteliklerini temizler. Form sıfırlanırken ya da pencere yeniden açılırken kullanılır.
- **`canliDogrulamayiKur(form)`** Kullanıcı yazarken anlık geri bildirim verir. Dinleyicileri tek tek alanlara değil forma ekler (olay temsilciliği). `input`: alan zaten hatalı işaretliyse her tuşta yeniden kontrol eder, düzeltilince mesaj kaybolur. `change`: radyo, onay kutusu ve açılır listede seçim değişince kontrol eder. `focusout`: dolu bir yazı alanından çıkınca kontrol eder. Boş bir alana dokunup çıkana hemen hata gösterilmez; bu, kullanıcıyı daha yazmaya başlamadan azarlamamak için. `blur` yerine `focusout` seçilmesinin nedeni, `focusout`'un kabarcıklanması; `blur` kabarcıklanmaz ve form seviyesinde yakalanamaz.

#### Klinik rengi ve kontrast

- **`goreliParlaklik(hexRenk)`** "#c4302a" gibi bir rengin WCAG'e göre göreli parlaklığını (0 siyah, 1 beyaz) hesaplar. Kırmızı, yeşil ve mavi kanallar onaltılık sistemden sayıya çevrilir (`parseInt(..., 16) / 255`), WCAG'in gama düzeltmesi uygulanır ve gözün renklere duyarlılığına göre ağırlıklandırılır (yeşil en ağır: 0.7152).
- **`kontrastOrani(renk1, renk2)`** `(parlak + 0.05) / (koyu + 0.05)` formülüyle iki renk arasındaki kontrast oranını verir (1 ile 21 arası).
- **`klinikRenginiUygula(renk)`** Renk geçerli bir altı haneli hex kodu değilse klinik değişkenlerini kaldırır. Geçerliyse `<html>` elemanına satır içi stil olarak `--klinik-vurgu` değişkenini verir. Düğme yazısının rengini de hesaplar (`--klinik-vurgu-metin`): rengin beyazla kontrastı 4.5:1 veya üstüyse beyaz, değilse mürekkep rengi (`#1f1a2e`). CSS'te `--renk-vurgu: var(--klinik-vurgu, #c4302a)` yazdığı için klinik rengi varsa o, yoksa varsayılan koyu mercan kullanılır. Koyu temada `:root.tema-koyu` kuralı `--renk-vurgu`'yu doğrudan açık mercana (`#ff8a7a`) ayarladığı için klinik rengi koyu temada etkisiz kalır (koyu bir renk koyu zeminde okunmaz).
- **`kayitliKlinikRenginiUygula()`** Sayfa açılırken kayıtlı rengi uygular. Role bakar: rol "veteriner" ise kliniğin kendi ayarı (`klinik` anahtarı), değilse sahibin bağlı olduğu klinik (`benimKlinigim` anahtarı) okunur.

#### Uygulama kurulumu, belirme, gezen hayvanlar ve ikonlar

Bu bölümlerin (8–11) ayrıntıları aşağıda, **4.10** (CSS hareketleri) ve **4.13** (PWA) başlıklarında anlatılıyor: `servisCalisaniniKaydet`, `uygulamaOlarakAcikMi`, `iPhoneMu`, `belirmeAnimasyonunuKur`, `svgOgesi`, `hayvanCiz`, `gezenHayvanlariEkle`, `sekilleriEkle`, `ikonlariCiz`. Burada yalnızca iki ortak araç önemli:

- **`svgOgesi(etiketAdi, nitelikler)`** `createElementNS` ile SVG elemanı üretir ve verilen nitelikleri `setAttribute` ile ekler. Kilo grafiği, ikonlar, gezen hayvanlar, martı ve sahip panelindeki hayvan yüzü bununla çizilir.
- **`sekilleriEkle(kap, sekiller)`** `[etiket, nitelikler, (varsa) iç parçalar]` biçimindeki bir listeyi sırayla SVG elemanlarına çevirip kaba ekler. İç parçası olan bir şekil (`g` grubu gibi) için kendini yeniden çağırır.

#### Uçan martı ve kutlama yağmuru (bölüm 12)

İkisi de yalnızca süstür: `aria-hidden="true"` ile ekran okuyucudan gizlenir ve "hareketi azalt" açıksa hiç eklenmez. Hareketlerin kendisi CSS'tedir.

- **`hareketAzMi()`** `window.matchMedia("(prefers-reduced-motion: reduce)").matches` sonucunu döndürür. `gezenHayvanlariEkle`, `martiyiEkle` ve `kutla` bu kontrolü kullanır.
- **`martiyiEkle()`** Sayfaya görünmez bir `.gokyuzu` şeridi ve içine SVG ile çizilmiş bir martı (`.marti`; kanatlar, gövde, gaga, göz) ekler. CSS'teki `marti-uc` animasyonu martıyı 40 saniyede bir sayfanın üst kısmından kanat çırparak geçirir. Martıya tıklanınca `otuyor` sınıfı eklenir ve başının üstünde "Ak ak!" baloncuğu çıkar (baloncuğun metni CSS'te `.marti::after { content: "Ak ak!"; }` ile yazılır). Sınıf önce kaldırılıp `void marti.offsetWidth` okunur; böylece her tıklamada animasyon baştan başlar.
- **`kutla()`** Kayıt veya hayvan eklenince çağrılır (`sahip.js`). Ekranın ortasına bir `.kutlama` kabı ve 12 küçük parça (sırayla pati, kalp, kemik) ekler. Her parça çember üzerinde farklı bir yöne uçar: açı `(i / 12) * 2 * Math.PI`, uzaklık biraz rastgeledir; yön `Math.cos` ve `Math.sin` ile `--x`, `--y` CSS değişkenlerine yazılır, dönüş açısı `--don`'a. CSS'teki `sacil` animasyonu parçaları bu değerlere uçurup soldurur. 1,3 saniye sonra kap `setTimeout` ile silinir.

### 4.3 `js/kopru.js`

**Amacı.** Patikarne'nin dış dünyayla veri alışverişi: dışarıdan gelen veriyi (yedek dosyası, paylaşım bağlantısı) temizlemek, Google Takvim bağlantısı üretmek, dosya indirmek, paylaşım bağlantısını oluşturup çözmek, WhatsApp ve paylaşma yardımcıları, yaklaşan tarihleri bulmak. Sahip, veteriner, karne ve afiş sayfalarında yüklenir.

İki sabit: `KAYIT_TIPLERI` (geçerli kayıt türleri: asi, ilac, parazit, ziyaret, tartim) ve `KAYIT_TIP_ADLARI` (ekranda görünen adları).

#### Gelen veriyi temizleme

Temel ilke: dışarıdan gelen veri güvenilmezdir. Biri yedek dosyasını ya da bağlantıyı elle değiştirmiş olabilir. Bu yüzden yalnızca bilinen alanlar, doğru türde ve makul uzunluktaysa alınır; geri kalan her şey atılır. `localStorage`'dan okunan veri de aynı temizlikten geçer (`sahip.js` başında).

- **`metinAl(deger, enFazla)`** Metin değilse boş metin döner; metinse boşlukları kırpıp en fazla `enFazla` karaktere keser.
- **`tarihAl(deger)`** Geçerli bir "YYYY-AA-GG" tarihi değilse `null` döner.
- **`fotoAl(deger)`** Fotoğraf yalnızca `data:image/jpeg;base64,` ya da `data:image/png;base64,` ile başlayan ve 400.000 karakterden kısa bir metinse kabul edilir.
- **`mamaTemizle(ham)`** Mama bilgisini kontrol eder: paket 0–50 kg, günlük miktar 5–2000 g, başlangıç geçerli tarih. Sayıları yuvarlar (`Math.round(paketKg * 10) / 10` bir ondalık bırakır).
- **`hayvanTemizle(ham)`** Hayvan nesnesini temizler. Adı ve türü ("kedi" ya da "kopek") yoksa `null` döner. Mikroçip yalnızca tam 15 rakamsa alınır (`/^\d{15}$/`). Kimlik yoksa yenisini üretir.
- **`kayitTemizle(ham)`** Kayıt nesnesini temizler. Tür, başlık ve tarih zorunludur. Kilo yalnızca tartım kayıtlarında ve 0–150 kg arasındaysa alınır, iki ondalığa yuvarlanır. Kaynak yalnızca "klinik" ya da "sahip" olabilir.
- **`yedekVerisiniTemizle(veri)`** Yedek dosyasının `uygulama: "patikarne"` alanı ve iki dizisi yoksa `null` döner. En fazla 50 hayvan ve 2000 kayıt alır, hepsini temizler ve yalnızca yedekteki hayvanlara ait kayıtları bırakır.

#### Google Takvim bağlantısı

- **`googleTakvimLinki(baslik, tarih, aciklama)`** Tüm gün süren bir etkinlik için Google Takvim adresi üretir. Tarihteki tireler atılır ("20261205"). Google'ın kuralı gereği bitiş tarihi bir sonraki gündür, bu yüzden `gunEkle(tarih, 1)` kullanılır. Başlık ve açıklama `encodeURIComponent` ile adrese uygun hâle getirilir (boşluk, Türkçe harf, & gibi karakterler bozulmasın diye). API anahtarı gerekmez; yalnızca bir bağlantıdır.

#### Dosya indirme

- **`dosyaIndir(dosyaAdi, icerik, turu)`** İçerikten bir `Blob` (bellekte duran dosya) oluşturur, `URL.createObjectURL` ile ona geçici bir adres verir, görünmez bir `<a download>` bağlantısı oluşturup ona tıklatır ve bağlantıyı kaldırır. Bir saniye sonra `URL.revokeObjectURL` ile geçici adresi serbest bırakır (bellek boşa tutulmasın).

#### Paylaşım bağlantısı

Bu bölüm iki paneli bağlayan köprüdür. Akış: JSON → sıkıştırma → base64url → `karne.html#veri=z.<kod>`. `BAGLANTI_SINIRI = 1800` sabiti, mesajlaşma uygulamalarında güvenle açılabilecek yaklaşık bağlantı uzunluğudur; bu sayı aşılırsa kullanıcı uyarılır.

- **`baytlariBase64urlYap(baytlar)`** Bayt dizisini base64url metnine çevirir. Her baytı `String.fromCharCode` ile tek bir karaktere çevirip "ikili metin" oluşturur, `btoa` ile base64 yapar, sonra `+`→`-`, `/`→`_` değiştirir ve sondaki `=` işaretlerini atar.
  - **Neden önce bayta çeviriyoruz?** `btoa` yalnızca kodu 0–255 arasındaki karakterleri kabul eder. "ş", "ğ", "ı" gibi Türkçe harflerin kodu 255'ten büyüktür ve `btoa("Maya'nın aşısı")` hata verir. Bu yüzden metin önce `TextEncoder` ile UTF-8 baytlarına çevrilir (her bayt 0–255 arasıdır), base64 bu baytlara uygulanır. Sıkıştırılmış veri de zaten bayt dizisidir.
- **`base64urlBaytlaraCevir(kod)`** Tersini yapar: `-`→`+`, `_`→`/` geri çevrilir, uzunluk 4'ün katı olana kadar `=` eklenir, `atob` ile çözülür ve her karakter `charCodeAt` ile yeniden bayta dönüşür.
- **`sikistir(metin)`** async. Tarayıcı `CompressionStream` desteklemiyorsa `null` döner. Destekliyorsa metni bir Blob'a koyup akışı `deflate-raw` sıkıştırıcısından geçirir ve sonucu bayt dizisi (`Uint8Array`) olarak döndürür.
- **`sikistirmayiAc(baytlar)`** async. `DecompressionStream` ile sıkıştırmayı açar ve metni döndürür.
- **`bosAlanlariAt(nesne)`** Değeri `null`, `undefined` ya da boş metin olan alanları atar; bağlantı kısalır.
- **`paylasilacakHayvan(hayvan)`** ve **`paylasilacakKayit(kayit)`** Paylaşıma yalnızca gerekli alanları seçer. Fotoğraf hiçbir zaman bağlantıya girmez (hem çok büyük hem de gereksiz).
- **`karneYukuOlustur(hayvan, kayitListesi, sahipAdi, sahipTelefonu)`** Sahipten veterinere giden yükü (bağlantıya girecek veriyi) hazırlar: `{ v: 1, tip: "karne", tarih, hayvan, sahip, kayitlar }`. `v: 1` biçim sürümüdür; ileride biçim değişirse eski bağlantılar tanınabilsin diye.
- **`islemYukuOlustur(klinik, hayvan, kayitListesi)`** Veterinerden sahibe giden yük: `tip: "islem"`, klinik adı ve telefonu, hayvanın kimliği, adı ve türü, yeni kayıtlar.
- **`paylasimLinkiOlustur(yuk)`** async. `new URL("karne.html", window.location.href)` ile bulunduğu sayfaya göre karne sayfasının tam adresini bulur (canlı sitede de yerelde de doğru çalışır). Yükü JSON'a çevirir ve sıkıştırmayı dener. Başarılıysa `#veri=z.` + kod döner; `z.` öneki "bu veri sıkıştırılmış" anlamına gelir. Sıkıştırma yoksa ya da hata verirse `#veri=` + sıkıştırılmamış UTF-8 baytlarının base64url hâli döner.
- **`paylasimYukunuCoz(hashMetni)`** async. Bağlantıyı çözer ve temizler; herhangi bir sorunda `null` döner.
  1. Düzenli ifade `/^#veri=(z\.)?([A-Za-z0-9_-]+)$/` ile biçimi kontrol eder; birinci grup `z.` önekini, ikinci grup kodu yakalar.
  2. Kodu baytlara çevirir; `z.` varsa sıkıştırmayı açar, yoksa `TextDecoder` ile UTF-8 metne çevirir.
  3. Metin 200.000 karakterden uzunsa reddeder (beklenmedik büyüklükte veri).
  4. `JSON.parse` eder; `v` 1 değilse ya da tür "karne", "islem" veya "bakici" değilse reddeder.
  5. Hayvanı `hayvanTemizle` ile temizler, fotoğrafı ve demo işaretini sıfırlar; klinik ve sahip bilgilerini temizler; en fazla 200 kaydı `kayitTemizle` ile temizler.
  6. Klinikten gelen (`islem`) kayıtların kaynağı her zaman "klinik" yapılır. Böylece sahip panelinde "Klinikten · doğrulanmadı" etiketiyle görünürler; sahip kendi girdiği kayıtla karıştırmaz.
  Bütün çözme adımları try/catch içindedir; bozuk ya da eksik kopyalanmış bağlantı sayfayı çökertmez.

#### WhatsApp ve paylaşma

- **`whatsappLinki(telefon, mesaj)`** `https://wa.me/<numara>?text=<mesaj>` adresi üretir. Numara geçerliyse WhatsApp doğrudan o kişiyle açılır; numara boşsa adres `https://wa.me/?text=...` olur ve WhatsApp kişi seçmeyi ister.
- **`paylasVeyaKopyala(baslik, metin, baglanti)`** async. Telefonda `navigator.share` varsa telefonun kendi paylaş menüsünü açar. Kullanıcı vazgeçerse (`AbortError`) "iptal" döner, bu bir hata sayılmaz. Paylaşım yoksa ya da başka bir hata olursa bağlantıyı panoya kopyalamayı dener.
- **`panoyaKopyala(metin)`** async. `navigator.clipboard.writeText` ile panoya kopyalar; "kopyalandi" ya da "basarisiz" döner.

#### Yaklaşan tarihler

- **`yaklasanKayitlariBul(kayitListesi)`** Sahip ve veteriner paneli ortak kullanır. Aynı uygulamanın yalnızca **en son** kaydına bakar: anahtar, tür ile sadeleştirilmiş başlığın birleşimidir (ör. `"asi:kuduz asisi"`). Böylece geçen yılki kuduz aşısının "sonraki tarihi", aşı bu yıl yapıldıysa artık listede görünmez. Sonra sonraki tarihi olanları süzer ve en yakından uzağa sıralar.

### 4.4 `js/anasayfa.js`

**Amacı.** Ana sayfadaki rol seçimini çalıştırmak. Seçim kaydedilir ama otomatik yönlendirme yapılmaz; kullanıcı ana sayfayı her zaman görebilir.

`ROL_BILGILERI` nesnesi her rolün görünen adını ve sayfasını tutar.

- **`rolBilgisi(rol)`** Kayıtlı rolün bilgisini `ROL_BILGILERI`'nden verir. Rol bilinen bir değer değilse (elle bozulmuş kayıt) `null` döner; kontrol `Object.prototype.hasOwnProperty.call(ROL_BILGILERI, rol)` ile yapılır (böylece "toString" gibi her nesnede bulunan adlar rol sayılmaz).
- **`rolSecimDugmeleriniKur()`** `data-rol-sec` niteliği olan iki düğmeye `click` dinleyicisi ekler. Tıklanınca `dugme.dataset.rolSec` ile seçilen rolü okur, `depoYaz("rol", ...)` ile kaydeder ve `window.location.href` ile ilgili panele gider.
- **`devamSeridiniGoster()`** Daha önce rol seçilmişse gizli olan "Son seçiminiz: ..." şeridinin metnini ve bağlantısını doldurup `hidden = false` ile görünür yapar. Metin `textContent` ile yazılır.
- **`uygulamaAcilisiniYonlendir()`** Site ana ekrandaki simgeden açılınca (`manifest.webmanifest`'teki açılış adresi `index.html?kaynak=uygulama`), uygulama kipindeyse (`uygulamaOlarakAcikMi`) ve rol biliniyorsa `window.location.replace` ile doğrudan panele geçer. Menüdeki "Ana sayfa" bağlantısında bu adres parametresi olmadığı için ana sayfa her zaman açılabilir.

### 4.5 `js/iletisim.js`

**Amacı.** İletişim sayfasındaki formu çalıştırmak: gönderimde JavaScript ile doğrulama, hata mesajlarının alanın altında gösterilmesi, yarım kalan mesajın taslak olarak saklanması ve başarılı gönderimde teşekkür paneli. Ödevdeki form gereksinimlerinin ana karşılığı bu dosya ve `iletisim.html`'deki `iletisim-formu`dur.

`TASLAK_ALANLARI` taslağa kaydedilecek alanların `name` değerleridir; onay kutusu bilinçli olarak taslağa girmez (her seferinde yeniden onaylanmalı).

- **`mesajSayaciniGuncelle()`** Mesaj kutusunun altındaki "0 / 600" sayacını günceller. Üst sınır HTML'deki `maxlength`'ten okunur (`mesajAlani.maxLength`).
- **`taslagiKaydet()`** Formdaki alanların değerlerini bir nesneye toplayıp `depoYaz("iletisimTaslak", ...)` ile kaydeder. `iletisimFormu.elements[alanAdi]` alanı `name` ile bulur.
- **`taslagiYukle()`** Sayfa açılınca kayıtlı taslak varsa alanlara geri yazar. Değerin metin olup olmadığını kontrol eder (elle bozulmuş kayıt formu bozmasın).
- **`formuGonder(olay)`** Formun `submit` olayında çalışır:
  1. `olay.preventDefault()` ile tarayıcının formu gönderip sayfayı yenilemesini engeller.
  2. `formuDogrula(iletisimFormu)` çağrılır. Hatalı alan varsa odak ilk hatalı alana taşınır, ekranın altında "Lütfen işaretli alanları düzeltin." bildirimi çıkar ve fonksiyon biter. Hata mesajları zaten `alaniDogrula` tarafından her alanın altına yazılmıştır.
  3. Geçerliyse mesaj `iletisimMesajlari` listesine eklenir ve taslak silinir.
  4. Teşekkür metni kullanıcının adıyla **`textContent`** ile yazılır. Bu önemli: kullanıcı ad alanına `<img src=x onerror=...>` yazsa bile ekranda yalnızca düz metin olarak görünür, çalışmaz.
  5. Form sıfırlanır ve gizlenir; teşekkür paneli görünür olur ve `focus()` ile odak ona taşınır (panelde `tabindex="-1"` olduğu için odaklanabilir). Ekran okuyucu kullanıcıları da sonucu hemen duyar.
- **`yeniMesajBaslat()`** "Yeni mesaj yaz" düğmesinde paneli gizler, formu gösterir ve odağı ad alanına verir.

Dosyanın sonunda dinleyiciler eklenir: `submit` → `formuGonder`; formun `input` olayı (her tuşta) → mesaj alanıysa sayacı güncelle ve her durumda taslağı kaydet; "Yeni mesaj" düğmesine `click`. Ardından `canliDogrulamayiKur(iletisimFormu)`, `taslagiYukle()` ve `mesajSayaciniGuncelle()` çağrılır.

### 4.6 `js/rehber.js`

**Amacı.** Rehber sayfasının iki bölümünü çalıştırmak: (1) `data/besinler.json`'dan tehlikeli besinleri okuyup arama ve tür filtresi uygulamak, (2) `data/irklar.json`'dan ırk listesini okuyup bir ırka tıklanınca açıklamayı ve fotoğrafı Vikipedi API'sinden getirmek. Her iki bölümde de yükleniyor ve hata durumları ekranda gösterilir.

İki "durum" nesnesi vardır: `besinDurumu` (tüm besinler, kaynaklar, arama metni, seçili tür) ve `irkDurumu`. Ekran her zaman bu durumdan yeniden çizilir; bu, "veri bir yerde, ekran ondan üretilir" yaklaşımıdır. Ayrıca `RISK_ADLARI`, `BOYUT_ADLARI`, `TUY_ADLARI` kod değerlerini ("yuksek", "kisa") okunur metne çevirir; tür adları için `ortak.js`'teki `TUR_ADLARI` kullanılır.

#### Ortak yardımcılar

- **`cipSeciminiGuncelle(grup, secilenCip)`** Gruptaki her çipe bakar; seçilene `secili` class'ı ve `aria-pressed="true"`, diğerlerine tersini verir.
- **`cipGrubunuKur(grupSecici, durum, yenidenCiz)`** Bir filtre çipi grubuna tek `click` dinleyicisi ekler (olay temsilciliği). Tıklanan çipin `data-tur` değerini duruma yazar, seçimi günceller ve verilen çizim fonksiyonunu çağırır. Hem besin hem ırk filtresi bu tek fonksiyonu kullanır.
- **`turMetni(turler)`** `["kedi","kopek"]` → "Kedi ve köpek için" gibi okunur metin üretir.

#### Tehlikeli besinler

- **`besinleriYukle()`** async. Önce `yukleniyorGoster(besinListesi, 3)` ile iskelet kutular koyar. `await fetch("data/besinler.json", zamanAsimi())`; yanıt başarılı değilse (`!yanit.ok`, ör. 404) kendisi bir hata fırlatır, çünkü `fetch` yalnızca ağ hatasında reddedilir, 404'te reddedilmez. Başarılıysa besinleri ve kaynakları duruma yazar (kaynaklar `id`'ye göre bir nesnede tutulur, kartta hızlı bulunsun diye), kaynak notunu yazar ve listeyi çizer. Hata olursa `hataKutusuGoster` ile açıklama ve kendisini yeniden çağıran "Tekrar dene" düğmesi gösterir.
- **`kaynakNotunuYaz(veri)`** Listenin altına kaynak adlarını ve güncelleme tarihini yazar.
- **`besinEslesiyorMu(besin)`** Filtre fonksiyonu. Tür seçiliyse ve besin o türe ait değilse elenir. Arama metni besinin adı ve eş anlamlıları içinde aranır (ör. "şarap" yazınca "Alkol" bulunur). Her iki taraf da `aramaMetni` ile sadeleştirildiği için büyük/küçük harf ve Türkçe karakter farkı önemli değildir.
- **`besinSatiriOlustur(besin, acikMi)`** Bir besin için tek satır oluşturur: `<li>` içinde bir `<details>`. Kapalıyken `<summary>` satırında yalnızca risk rengini taşıyan küçük nokta, besinin adı, hangi hayvan için olduğu ve sağda bir "+" görünür; dokununca "Neden tehlikeli" ve "Olası belirtiler" tanım listesi (`<dl>`, `<dt>`, `<dd>`) ile kaynak bağlantısı açılır, "+" dönerek "×" olur. Böylece 25 besin tek ekrana sığar. `acikMi` doğruysa satır açık gelir: arama 3 veya daha az sonuç verdiğinde kullanıcı aradığını hemen görsün diye. Kaynak adresi `guvenliAdresMi` kontrolünden geçerse bağlantı olur. Bütün metinler `ogeOlustur` ile, yani `textContent` ile yazılır.
- **`besinGrubuOlustur(risk, besinler, acikMi)`** Aynı risk düzeyindeki besinleri bir `<section>` içinde toplar: başlıkta renkli rozet ("Yüksek risk") ve besin sayısı, altında satırların listesi (`<ul>`).
- **`besinleriGoster()`** Durumu süzer (`filter(besinEslesiyorMu)`), sonuç yoksa "bulunamadı" kutusu gösterir. Bu kutuda bilerek "Listede olmaması o besinin güvenli olduğu anlamına gelmez" uyarısı vardır. Sonuç varsa besinleri yüksek, orta ve düşük risk sırasıyla `filter` ile gruplara ayırır, boş olmayan her grup için `besinGrubuOlustur`'u çağırır (az sonuç varsa satırlar açık gelir) ve grupları `replaceChildren(...gruplar)` ile koyar (`...` yayma işleci diziyi tek tek argümana açar) ve "25 besinden 3 tanesi gösteriliyor" gibi sonuç sayısını yazar.

Arama kutusuna `input` dinleyicisi eklenir: her tuşta arama metni duruma yazılır ve liste yeniden çizilir.

#### Irk rehberi

- **`irklariYukle()`** `besinleriYukle` ile aynı kalıp: iskelet, `fetch("data/irklar.json")`, hata kutusu.
- **`irkEslesiyorMu(irk)`** Tür filtresi ve ad ile köken üzerinde arama.
- **`irkOzeti(irk)`** Pencerenin başlığı altındaki özet satırını üretir: "Köpek · Büyük, kısa tüylü · Köken: Türkiye".
- **`irkKartiOlustur(irk)`** Irk kartını oluşturur. Her kartın "Ayrıntılar" düğmesine doğrudan `click` dinleyicisi eklenir ve ırk nesnesi kapanış (closure) ile hatırlanır. Düğmenin `aria-label`'ı "Kangal hakkında ayrıntılar" gibidir, çünkü ekran okuyucuda 32 tane aynı "Ayrıntılar" düğmesi ayırt edilemezdi.
- **`irklariGoster()`** Süzer, kartları çizer, sonuç sayısını yazar.
- **`vikipediOzetiGetir(dil, baslik)`** async. Vikipedi REST API'sinden özet getirir. Adres: `https://tr.wikipedia.org/api/rest_v1/page/summary/<başlık>`. Önce `sessionStorage`'a (yalnızca o sekme açıkken duran hafıza) bakar; aynı ırk ikinci kez açılırsa istek atılmaz. Dil yalnızca "en" ya da "tr" olabilir (`guvenliDil`), başlıktaki boşluklar `_` yapılır ve `encodeURIComponent` uygulanır. Yanıttan yalnızca üç alan saklanır: özet metni (`extract`), küçük görsel adresi (`thumbnail.source`, `guvenliAdresMi` kontrolüyle) ve sayfa adresi.
- **`irkPenceresiniAc(irk)`** async. Pencere başlığını ve özetini doldurur, içerik alanına iskelet koyar, pencere kapalıysa `showModal()` ile açar, sonra Vikipedi özetini bekler. Başarılıysa `irkAyrintisiniGoster`, hata olursa pencerenin içinde "Tekrar dene" düğmeli hata kutusu gösterir. **`irkIstegiNo`** sayacı her açılışta bir artar ve istek numarası saklanır: kullanıcı pencereyi kapatıp hemen başka bir ırk açarsa, önceki ırkın geç gelen yanıtı (numarası artık güncel olmadığı için) yeni pencereye yazılmaz.
- **`irkAyrintisiniGoster(irk, ozet)`** Varsa görseli `<img>` olarak ekler; `alt` metni anlamlıdır ("Kangal ırkından bir köpek (Vikipedi görseli)") ve `loading = "lazy"` verilir. Özet metni yoksa JSON'daki kısa notu gösterir. Türkçe madde yoksa İngilizce özet gösterildiğini belirtir. Veteriner uyarısı ve lisans bilgisi ekler (Vikipedi metni CC BY-SA 4.0 lisanslıdır, kaynak gösterilmesi gerekir). Lisans cümlesi bağlantının yanına `document.createTextNode` ile eklenir; bu da düz metin üretir.

Pencere kapatma bu dosyada değil, `ortak.js` → `pencereleriKur` içindedir: kapat düğmesinde `data-pencere-kapat` niteliği vardır, ayrıca arkadaki karartılmış alana tıklamak (`olay.target === pencere`) pencereyi kapatır.

Dosyanın sonunda `besinleriYukle()` ve `irklariYukle()` çağrılır. İkisi async olduğu için birbirini beklemeden paralel yüklenir.

### 4.7 `js/sahip.js`

**Amacı.** Hayvan sahibi panelini (`sahip.html`, menüde "Karnem") çalıştırmak. En büyük dosyadır; yedi ana bölümden oluşur: veriler, ekranı çizme, sekmeler, kayıt formu, hayvan penceresi, mama/kilo/hava kartları, paylaşma (kliniğim, bakıcı notu, kayıp ilanı, kurulum dahil) ve yedekleme. Panelin beş sekmesi ekranda **Özet · Kayıtlar · Ekle · Paylaş · Araçlar** adını taşır; koddaki adları (`data-sekme` ve `id="sekme-..."`) sırasıyla `ozet`, `karne`, `ekle`, `paylas`, `araclar`'dır.

#### Veriler ve yardımcılar

Dosyanın başında üç değişken localStorage'dan okunur: `hayvanlar`, `kayitlar`, `seciliHayvanId` (`depoOku("seciliHayvan", null, "string")`). İlk ikisi okunurken `map(hayvanTemizle).filter(Boolean)` ile temizlenir: elle bozulmuş kayıtlar `null` olur ve `filter(Boolean)` ile atılır. `TIP_BILGILERI` her kayıt türünün görünen adını ve "Uygulama adı" alanı için önerilerini tutar. `karneFiltresi` karne aramasının durumudur.

- **`verileriKaydet()`** Hayvanları ve kayıtları yazar; ikisinden biri başarısızsa "tarayıcı hafızası dolu" bildirimi gösterir ve `false` döner. Çağıran kod bu durumda yaptığı değişikliği geri alır (ör. `kayitlar.pop()`), böylece ekran ile hafıza farklılaşmaz.
- **`seciliHayvan()`** Seçili hayvan nesnesini `find` ile bulur. **`hayvaninKayitlari(hayvanId)`** o hayvanın kayıtlarını `filter` ile verir.
- **`yenidenEskiye(a, b)`** Sıralama karşılaştırıcısı: `b.tarih.localeCompare(a.tarih)`. Tarihler "YYYY-AA-GG" olduğu için metin karşılaştırması tarih karşılaştırmasıyla aynıdır.
- **`sonKilo(hayvanId)`** En yeni tartım kaydının kilosunu döndürür; yoksa `null`.
- **`yasMetni(dogumTarihi)`** Doğum tarihinden ay farkını hesaplar (yıl farkı × 12 + ay farkı; bu ayın günü henüz gelmediyse 1 çıkarılır). 12 aydan küçükse "8 aylık", büyükse "3 yaş" döner.
- **`kiloMetni(kg)`** Sayıyı Türkçe biçimde yazar: 9.8 → "9,8 kg".
- **`bosDurumOlustur(baslik, aciklama, dugmeMetni, dugmeSekmesi)`** Boş liste kutusu oluşturur. İsteğe bağlı düğmeye `data-sekmeye-git` niteliği verir; tıklama sekme bölümündeki ortak dinleyici tarafından yakalanır.

#### Ekranı çizme

- **`ekraniGuncelle()`** Panelin ana çizim fonksiyonu; veri her değiştiğinde çağrılır. Hayvan yoksa karşılama bölümünü gösterir ve sayfa başlığını "Karnem" yapar, varsa paneli gösterir. Örnek veri varsa "Örnek verileri kaldır" düğmesini gösterir. `klinigimiCiz` hayvan yokken de çağrılır (davetle yeni gelen kullanıcı klinik rozetini görsün). Seçili hayvan silinmişse ilk hayvanı seçer. Başka hayvana geçilince eski paylaşım sonucu gizlenir. Sonra sırasıyla `hayvanCipleriniCiz`, `hayvanKartiniCiz`, `yaklasanlariCiz`, `kayipFormunuHazirla`, `bakiciFormunuHazirla`, `yuruyusKartiniCiz`, `mamaDurumunuCiz`, `kiloGrafiginiCiz`, `karneyiCiz` çağrılır. Görünürlük `hidden` özelliğiyle değiştirilir; CSS'teki `[hidden] { display: none !important; }` kuralı bunun her zaman çalışmasını garanti eder.
- **`hayvanCipleriniCiz()`** Her hayvan için bir çip düğmesi üretir; kimliği `data-hayvan-id` ile düğmeye iliştirir.
- **`YUZ_SEKILLERI`** Fotoğrafı olmayan hayvan için önceden çizilmiş kedi ve köpek yüzleri (kulaklar, baş, gözler, burun, bıyık/ağız çizgileri). `ortak.js`'teki ikonlarla aynı biçimde `[etiket, nitelikler]` listesi olarak yazılmıştır, 64×64'lük ızgaradadır.
- **`iyelikli(ad)`** Türkçe ünlü uyumuyla iyelik eki ekler: "Maya" → "Maya'nın", "Pamuk" → "Pamuk'un", "Bilge" → "Bilge'nin", "Gümüş" → "Gümüş'ün". Adın son ünlüsünü bulur (`match(/[aeıioöuü]/g)`), ona göre "ın/in/un/ün" ekini seçer; ad ünlüyle bitiyorsa araya "n" koyar.
- **`hayvanKartiniCiz()`** Sol taraftaki hayvan kartı. Önce sayfanın `<h1>` başlığını `iyelikli(hayvan.ad) + " karnesi"` yapar ("Maya'nın karnesi"). Fotoğraf varsa `<img>` (alt metni "Maya adlı köpeğin fotoğrafı"), yoksa türüne göre çizilmiş yüzü gösterir: `svgOgesi` ile bir `<svg>` oluşturulur ve `sekilleriEkle(yuz, YUZ_SEKILLERI[hayvan.tur])` ile doldurulur. Yüz süs olduğu için `aria-hidden="true"` verilir (ad zaten başlıkta yazıyor). Özet satırında tür (`TUR_ADLARI`), ırk ve yaş yazar; bilgi listesinde (son kilo, doğum tarihi, cinsiyet, mikroçip, alerji) yalnızca dolu alanlar gösterilir.
- **`yaklasanKayitlar(hayvanId)`** `kopru.js`'deki `yaklasanKayitlariBul`'u seçili hayvanın kayıtlarıyla çağırır.
- **`yaklasanOgesiOlustur(hayvan, kayit)`** Yaklaşan bir tarih için kart üretir: `tarihBloguOlustur` ile takvim yaprağı görünümlü tarih bloğu, başlık, tür, tarih ve `sonrakiDurumu` ile durum rozeti. Tarih geçmediyse tek bir **"Takvime ekle"** açılır kutusu ekler: bu bir `<details class="takvim-secici">`'dir; `<summary>` "Takvime ekle" yazar, açılınca iki seçenek çıkar: "Google Takvim" bağlantısı (`googleTakvimLinki`, `target="_blank"`, `rel="noopener"` ve "yeni sekmede açılır" diyen `aria-label`) ve "iPhone / Outlook (.ics)" düğmesi (`icsMetni` + `dosyaIndir`). Bir seçeneğe tıklanınca kutu kapanır (`eylemler.open = false`). Tarih geçtiyse kutu yerine "Tarih geçti; veterinerinizle görüşün." uyarısı ekler.
- Açık bir "Takvime ekle" kutusu, sayfada **dışarıya** tıklanınca da kapanır: `document`'e eklenen tek `click` dinleyicisi açık bütün `.takvim-secici[open]` kutularına bakar ve tıklanan yer kutunun içinde değilse (`!kutu.contains(olay.target)`) kapatır.
- **`yaklasanlariCiz()`** Yaklaşan liste boşsa açıklayıcı boş durum kutusu, değilse kartları çizer.
- **`kayitEslesiyorMu(kayit)`** Karne filtresi: tür ve başlık, not ve tür adı içinde arama.
- **`kayitOgesiOlustur(kayit)`** Karne listesindeki tek kayıt. Klinikten gelen kayıtlara "Klinikten (klinik adı) · doğrulanmadı" rozeti ekler. "Sil" düğmesine dinleyici eklenmez; yalnızca `data-kayit-id` verilir.
- **`karneyiCiz()`** Hiç kayıt yoksa "Henüz kayıt yok", filtreye uyan yoksa "Eşleşen kayıt yok", varsa yeniden eskiye sıralı liste ve sonuç sayısı.

#### Sekmeler

- **`sekmeyiAc(sekmeAdi)`** Sekme düğmelerine `secili` class'ı ve `aria-pressed` verir; sekme panellerinden yalnızca `id`'si `sekme-<ad>` olanı görünür bırakır. Açılan sekme "ozet" ise kilo grafiğini yeniden çizer: gizli bir sekmedeki kutunun genişliği 0 olduğu için grafik orada çizilemez.
- `dolu-panel` kapsayıcısındaki tek `click` dinleyicisi hem sekme düğmelerini (`[data-sekme]`) hem de "Kayıt ekle" gibi kısayol düğmelerini (`[data-sekmeye-git]`) yakalar. Kısayol "ekle" sekmesine gidiyorsa odak kayıt türü alanına taşınır. Boş durum kutularındaki dinamik düğmeler de bu sayede ek kod olmadan çalışır.
- **`sekmeyiAdrestenAc()`** Ana sayfadaki karolar `sahip.html#karne`, `sahip.html#ozet`, `sahip.html#paylas`, `sahip.html#araclar` gibi bağlantılar verir. Fonksiyon adresin `#` kısmını okur. O adla bir sekme paneli (`sekme-<ad>`) varsa onu açar. Yoksa adres bir araç kartının id'si olabilir (ör. `sahip.html#kayip-karti`): o id'de bir `<details>` varsa, içinde bulunduğu sekmeyi açar, kartı açık getirir (`kart.open = true`) ve ona kaydırır (`scrollIntoView`). Sayfa açılırken bir kez ve `hashchange` olayında çağrılır (sayfa zaten açıkken yalnızca `#` kısmı değişirse sayfa yenilenmez, bu olay yakalanır).
- `hashchange` dinleyicisi önce adresin `#klinik=` ile başlayıp başlamadığına bakar: sayfa açıkken bir klinik davet bağlantısına dokunulursa `klinikDavetiniIsle()` ve `ekraniGuncelle()` çalışır; değilse `sekmeyiAdrestenAc()` çağrılır.
- **Araçlar sekmesi.** Yürüyüş havası, mama takibi, bakıcı notu, kayıp ilanı ve yedek/veriler beş `<details class="arac">` kartında durur (id'leri `yuruyus-karti`, `mama-karti`, `bakici-karti`, `kayip-karti`, `veri-karti`). Hepsinde aynı `name="sahip-araclari"` niteliği vardır: tarayıcı aynı adı taşıyan `<details>`'lerden yalnızca birini açık tutar (JavaScript gerekmez). Kapalı kartta yalnızca hareketli ikon, başlık ve tek satır açıklama görünür (`<summary>` içinde ikon, `<h3>` ve açıklama yan yana; CSS Grid ile ikon solda, başlık ve açıklama alt alta); böylece ekran kalabalıklaşmaz. Kartların içindeki formlar ve fonksiyonlar değişmedi.

#### Kayıt ekleme formu

- **`tipeGoreFormuAyarla()`** Kayıt türü değişince çalışır (`change`). Tartımsa "Kilo" alanını gösterir ve "Sonraki tarih" alanını gizler; değilse tersini yapar. `<datalist>` önerilerini türe göre `createElement("option")` ile yeniden üretir. Tartım seçilince başlık boşsa "Tartım" yazar.
- **`kayitFormunuHazirla()`** Tarih alanının en büyük değerini bugün yapar (`tarihAlani.max = bugunMetni()`, gelecekte uygulama tarihi girilemesin) ve varsayılan değeri bugün yapar.
- **`sonrakiTarihHatasiGoster(mesaj)`** HTML nitelikleriyle ifade edilemeyen özel kural için hata gösterir: sonraki tarih uygulama tarihinden sonra olmalı.
- **`kayitFormunuGonder(olay)`** `preventDefault`; `formuDogrula`; özel tarih kuralı; hata varsa ilk hatalı alana odak ve hata bildirimi. Geçerliyse yeni kayıt `kayitTemizle` ile oluşturulur, listeye eklenir, kaydedilir (başarısızsa geri alınır), form sıfırlanır, ekran güncellenir, "Kayıtlar" sekmesine (`sekmeyiAc("karne")`) geçilir, "... kaydı eklendi." başarı bildirimi gösterilir ve `kutla()` ile ekranın ortasından pati, kalp ve kemik saçılır.

Ek dinleyiciler: formun `reset` olayı ("Temizle" düğmesi). Burada `setTimeout(..., 0)` kullanılır, çünkü `reset` olayı tarayıcı alanları temizlemeden **önce** çalışır; varsayılan değerleri (bugünün tarihi) tarayıcı temizledikten sonra geri koymak gerekir. "+1 ay / +3 ay / +1 yıl" düğmeleri `.hizli-sureler` kapsayıcısındaki tek dinleyiciyle `ayEkle` kullanarak sonraki tarihi doldurur. Karne arama kutusuna `input`, filtre çiplerine `click`. Kayıt silme `kayit-listesi` kapsayıcısında olay temsilciliğiyle yapılır: `closest(".kayit__sil")` ile düğme bulunur, `window.confirm` ile onay alınır, kayıt listeden `filter` ile çıkarılır.

#### Hayvan ekleme ve düzenleme penceresi

- **`fotoOnizlemesiniGuncelle()`** Seçilen fotoğrafın önizlemesini ya da "Fotoğraf yok" yazısını gösterir; "Fotoğrafı kaldır" düğmesini gerekirse gösterir.
- **`hayvanPenceresiniAc(hayvan)`** Formu sıfırlar, hataları temizler, doğum tarihi için en büyük değeri bugün yapar. Hayvan verilmişse düzenleme kipindedir ve alanları doldurur (`alanlar.tur.value = ...` radyo grubunda doğru seçeneği işaretler); `null` verilmişse "Yeni hayvan" kipindedir. Sonra `showModal()` ve odak ad alanına.
- **`fotografiKucult(dosya)`** async. Telefon fotoğrafları birkaç MB olduğu için küçültmeden saklamak localStorage'ı (genellikle yaklaşık 5 MB) hemen doldururdu. `createImageBitmap` ile görüntüyü açar, en uzun kenarı 480 piksel olacak oranı hesaplar (`Math.min(1, ...)` sayesinde küçük fotoğraf büyütülmez), bir `<canvas>` üzerine çizer ve `toDataURL("image/jpeg", 0.8)` ile metin olarak saklanabilen JPEG veri adresine çevirir.
- Fotoğraf girdisinin `change` dinleyicisi dosyanın görsel olduğunu ve 20 MB'tan küçük olduğunu kontrol eder, küçültür, önizler. Sonda `fotoGirdisi.value = ""` yapılır ki aynı dosya tekrar seçilebilsin (değer değişmezse `change` olayı yeniden tetiklenmez).
- Hayvan formunun `submit` dinleyicisi: doğrular, `hayvanTemizle` ile nesneyi kurar. Düzenlemede formda olmayan mama ve demo bilgisi eski hayvandan korunur. Kaydetme başarısız olursa önceki listeye geri döner (`oncekiListe = hayvanlar.slice()` kopya alınmıştır). Başarılıysa pencereyi kapatır, ekranı günceller, bildirim gösterir; yeni bir hayvan eklendiyse (düzenleme değilse) `kutla()` çağrılır.
- Pencerenin kapatılması (arka plana ya da `data-pencere-kapat` niteliği olan "×" ve "Vazgeç" düğmelerine tıklama) `ortak.js` → `pencereleriKur` ile yapılır. `data-hayvan-ekle` düğmeleri yeni hayvan penceresini açar. "Bilgileri düzenle", "Sil" (onaylı; hayvanla birlikte kayıtlarını da siler) ve hayvan çipleri (olay temsilciliği) için dinleyiciler vardır.
- **`irkOnerileriniYukle()`** async. Irk alanının önerilerini `data/irklar.json`'dan `fetch` ile alır, "Melez" ekler ve `<datalist>`'e `<option>` olarak koyar. Hata olursa kullanıcıya bir şey gösterilmez, çünkü öneriler yalnızca kolaylıktır; alan önerisiz de çalışır.

#### Mama takibi

- **`mamaHesapla(mama)`** Paket gramı = kg × 1000. Geçen gün = `Math.max(0, -gunFarki(baslangic))` (başlangıç geçmişte olduğu için `gunFarki` eksi döner, eksi ile çarpılıp pozitif yapılır). Kalan gram ve `Math.floor` ile kalan gün hesaplanır, bitiş tarihi bugün + kalan gündür.
- **`mamaDugmesi(metin, sinif, eylem)`** Eylemi `data-mama-eylem` niteliğinde taşıyan düğme üretir.
- **`mamaDurumunuCiz()`** Mama bilgisi yoksa açıklama ve "Mama bilgisi ekle" düğmesi gösterir. Varsa büyük "kalan gün" sayısını, tahmini bitiş tarihini ve bir `<progress>` çubuğunu gösterir (`<progress>` yerleşik bir elemandır, ekran okuyucu da değerini okur). 5 gün veya daha az kaldıysa çubuk turuncuya döner (`mama-cubugu--az`). Kalan gün 3'ten fazlaysa "Bitmeden 3 gün önce hatırlat" Google Takvim bağlantısı ekler.
- **`mamaBilgisiniKaydet(yeniMama)`** Seçili hayvanın mama bilgisini değiştirip kaydeder; başarısızsa eski değeri geri koyar.
- **`mamaFormunuAc()`** Mama formunu doldurup gösterir.
- `mama-durumu` kapsayıcısındaki tek dinleyici "ekle", "duzenle", "yeni" (yeni paket bugünden başlar; `Object.assign` ile eski bilgi kopyalanıp yalnızca başlangıç değiştirilir) ve "kaldir" eylemlerini ayırt eder.

#### Kilo grafiği

Grafik hiçbir kütüphane kullanmadan SVG ile çizilir.

- SVG elemanları `ortak.js`'teki **`svgOgesi(etiketAdi, nitelikler)`** ile üretilir (`createElementNS` + `setAttribute`).
- **`kiloGrafiginiCiz()`** Seçili hayvanın tartım kayıtlarını eskiden yeniye sıralar. İkiden azsa açıklama yazar. Sonra:
  - Kutu gizli bir sekmedeyse genişliği 0'dır; o zaman hiçbir şey çizmez (sekme açılınca `sekmeyiAc` grafiği çizer). Çizim alanının genişliğini kutunun gerçek genişliğinden alır (`alan.clientWidth`, en az 280), yüksekliği dar ekranda 190, geniş ekranda 220 yapar ve `viewBox`'u bu ölçülerde kurar. Böylece SVG ölçeklenmez ve etiketler telefonda küçülüp okunmaz hâle gelmez. Son çizilen genişlik `sonGrafikGenisligi`'nde saklanır.
  - Kilo ekseni **yuvarlak adımlarla** kurulur (ör. 9 · 9,5 · 10 · 10,5): `[0.1, 0.2, 0.5, 1, 2, 5, 10, 20]` listesinden, en az ve en çok kilo arasını en fazla 3 adıma bölen en küçük adım `find` ile seçilir (hiçbiri yetmezse 50). Alt ve üst sınır, noktalar kenara yapışmasın diye en uçtaki kiloların bir adım dışına konur (`Math.ceil`, `Math.floor` ile); alt sınır sıfırın altına inmez.
  - İçteki **`xKonumu(tarih)`** tarihi yatay konuma çevirir: ilk ve son tarih arasındaki oran × çizim genişliği. Tüm tartımlar aynı günse ortaya koyar. **`yKonumu(kg)`** kiloyu dikey konuma çevirir: `(enCok - kg)` kullanılır, çünkü SVG'de y ekseni aşağı doğru büyür; büyük kilo yukarıda görünsün diye ters çevrilir. **`kisaTarih(tarih)`** eksen etiketi için "12 Kas" gibi kısa tarih üretir.
  - Her adım için bir yatay kılavuz çizgisi (`line`) ve kilo etiketi (`text`), çizginin altındaki dolgu (`polygon`), çizginin kendisi (`polyline`), her tartım için bir nokta (`circle`) çizer. Her noktanın içine `<title>` konur; fare üzerine gelince tarih ve kilo görünür. Altta tarih etiketleri vardır: ilk ve son her zaman; aradakiler yalnızca komşularından en az 60 piksel uzaktaysa (yazılar üst üste binmesin diye).
  - Erişilebilirlik için SVG'ye `role="img"` ve grafiğin özetini söyleyen bir `aria-label` verilir. Grafiğin üstüne ayrıca son kiloyu ve farkı yazan düz metin özet eklenir.
  - Renkler SVG niteliği olarak değil CSS class'ı olarak verilir (`kilo-grafigi__cizgi` vb.); böylece grafik koyu temaya kendiliğinden uyar.
- **Yeniden çizme (`resize`).** Pencere boyutu değişince grafik yeniden çizilir, ama iki koşulla: (1) sürükleyerek boyutlandırırken her ara adımda değil, durduktan 200 ms sonra (`clearTimeout` + `setTimeout`, `grafikZamanlayici` değişkeni); (2) yalnızca kutunun genişliği gerçekten değiştiyse (`genislik !== sonGrafikGenisligi`). Telefonda kaydırırken adres çubuğu gizlenip açılınca da `resize` gelir; genişlik aynı kaldığı için grafik boşuna yeniden çizilmez.

#### Yürüyüş havası

Yalnızca köpekler için görünür.

- **`havaKoduMetni(kod)`** Open-Meteo'nun sayısal hava kodlarını ("WMO kodları") Türkçe metne çevirir: 0 açık, 61–67 yağmurlu, 95 ve üstü fırtına gibi.
- **`basikBurunluMu(irk)`** Irk adında pug, bulldog, shih tzu gibi basık burunlu ırklardan biri geçiyor mu bakar; bu ırklar sıcağa daha hassastır.
- **`yuruyusOnerisi(hava, irk)`** Hissedilen sıcaklık, yağış, hava kodu, rüzgâr ve UV'ye göre bir seviye (uygun / dikkat / riskli), başlık ve öneri maddeleri üretir. İçteki **`yukselt(yeniSeviye, yeniBaslik)`** yalnızca daha ciddi bir durum bulunursa seviyeyi yükseltir; böylece başlık en ciddi riski söyler, maddeler ise bütün uyarıları toplar.
- **`havaVerisiniGetir(konum)`** async. `https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..&current=...` adresinden anlık hava verisini alır. Aynı konum için 15 dakika içinde tekrar istek atmaz (`sonHavaVerisi` önbelleği). Yanıtın beklenen biçimde olup olmadığını kontrol eder.
- **`yuruyusKartiniCiz()`** async. Hayvan köpek değilse kartı gizler. Kayıtlı konum yoksa şehir formunu gösterir. Varsa iskelet gösterir, veriyi bekler ve derece, hava durumu, öneri kutusu ve "Konumu değiştir" düğmesini çizer. Hata olursa hata kutusu ve "Tekrar dene". `havaIstegiNo` sayacı, kullanıcı yanıt gelmeden başka hayvana geçerse eski yanıtın yenisinin üstüne yazılmasını önler (rehberdeki `irkIstegiNo` ile aynı fikir).
- **`konumuKaydet(ad, enlem, boylam)`** Koordinatları iki ondalığa (yaklaşık 1 km) yuvarlayarak saklar; gizlilik için tam konum saklanmaz.
- Şehir formunun `submit` dinleyicisi `https://geocoding-api.open-meteo.com/v1/search?count=1&language=tr&countryCode=TR&name=...` adresinden şehrin koordinatını alır. Sonuç yoksa alanın altına "Bu adla bir yer bulunamadı" yazar.
- "Konumumu kullan" düğmesi `navigator.geolocation.getCurrentPosition` ile tarayıcıdan konum ister. Kullanıcı izin vermezse bildirim gösterilir.

#### Veterinerle paylaşma

- **`paylasFormunuHazirla()`** Daha önce yazılmış sahip adını ve telefonunu forma geri koyar.
- Paylaşım formunun `submit` dinleyicisi: doğrular, adı ve telefonu saklar, seçili hayvanın kayıtlarını alır ("Yalnızca son 12 ay" işaretliyse bir yıldan eskileri atar), `karneYukuOlustur` ve `paylasimLinkiOlustur` ile bağlantıyı üretir. Ardından sade bir sonuç kutusu (`paylas-sonuc`) gösterir:
  - Başlıkta "Bağlantı hazır" yazar; odak bu başlığa (`paylas-hazir`, `tabindex="-1"`) taşınır, böylece ekran okuyucu sonucu hemen duyurur.
  - Karakter sayısı yerine kullanıcının anlayacağı bir bilgi yazar: "Maya için 12 kayıt bağlantıya eklendi." Bağlantı `BAGLANTI_SINIRI`'nı aşıyorsa sonuna "Bağlantı uzun; bazı uygulamalar kesebilir…" uyarısı eklenir.
  - Birincil düğme WhatsApp'tır. Sahip bir kliniğe bağlıysa ve kliniğin numarası varsa düğme "<Klinik adı> WhatsApp hattına gönder" olur ve doğrudan o numarayla açılır; değilse "WhatsApp ile gönder" yazar ve WhatsApp kişi seçtirir.
  - Ham bağlantı ekranı kalabalıklaştırmasın diye `<details id="paylas-ayrinti">` içinde, "Bağlantıyı göster" başlığının altında saklanır.
- "Paylaş veya kopyala" düğmesi `paylasVeyaKopyala` kullanır; kopyalama başarısızsa "Bağlantıyı göster" kutusunu açar (`open = true`), bağlantı alanına odaklanır ve kullanıcıya bağlantıyı elle seçip kopyalamasını söyler. Bağlantı kutusuna `focus` olunca tamamı seçilir.
- Bakıcı notu formunun sonucu da aynı düzendedir: odak "Bakıcı bağlantısı hazır" başlığına (`bakici-hazir`) gider, bağlantı `<details id="bakici-ayrinti">` içinde durur, kopyalama başarısızsa bu kutu açılır.

#### Örnek veriler, yedekleme ve silme

- **`ornekVerileriYukle()`** "Maya" (köpek) ve "Pamuk" (kedi) adlı iki örnek hayvanı ve kayıtlarını, tarihleri bugüne göre hesaplayarak oluşturur. İçteki **`ornekKayit(...)`** "kaç gün önce yapıldı" ve "bugünden kaç gün sonra tekrar" bilgisinden kayıt üretir. Bütün örnekler `demo: true` ile işaretlenir. Sahibin kayıtlı bir kliniği yoksa "Kliniğim" kartı görünsün diye bir "Örnek Veteriner Kliniği" de (`demo: true`) eklenir.
- **`ornekVerileriKaldir()`** `demo` işaretli hayvanları ve kayıtları siler; örnek klinik eklendiyse onu da kaldırır.
- **`yedegiIndir()`** Bütün veriyi `uygulama: "patikarne"` etiketiyle JSON'a çevirip (`JSON.stringify(yedek, null, 2)` okunur girintiyle yazar) `dosyaIndir` ile indirir.
- **`yedektenYukle(dosyaGirdisi)`** async. 10 MB'tan büyük dosyayı reddeder, `dosya.text()` ile okur, `JSON.parse` ve `yedekVerisiniTemizle` ile temizler. Geçersizse hata bildirimi. Cihazda veri varsa onay ister, sonra verinin yerine koyar; kaydedilemezse geri alır.
- **`tumVerileriSil()`** Onay alıp `ortak.js` → `depoyuTemizle()` ile Patikarne'nin bu cihazda tuttuğu her şeyi siler (hayvanlar, kayıtlar, ad ve telefon, klinik bağlantısı, bakıcı ve kayıp ilanı notları, klinik paneli verileri); yalnızca tema tercihi kalır. Sonra rolü yeniden "sahip" yazar, klinik rengini kaldırır ve Özet sekmesine döner.

Dosyanın sonunda: rol hiç seçilmemişse "sahip" olarak kaydedilir; yedi form (kayıt, hayvan, paylaş, mama, şehir, kayıp, bakıcı) için `canliDogrulamayiKur`, ardından `klinikDavetiniIsle`, `kurulumKartiniCiz`, `paylasFormunuHazirla`, `kayitFormunuHazirla`, `irkOnerileriniYukle`, `ekraniGuncelle` ve `sekmeyiAdrestenAc` çağrılır.

### 4.8 `js/veteriner.js`

**Amacı.** Klinik panelini (`veteriner.html`) çalıştırmak: örnek hastaları yüklemek, hatırlatma listesi, hasta listesi ve randevular, sahibe kayıt gönderme, klinik ayarları ve paylaşılan karneyi bağlantıdan açma.

Değişkenler: `ornekHastalar`, `ornekRandevular`, `ornekVerilerYuklendi`, `hastaFiltresi`, `islemYapilanHastaId`.

#### Veriler

- **`klinikBilgisi()`** Kayıtlı klinik ayarını (ad, telefon, renk) okur. **`klinikAdi()`** ad yoksa "Kliniğimiz" döner.
- **`ornekHastayiDonustur(ham)`** `demo-hastalar.json`'daki kayıtlarda tarih yoktur; "kaç gün önce" (`gunOnce`) ve "kaç gün sonra" (`sonrakiGun`) vardır. Bu fonksiyon onları bugüne göre gerçek tarihe çevirir. Böylece demo, hangi gün açılırsa açılsın "bu hafta aşısı gelen" hastalar gösterir. Yaş da `yasAy`'dan doğum tarihine çevrilir.
- **`paylasilanHastalar()`** Sahiplerden gelip "Hasta listeme ekle" ile kaydedilmiş hastaları (`hastalar` anahtarı) okur ve temizler.
- **`klinikEkKayitlari()`** Klinikte oluşturulup sahibe gönderilen kayıtları okur.
- **`tumHastalar()`** Ekranda gösterilecek bütün hastaları birleştirir: örnekler (gizlenmediyse) + paylaşılanlar; her hastaya klinikte eklenen kendi kayıtlarını `concat` ile ekler. `Object.assign({}, hasta, ...)` yeni bir nesne üretir, orijinal nesneyi değiştirmez.
- **`ornekHastalariYukle()`** async. İki listeye iskelet koyar, `fetch("data/demo-hastalar.json", zamanAsimi())` ile örnekleri alır, dönüştürür ve paneli çizer. Hata olursa yine paneli çizer (paylaşılan hastalar örnekler olmadan da gösterilebilir) ve hatırlatma listesine, kendisini yeniden çağıran "Tekrar dene"li hata kutusu koyar.

#### Hatırlatma listesi

- **`hatirlatmaMesaji(hasta, kayit)`** Kişiselleştirilmiş WhatsApp mesajı üretir: sahibin ilk adı, klinik adı, hayvanın adı, uygulama ve tarih. Klinik kendi şablonunu yazmışsa o, yazmamışsa `VARSAYILAN_MESAJ` kullanılır. Tarih geçtiyse tarihin sonuna "(tarih geçti)" eklenir. (Şablonun nasıl doldurulduğu 4.13'te anlatılıyor.)
- **`hatirlatmaOgesiOlustur(oge)`** Hatırlatma kartı: `tarihBloguOlustur` ile tarih bloğu, başlık, sahip ve tür (`TUR_ADLARI`), `sonrakiDurumu` ile durum rozeti ve "WhatsApp hatırlatması" bağlantısı (`whatsappLinki`). Bağlantıya tıklanınca `hatirlatmaKaydet` çalışır ve düğme "Hatırlatıldı · tekrar gönder" olur; daha önce hatırlatıldıysa "Hatırlatıldı: <tarih>" rozeti de eklenir.
- **`hatirlatmalariCiz(hastalar)`** Listeyi `hatirlatmaOgeleriniBul` ile alır (30 güne kadar gecikmiş ve 7 gün içinde gelenler, tarih sırasıyla). "Sırayla gönder (5)" düğmesinin sayısını günceller, gönderilecek yoksa düğmeyi gizler. Telefonu olmayan hasta varsa en üste açıklama ekler (`unshift`).

#### Hasta listesi ve randevular

- **`hastaEslesiyorMu(hasta)`** Tür filtresi ve hasta adı, sahip adı, ırk üzerinde arama.
- **`hastaKartiOlustur(hasta)`** Hasta kartı: tür, ad, ırk ve sahip, varsa alerji uyarısı, son işlem ve "Sahibine kayıt gönder" düğmesi (`data-hasta-id` ile; `aria-label` "Pamuk için sahibine kayıt gönder" gibi). Kaynak rozeti yalnızca gerçek kaynaklar için konur: "Paylaşılan karne" ya da "Aktarıldı" (CSV'den). Örnek hastaların kartında rozet yoktur; onların örnek olduğu sayfanın üstündeki tek şeritte (`demo-seridi`) belirtilir, böylece her kartta aynı rozet tekrarlanmaz.
- **`hastalariCiz(hastalar)`** Boş durum, eşleşme yok ya da Türkçe alfabeye göre sıralı liste (`localeCompare(b.ad, "tr")`).
- **`randevulariCiz(hastalar)`** Örnek randevuları saate göre sıralar ve hasta adıyla listeler.
- **`paneliCiz()`** Demo şeritlerinin görünürlüğünü ayarlar, `istatistikleriCiz` ile aylık özeti çizer ve üç liste çizim fonksiyonunu (`hatirlatmalariCiz`, `hastalariCiz`, `randevulariCiz`) çağırır.

Dinleyiciler: hasta arama kutusuna `input`, tür çiplerine `click` (olay temsilciliği), "Örnek hastaları gizle" ve "Yeniden göster" düğmeleri (`ornekHastalarGizli` anahtarı).

#### Kayıt gönderme

- **`islemFormunuTipeGoreAyarla()`** Sahip panelindeki `tipeGoreFormuAyarla`'nın klinik karşılığı: tartımda kilo alanını gösterir, sonraki tarihi gizler.
- **`islemPenceresiniAc(hasta)`** Hangi hasta için açıldığını hatırlar, formu sıfırlar, başlığı ("Pamuk · sahibine kayıt gönder") ve açıklamayı yazar, tarihi bugün yapar ve pencereyi açar.
- İşlem formunun `submit` dinleyicisi (async): doğrular ve "sonraki tarih uygulamadan sonra olmalı" kuralını uygular. Kaydı `kayitTemizle` ile kurar (kaynak "klinik"), klinikte de saklar (`klinikKayitlari`; böylece hatırlatma listesi yeni tarihi görür), `geriDonusuIsaretle` ile aylık özeti günceller. Bağlantı hazırlanırken kaydet düğmesi kilitlenir (`disabled = true`); çift tıklama aynı kaydı iki kez eklemesin diye. `islemYukuOlustur` ve `paylasimLinkiOlustur` ile bağlantı üretir, sahibe gidecek mesajı hazırlar, WhatsApp bağlantısını ayarlar, formu gizleyip sonuç kutusunu gösterir.
- "Kopyala" düğmesi `panoyaKopyala` kullanır; başarısızsa bağlantıyı seçip kullanıcıdan elle kopyalamasını ister.
- `hasta-listesi` kapsayıcısındaki tek dinleyici "Sahibine kayıt gönder" düğmelerini yakalar (liste dinamik olduğu için olay temsilciliği). Pencerelerin kapatılması `ortak.js` → `pencereleriKur` ile yapılır.

#### Klinik ayarları

`ACIK_ZEMIN = "#fff6e9"` (açık temanın zemin rengi) ve `VARSAYILAN_RENK = "#c4302a"` (Patikarne koyu mercanı).

- **`renkBilgisiniGuncelle()`** Seçilen rengin açık zeminle kontrastını `kontrastOrani` ile hesaplar. Oran 4,5:1 veya üstüyse "Okunaklı ✓ Bu renk yazılarda rahat okunur.", değilse "Bu renk açık zeminde zor okunur; daha koyu bir ton seçin." yazar. Kullanıcıya sayı (oran) gösterilmez, yalnızca sonuç söylenir. Yeterliyse `true` döner.
- **`klinikFormunuDoldur()`** Kayıtlı ayarları (ad, telefon, mesaj şablonu, renk) forma yazar; klinik adı yoksa uyarı kutusunu gösterir ve "Klinik ayarları" kartını açık getirir. Sonda `renkBilgisiniGuncelle`, `basligiGuncelle` ve `davetBolumunuCiz` çağrılır.
- **`basligiGuncelle()`** Üst bantta küçük başlığı (`klinik-ust-baslik`) klinik adıyla değiştirir; ad yoksa "Klinik paneli" yazar.
- Renk girdisine `input` dinleyicisi: renk seçerken anlık önizleme yapılır, ama yalnızca renk okunaklıysa. Okunaksız renk önizlemede bile uygulanmaz.
- Klinik formunun `submit` dinleyicisi: doğrular; renk yetersizse alanın altına "Bu renk açık zeminde yeterince okunmuyor. Daha koyu bir ton seçin." yazar ve kaydetmez. Geçerliyse kaydeder, rolü "veteriner" yazar (`panelBaglantisiniAyarla` ile menüdeki bağlantı "Klinik paneli" olur), rengi uygular, davet bölümünü, başlığı ve paneli günceller.
- "Varsayılan renk" düğmesi rengi sıfırlar.

#### Paylaşılan karneyi bağlantıdan açma

Karne açma formunun `submit` dinleyicisi bağlantıyı doğrular. HTML'deki `pattern=".*#veri=[A-Za-z0-9_\-.]+\s*"` niteliği bağlantıda `#veri=` bulunmasını şart koşar. Geçerliyse bağlantının yalnızca `#veri=` kısmını alır ve **bu sitedeki** `karne.html`'e ekleyerek oraya gider. Yapıştırılan bağlantının alan adı hiç kullanılmaz; başka bir siteye yönlendirme yapılamaz.

Dosyanın sonunda: rol seçilmemişse "veteriner" kaydedilir, üstteki tarih Türkçe uzun biçimde yazılır ("Cuma, 27 Kasım 2026" gibi), üç forma canlı doğrulama kurulur, klinik formu doldurulur (`klinikFormunuDoldur`) ve örnekler yüklenir (`ornekHastalariYukle`).

### 4.9 `js/karne.js`

**Amacı.** Paylaşım bağlantısıyla açılan `karne.html#veri=...` sayfasını çalıştırmak: bağlantıdaki veriyi `kopru.js` ile çözüp temizlemek, karneyi salt okunur ve yazdırılabilir olarak göstermek, verinin türüne göre doğru eylemi sunmak. Hangi düğmenin görüneceğine kayıtlı rol değil **bağlantının türü** karar verir; böylece iki rol aynı tarayıcıda denenebilir.

- **`karneBilgileriniCiz(yuk)`** Hayvanın adını, türünü ve ırkını, damgadaki tarihi ve bilgi listesini (doğum tarihi, cinsiyet, mikroçip, alerji, sahip, klinik; yalnızca dolu olanlar) yazar.
- **`hucreOlustur(etiket, metin)`** Tablo hücresi (`<td>`) üretir ve sütun adını `data-etiket` niteliğine koyar. Telefonda CSS tabloyu kartlara dönüştürür ve `td::before { content: attr(data-etiket); }` kuralıyla her hücrenin önüne sütun adını yazar. Tablette tablo gerçek tabloya döner.
- **`karneSatirlariniCiz(kayitlar)`** Kayıtları yeniden eskiye sıralayıp tablo satırlarına çevirir. Kayıt yoksa tabloyu gizleyip "Bu karnede henüz kayıt yok" yazar.
- **`eylemDugmesi(metin, sinif, tiklaninca)`** Dinleyicisi hazır bir düğme üretir. **`yazdirDugmesi()`** `window.print()` çağıran "Yazdır veya PDF kaydet" düğmesi üretir. CSS'teki `@media print` kuralları yazdırırken menüleri ve düğmeleri gizler, renkleri açık yapar ve A4 sayfa boyutu ayarlar.
- **`hastaListesineEkle(yuk)`** Sahipten gelen karneyi kliniğin hasta listesine ekler. Aynı kimlikli hasta varsa bilgilerini günceller ve yalnızca daha önce eklenmemiş kayıtları ekler (kimliğe göre); böylece aynı bağlantı iki kez açılsa da kayıtlar çiftlenmez.
- **`karnemeEkle(yuk, hedefHayvanId)`** Klinikten gelen işlemi sahibin seçtiği hayvanın karnesine ekler. "yeni" seçildiyse yeni hayvan oluşturur; aynı kimlikte bir hayvan varsa çakışmasın diye yeni kimlik verir. Yine kimliğe göre tekrar eklemeyi önler. Başarılıysa eklenen hayvanı seçili yapar.
- **`sonucMesajiGoster(mesaj, linkMetni, linkAdresi)`** Eylem alanını başarı paneliyle değiştirir, odağı panele taşır ve bildirim gösterir.
- **`karneEylemleriniCiz(yuk)`** Sahipten gelen karne için "Hasta listeme ekle" ve yazdır düğmeleri. Kayıtlı rol veteriner değilse "Klinik değilseniz karneyi görüntüleyip yazdırabilirsiniz" notu ve rol değiştirme bağlantısı ekler.
- **`islemEylemleriniCiz(yuk)`** Klinikten gelen işlem için. Bu tarayıcıda hiç hayvan yoksa, bağlantı büyük olasılıkla başka bir tarayıcıda (ör. Instagram'ın uygulama içi tarayıcısında) açılmıştır; kullanıcıya bunu açıklar ve "Bağlantıyı kopyala" ile "Yeni karne oluştur" seçeneklerini sunar. Hayvan varsa bir açılır liste oluşturur: önce aynı kimlikli, yoksa aynı adlı hayvanı önerir, yoksa "Yeni karne oluştur" seçili gelir. Açılır listeye `<label>` ile `htmlFor` bağlanır (erişilebilirlik).
- **`karneSayfasiniHazirla()`** async. Sayfanın ana fonksiyonu. Adreste hash var mı bakar, varsa `paylasimYukunuCoz` ile çözer. Hash yoksa "Görüntülenecek karne yok" kutusu kalır. Hash var ama çözülemiyorsa "Bu bağlantı açılamadı" hata kutusu gösterir. Çözüldüyse türe göre sayfa başlığını, açıklamayı ve sekme başlığını (`document.title`) değiştirir, bilgileri ve tabloyu çizer, uygun eylem kutusunu gösterir.

`window.addEventListener("hashchange", karneSayfasiniHazirla)` sayesinde aynı sekmede başka bir karne bağlantısı açılırsa sayfa yenilenmeden güncellenir.

### 4.10 `css/style.css`

**Amacı.** Projenin tek stil dosyası. Bütün sayfalar `<link rel="stylesheet" href="css/style.css">` ile bu dosyayı kullanır. Dosyanın başında 14 bölümlük bir içindekiler var. Tasarım "mobil öncelikli"dir: temel kurallar telefon içindir, medya sorguları daha geniş ekranlar için ekleme yapar.

**1. Yazı tipleri.** `@font-face` ile Nunito (başlıklar) ve Onest (metin) `fonts/` klasöründen yüklenir; Google sunucusuna bağlanılmaz. `unicode-range` sayesinde tarayıcı Türkçe harfleri (ğ, ş, İ) içeren "latin-ext" dosyasını yalnızca gerektiğinde indirir. `font-display: swap` yazı tipi yüklenene kadar sistem yazı tipinin gösterilmesini sağlar.

**2. Değişkenler ve koyu tema.** `:root` içinde bütün renkler (`--renk-zemin`, `--renk-vurgu` ...), yazı boyutları (`--boyut-h1: clamp(...)`; `clamp` en küçük, tercih edilen ve en büyük değeri vererek ekranla birlikte büyüyen başlık yapar), boşluklar (`--bosluk-1` ... `--bosluk-8`), köşe yarıçapları, gölge ve geçiş süresi (`--gecis: 180ms ease-out`) tanımlıdır. `:root.tema-koyu` yalnızca renk değişkenlerini yeniden tanımlar; sayfadaki hiçbir kural koyu tema için ayrıca yazılmaz. `color-scheme: dark` tarayıcının kendi form denetimlerini ve kaydırma çubuklarını da koyulaştırır. Renk değişkenlerinin yanındaki yorumlar kontrast oranlarını belirtir (ör. metin rengi zeminde yaklaşık 13:1). Palet "Çıkartma Albümü" adını taşır (krem zemin, mürekkep rengi yazı, mercan ana düğme, limon sarısı vurgu); paleti değiştirmek için yalnızca bu bölümdeki değerleri değiştirmek yeterlidir. `--sabit-...` ile başlayan değişkenler temaya göre değişmez; koyu sahne üstündeki yazılar ve yazdırılan afişler bunları kullanır. Başlıktaki vurgu kelimesi fosforlu kalemle çizilmiş gibi görünür: arka planındaki `linear-gradient`, satırın üst ve alt kısmını boş bırakıp ortasını limon sarısına boyar.

**3. Temel ayarlar.** `box-sizing: border-box` (genişliğe kenarlık ve iç boşluk dahil edilir, hesap kolaylaşır). `body` Flexbox sütunudur ve `main { flex: 1; }` ile alt bant kısa sayfalarda da en alta yaslanır. Bağlantılarda renk geçişi (`transition`) ve `:hover` vardır. `:focus-visible` klavyeyle gezinirken her zaman görünen bir odak halkası çizer; fareyle tıklayınca çıkmaz. `[hidden] { display: none !important; }` kuralı önemlidir: bir elemana CSS'te `display: flex` verilmişse tarayıcının `hidden` niteliği etkisiz kalırdı; bu kural `hidden`'ın her zaman çalışmasını garanti eder.

**4. Yardımcı sınıflar.** `.kapsayici` içeriği ortalar ve en fazla 74rem genişlik verir. `.gorsel-gizli` bir metni ekrandan gizler ama ekran okuyucunun okumasına izin verir (ör. menü düğmesindeki "Menüyü aç"). `.atla-linki` "İçeriğe geç" bağlantısıdır: ekranın dışında durur, klavyeyle odaklanınca (`:focus`) yukarıdan kayarak görünür.

**5. Üst bant ve menü.** `.ust-bant` `position: sticky` ile kaydırırken üstte kalır. `.ust-bant__ic` Flexbox ile logoyu ve menüyü iki uca yaslar. Telefonda `.ana-menu` mutlak konumlu bir paneldir ve başlangıçta `opacity: 0; visibility: hidden; transform: translateY(-8px)` ile gizlidir. `.ana-menu.acik` görünür yapar; geçişler opaklık ve kaydırmayı yumuşatır. `visibility` geçişinin kapanırken 180 ms gecikmeli olması, menünün kaybolma animasyonu bitmeden tıklanamaz hâle gelmemesi içindir. Menü düğmesinin ikonları `[aria-expanded="true"]` seçicisiyle değişir. Tema düğmesinde açık temada ay, koyu temada güneş ikonu gösterilir (`.tema-koyu .tema-dugmesi .ikon-gunes`).

**6. Düğmeler.** `.dugme` temel düğme; `--birincil`, `--ikincil`, `--sade` türleri vardır. `:hover` renk değiştirir, `:active` düğmeyi 1 piksel aşağı iter, düğmedeki ok ikonu `:hover`'da sağa kayar. Dokunmatik ekranlar için en az 48 piksel yükseklik verilir. `.dugme-grubu` Flexbox ve `flex-wrap: wrap` ile dar ekranda alt satıra geçer.

**7. Form alanları.** `.form`, `.alan` ve `.form-izgara` Grid kullanır. `.alan__girdi:focus` vurgu renginde kenarlık ve hafif bir dış halka verir. `.alan--hatali .alan__girdi` kırmızı kenarlık ve açık kırmızı zemin verir; bu class'ı JavaScript ekler. `.alan__hata:empty { display: none; }` boş hata paragrafının yer kaplamasını önler.

**8. Ortak bileşenler.** Rozetler (`.rozet--yuksek/orta/dusuk`), filtre çipleri (`.cip.secili`), not kutuları, bildirimler (`@keyframes bildirim-gir` ile aşağıdan kayarak gelir), yükleniyor iskeleti (`@keyframes iskelet-parilti`: arka plan gradyanı kayarak parlama efekti verir), hata kutusu ve boş durum.

**9. Karne motifi.** Türkiye'deki sarı aşı karnesinden esinlenen öğeler: `.asi-etiketi` (hafif eğik, barkodlu aşı şişesi etiketi; barkod `repeating-linear-gradient` ile çizilir), `.damga` (eğik kaşe), `.cetvel` (çizgili tablo).

**10. Sayfa bölümleri.** Her sayfanın bileşenleri. Bazı önemli noktalar:
- `.panel-icerik { min-width: 0; }`, `.vet-izgara__ana, .vet-izgara__yan { min-width: 0; }`, `.secim-grubu { min-width: 0; }` ve `.satir-form .alan__girdi { min-width: 0; }`. **Neden `min-width: 0`?** Grid ve Flexbox öğelerinin varsayılan en küçük genişliği `auto`'dur, yani içeriklerinin genişliğidir. Sekme çubuğu gibi yatay kaydırılması gereken uzun bir içerik, öğeyi ve dolayısıyla bütün ızgarayı ekrandan geniş hâle getirir ve sayfa yana taşar. `min-width: 0` öğenin içeriğinden dar olabilmesine izin verir; böylece taşma öğenin kendi içinde `overflow-x: auto` ile kaydırılır. `<fieldset>` elemanının da tarayıcıda varsayılan bir en küçük genişliği vardır, `.secim-grubu`'ndaki kural onu da sıfırlar.
- `.secim:has(input:checked)` seçili radyo düğmesinin etiketini vurgular (`:has` "içinde şu olan" demektir).
- `.karne-tablosu` telefonda `display: block` ile karta dönüşür; tablette yeniden tabloya döner.
- `.pencere::backdrop` açık pencerenin arkasındaki karartmadır; `.pencere[open]` açılırken `pencere-gir` animasyonu oynar.
- `.kilo-grafigi__*` sınıfları SVG'nin çizgi, dolgu ve nokta renklerini CSS değişkenlerinden alır; nokta `:hover`'da büyür.
- `.mama-cubugu` `<progress>` elemanını tarayıcıya özel sözde elemanlarla (`::-webkit-progress-value`, `::-moz-progress-bar`) biçimlendirir.

**11. Alt bant.** Her iki temada da koyu. Dört sütundur: Patikarne ve uyarı metni, "Sayfalar", "Ayarlar ve yasal" (rolü değiştir, gizlilik, kullanım koşulları) ve "Kaynaklar".

**12. Süsler ve hareketler.** Çıkartmalar, ana sayfa hareketleri, gezen kedi ve köpek, uçan martı, kutlama yağmuru ve hareketli ikonlar bu bölümde toplanır. Süsler ekran okuyucudan gizlenir (`aria-hidden`); hareketlerin hepsi "hareketi azalt" açıksa durur.

**Çıkartma görünümü.** `--cerceve` (2px mürekkep kenar) ve `--golge` (`4px 4px 0`, bulanıklığı olmayan, kaymış gölge) kartları bir albüme yapıştırılmış çıkartma gibi gösterir. Bu görünüm bilerek öne çıkan öğelerde kullanılır: birincil düğme, rol kartları, sahip panelindeki hayvan kartı, açık araç kartı, açılır pencereler ve kayıp ilanı. Liste satırları ve diğer kutular ince kenarlı ve gölgesiz kalır; böylece her ekranda tek bir şey öne çıkar. Birincil düğmeye basınca `transform: translate(3px, 3px)` ile gölgesinin üstüne "çöker". Koyu temada siyah kenar zeminde kaybolacağı için `--renk-cerceve` sıcak bir kum rengine (`#8a7660`) döner. (`--cerceve` ve `--golge` değişkenleri bölüm 2'de tanımlıdır; kartlara uygulandıkları kurallar her bileşenin kendi bölümündedir.)

**Pati süsleri ve imleç.** Pati çizimi `--sekil-pati` değişkeninde bir SVG olarak durur. Süslerde `mask` ile kullanılır: maske şeklin dışını gizler, rengi `background-color`'dan gelir; böylece aynı çizim temaya göre renk değiştirir. Ana sayfadaki adımlar arasındaki "patika", sağa bakan tek bir patinin (`--sekil-pati-izi`) `repeat-x` ile yan yana tekrarlanmasıdır ve yalnızca masaüstünde görünür. Fare imleci `@media (hover: hover) and (pointer: fine)` sorgusunun içinde pati olur, yani yalnızca fareyle kullanılan cihazlarda; yazı alanlarında `cursor: text` ile normal yazı imleci korunur.

**Çıkartmalar.** Ana sayfadaki kemik, yıldız ve kalp, satır içi SVG'dir; dolgu rengi değişkenden, kenarı `stroke` ile mürekkep rengindedir. `cikartma-sallan` animasyonu her birini kendi açısı (`--aci`) etrafında hafifçe sallar; `animation-delay` farklı olduğu için hepsi aynı anda sallanmaz.

**Ana sayfa hareketleri.** Hepsi CSS `@keyframes` ile yapılır, JS gerekmez:
- *Kedi:* Örnek karnenin üst kenarından bakan kedi, satır içi bir SVG'dir (`aria-hidden`, yani ekran okuyucu atlar). `kedi-belir` aşağıdan yukarı yaylanarak çıkarır, `goz-kirp` gözleri birkaç saniyede bir `scaleY` ile kısar, karnenin üzerine gelince `kulak-oynat` kulakları oynatır.
- *Damga:* "Takvime eklendi" damgası `damga-bas` ile büyük ve eğik başlayıp kâğıda basılmış gibi yerine oturur.
- *Pati izleri:* `.pati-yolu` içindeki altı pati sırayla belirip söner (`animation-delay` her birinde biraz daha büyük); yalnızca masaüstünde görünür.
- *Patika:* Adımlar arasındaki pati şeridi `mask-position` değerini kaydırarak yürüyormuş gibi görünür (`patika-yuru`).

**Küçük etkileşimler.** `--yay` değişkeni, hedefini biraz geçip geri dönen bir zamanlama eğrisidir (`cubic-bezier`). Düğmeler üzerine gelince bununla 2px yükselir, rol kartları çıkartma gibi hafifçe eğilir, logodaki pati sallanır, adım numaraları zıplar.

**Ekrana girerken belirme (`ortak.js` → `belirmeAnimasyonunuKur`).** `IntersectionObserver`, bir öğenin ekrana girdiğini haber veren tarayıcı aracıdır. Öğe ekrana girince `gorundu` sınıfı eklenir ve CSS `transition` onu hafif eğik hâlden düz hâle getirir. Aynı kaptaki kardeşlere `--gecikme` değişkeniyle sırayla gecikme verilir. Belirme bitince `transitionend` dinleyicisi `beliren` ve `gorundu` sınıflarını kaldırır; böylece kartın kendi üzerine gelme hareketi gecikmesiz çalışır. JS çalışmazsa sınıf hiç eklenmediği için içerik normal görünür.

**Panel hareketleri.** Kilo grafiğinin çizgisine `pathLength="1"` verilir; böylece çizginin uzunluğu her zaman 1 sayılır ve `stroke-dashoffset` 1'den 0'a inerken çizgi soldan sağa kendini çizer. Klinik istatistikleri `sayarakGoster()` ile `requestAnimationFrame` kullanılarak 0'dan gerçek değere sayılır. Başarı bildirimlerinin başına kalp şeklinde (`--sekil-kalp`) küçük, zıplayan bir süs eklenir.

**Gezen kedi ve köpek (`ortak.js` → `gezenHayvanlariEkle`, `hayvanCiz`).** Her sayfanın alt bandının üst kenarında bir köpek soldan sağa, bir kedi sağdan sola yürür. Çizimler `HAYVAN_SEKILLERI` listesinden `svgOgesi` ve `sekilleriEkle` ile (yani `createElementNS` ile) üretilir (gövde, bacaklar, kuyruk, kulak). `.bacak` sınıflı parçalar `@keyframes adim-at` ile ileri geri döner; `transform-box: fill-box` dönme noktasını bacağın kendi üst ucuna koyar. Hayvana tıklanınca `sevildi` sınıfı eklenir ve başının üstünde bir kalp uçar. Sınıf önce kaldırılıp `offsetWidth` okunur: tarayıcı sınıfın kalktığını fark eder, ikinci tıklamada animasyon baştan başlar. Koyu temada (gece) hayvanlar yürümez: `.tema-koyu .gezen` kuralları yürüme animasyonunu kapatır, hayvanlar yerlerinde uzanıp gözlerini kapatır ve başlarının üstünden `::before` ile yazılan "z z" harfleri süzülür (`zzz` animasyonu). Bunun için JS gerekmez; yalnızca `tema-koyu` class'ına bakan CSS kurallarıdır. Hareketi azalt açıksa (`hareketAzMi`) hayvanlar hiç eklenmez.

**Uçan martı (`ortak.js` → `martiyiEkle`).** `.gokyuzu` şeridi sayfanın üst kısmında durur ve tıklamaları engellemez (`pointer-events: none`); yalnızca martının kendisi tıklanabilir. `marti-uc` animasyonu martıyı 40 saniyede bir soldan sağa geçirir, `kanat-cirp` kanatları çırpar. Martıya tıklanınca eklenen `otuyor` sınıfı `.marti::after { content: "Ak ak!"; }` baloncuğunu `ak-ak` animasyonuyla gösterir.

**Kutlama yağmuru (`ortak.js` → `kutla`).** `.kutlama` ekranın ortasına sabitlenir (`position: fixed`). Her `.kutlama__parca` bir maskeyle (`--sekil-pati`, `--sekil-kalp`, `--sekil-kemik`) pati, kalp ya da kemik şeklini alır. `sacil` animasyonu parçayı JS'in yazdığı `--x`, `--y` ve `--don` değerlerine doğru uçurur, biraz aşağı düşürür ve soldurur.

**Hareketli ikonlar (`ortak.js` → `ikonlariCiz`, CSS "Hareketli ikonlar").** HTML'de yalnızca `<span class="hikon" data-ikon="siringa"></span>` yazılır; çizim `IKON_SEKILLERI` listesinden üretilir. Böylece aynı ikon ana sayfa karolarında, sahip panelinin Araçlar sekmesinde ve klinik araçlarında tek yerden kullanılır. Her ikonun bir parçası `hareket` sınıfı taşır: şırıngada piston iner, takvimde yaprak çevrilir, kâğıt uçak süzülür, kalp atar, pati sallanır, güneşin ışınları döner, mama taneleri kaba düşer. CSS'te bu parçaların animasyonu vardır ama `animation-iteration-count: 0`'dır, yani durur. İkon ekrana ilk girdiğinde `IntersectionObserver` ona `oynat` sınıfını verir ve hareket iki kez oynar. Kartın üzerine gelinince (`.hikon-tetik:hover`) ya da kart açıkken (`[open]`) tekrar sayısı `infinite` olur. Her animasyon ikonun duran hâliyle başlayıp bittiği için hareket azaltılınca ikon düzgün görünür.

**Hareketi azalt.** Kullanıcı işletim sisteminde "hareketi azalt" seçeneğini açtıysa `@media (prefers-reduced-motion: reduce)` (bölüm 14) bütün animasyonları kapatır; JS tarafında da belirme, sayma, gezen hayvanlar, martı ve kutlama hiç başlatılmaz.

**13. Medya sorguları.** Önce fare imleci sorgusu (`hover: hover` ve `pointer: fine`) gelir, sonra iki kırılma noktası, en sonda da yalnızca telefona özel küçük düzeltmeler için `@media (max-width: 39.99em)`:
- `@media (min-width: 40em)` (640 piksel, tablet): menü düğmesi gizlenir, menü yatay olur; rol kartları, form alanları ve ana sayfadaki özellik karoları iki sütuna geçer; besin satırları (`.besin-grubu__liste`) ve ırk listesi iki sütun olur; klinikteki aylık özet dört kutuyu yan yana gösterir; kayıtlar tablo satırı gibi dört sütunlu ızgaraya geçer; karne tablosu gerçek tabloya döner.
- `@media (min-width: 64em)` (1024 piksel, masaüstü): ana sayfanın kahraman alanı asimetrik iki sütun olur; adımlar ve özellik karoları üç sütun; besin satırları üç, ırklar dört sütun; sahip panelinde hayvan kartı solda `position: sticky` ile sabit, içerik sağda; klinik panelinde `minmax(0, 2fr) minmax(0, 1fr)` ile listeler solda, ayarlar sağda. (`minmax(0, ...)` da `min-width: 0` ile aynı amaca hizmet eder.)

`em` biriminin tercih edilmesi, kullanıcı tarayıcıda yazı boyutunu büyütürse düzenin de buna uyum sağlaması içindir.

**14. Hareket azaltma ve yazdırma.** `@media (prefers-reduced-motion: reduce)` işletim sisteminde "hareketi azalt" açık olan kullanıcılar için bütün animasyon ve geçişleri neredeyse sıfıra indirir. `@media print` yazdırırken renkleri açık yapar, üst bandı, alt bandı, düğmeleri ve `.yazdirmada-gizle` öğelerini gizler, `@page { size: A4; }` ile sayfa boyutunu ayarlar.

### 4.11 HTML sayfaları

Altı sayfanın hepsi aynı iskelete sahiptir. Bu ortak yapı, sitenin tutarlı görünmesini ve ödevin "ortak menü" şartını sağlar.

**`<head>` içinde:**
- `<html lang="tr">`: sayfanın dili Türkçe (ekran okuyucu doğru telaffuz eder, `toLocaleLowerCase` gibi işlemler için de anlamlıdır).
- `<meta charset="UTF-8">`: Türkçe karakterlerin doğru görünmesi.
- `<meta name="viewport" content="width=device-width, initial-scale=1">`: telefonun sayfayı masaüstü genişliğinde küçültüp göstermemesi, gerçek ekran genişliğini kullanması. Bu olmadan medya sorguları telefonda çalışmazdı.
- `<title>` ve `<meta name="description">`: sekme başlığı ve arama motoru açıklaması.
- `<meta name="theme-color">`: telefonda tarayıcı çubuğunun rengi.
- Logo `img/logo.svg` sekme simgesi (favicon) olarak.
- Tek stil dosyası ve betikler (`tema.js` defer'sız, diğerleri defer'lı).

**`<body>` içinde:**
- `<a class="atla-linki" href="#icerik">İçeriğe geç</a>`: klavye kullanıcısının menüyü atlayıp doğrudan içeriğe geçmesi.
- `<header class="ust-bant">`: logo (satır içi SVG, `aria-hidden="true"` çünkü yanında "Patikarne" yazısı var), menü düğmesi ve `<nav id="ana-menu" aria-label="Ana menü">`. Menü düğmesinde `aria-expanded="false"` ve `aria-controls="ana-menu"` vardır; ekran okuyucu düğmenin neyi açtığını ve açık olup olmadığını söyler. Menüde dört bağlantı vardır: Ana sayfa, Karnem, Rehber, İletişim. "Karnem" bağlantısı `data-panel-linki` taşır; rol "veteriner" ise `panelBaglantisiniAyarla` onun adını "Klinik paneli" yapar (klinik panelinin kendi HTML'inde zaten "Klinik paneli" yazar). Bulunulan sayfanın bağlantısında `aria-current="page"` vardır; CSS bunu vurgular. Menüde ayrıca tema düğmesi (`aria-pressed`) bulunur.
- `<main id="icerik">`: sayfanın ana içeriği. İçinde `<section aria-labelledby="...">` bölümleri; her bölüm başlığının id'sine bağlıdır, böylece ekran okuyucu bölümü adıyla tanıtır.
- `<footer class="alt-bant">`: uyarı metni, "Sayfalar" alt menüsü (`<nav aria-label="Alt menü">`), "Ayarlar ve yasal" (Rolü değiştir, Gizlilik ve aydınlatma, Kullanım koşulları) ve "Kaynaklar" (Vikipedi, Lucide ikonları).
- HTML'de hiçbir yerde `onclick` gibi satır içi olay yoktur; bütün olaylar JavaScript dosyalarında `addEventListener` ile eklenir.

**Sayfalara özel noktalar:**
- **`index.html`**: kahraman bölümü, örnek karne kartı (`<article>` ve `<table>` ile, `<th scope="col">` başlıklarıyla), "Patikarne'de neler var?" bölümünde altı özellik karosu (her biri hareketli ikonlu, hafif eğik bir çıkartma kartı biçiminde bağlantıdır ve `sahip.html#karne`, `sahip.html#paylas` gibi doğrudan ilgili sekmeye gider), `<ol>` ile numaralı "Nasıl çalışır" adımları, rol kartları (`data-rol-sec` düğmeleri), gizlilik. Kahraman fotoğrafında `srcset` ve `sizes` vardır: telefon 800 piksellik küçük dosyayı, büyük ekran 1600 piksellik dosyayı indirir. Bütün `<img>`'lerde `width` ve `height` yazılıdır; tarayıcı fotoğraf yüklenmeden yerini ayırır ve sayfa zıplamaz. Ekranın altındaki fotoğraflarda `loading="lazy"` vardır. Bütün `alt` metinleri fotoğrafı gerçekten anlatır ("Muayene masasında bekleyen tekel köpeği; arkada stetoskoplu veteriner hekim").
- **`iletisim.html`**: kısa giriş, "Ne için yazabilirsiniz?" listesi ve `iletisim-formu`. Form `novalidate` niteliğine sahiptir. Alanlarda `required`, `minlength="3"` / `minlength="20"`, `maxlength`, `type="email"`, `type="tel"`, zorunlu `<select>` (konu), `autocomplete`, `inputmode` vardır. Her alanın altında `aria-live="polite"` hata paragrafı vardır ve alan `aria-describedby` ile ona bağlıdır; ekran okuyucu hata mesajını okur. Aydınlatma metni için `<details>`/`<summary>` (tıklayınca açılan metin) vardır. Başarı paneli `hidden` ve `tabindex="-1"` ile başlar.
- **`rehber.html`**: sayfa içi menü (`<nav aria-label="Bu sayfada">`), besin ve ırk arama kutuları (`type="search"`), filtre çip grupları (`data-filtre`, `role="group"`), sonuç sayısı paragrafları (`aria-live="polite"`), başlangıçta `aria-busy="true"` olan liste kapsayıcıları ve `<dialog id="irk-penceresi">`.
- **`sahip.html`**: hayvan seçici, boş karşılama (`hidden`), dolu panel: solda `<aside class="hayvan-paneli">` (içinde fotoğraf ya da çizilmiş yüz için `hayvan-gorseli` kutusu), sağda sekme düğmeleri (Özet · Kayıtlar · Ekle · Paylaş · Araçlar) ve beş sekme paneli (`sekme-ozet`, `sekme-karne`, `sekme-ekle`, `sekme-paylas`, `sekme-araclar`). Paylaş sekmesindeki sonuç kutusunda ham bağlantı `<details>` içinde, "Bağlantıyı göster" başlığının altındadır. Kayıt formunda `<select>`, `<datalist>`, `type="date"`, `type="number"` (`min`, `max`, `step`), `data-max-mesaji` gibi özel mesajlar vardır. Hayvan penceresi bir `<dialog>` içinde `<form>`'dur; tür seçimi `<fieldset>`/`<legend>` içinde radyo düğmeleridir, mikroçip alanında `pattern="\d{15}"` vardır. Dosya seçiciler `.gorsel-gizli` ile gizlenmiş, onları açan `<label for="...">` düğme gibi görünür.
- **`veteriner.html`**: üst bantta "Klinik paneli" başlığı (`klinik-ust-baslik`), örnek hastalar için tek demo şeridi, aylık özet, hatırlatma listesi, hasta listesi (arama ve tür filtresi), `<ol>` randevu listesi, karne açma formu (`pattern` ile `#veri=` kontrolü), "Klinik araçları" başlığı altında üç `<details class="arac" name="klinik-araclari">` kartı (müşteri daveti, CSV aktarımı, `type="color"` renk seçicili klinik ayarları) ve `<dialog id="islem-penceresi">`. Klinik adı kayıtlı değilse `klinikFormunuDoldur` ayarlar kartını açık getirir.
- **`karne.html`**: durum kutusu (`aria-live`), `<article id="karne-icerik">` (başlık, tanım listesi, tablo, `<footer>`), eylem alanı (`yazdirmada-gizle`), boş durum ve gizlilik notu (`<aside>`).
- **`404.html`**: yanlış adreste görünen sayfa; sokak direğine asılmış bir **kayıp ilanı** gibi tasarlanmıştır (`<article class="kayip-ilani">`): "Kayıp ilanı · Hata 404" üst yazısı, fotoğraf (`kayip-404.webp`, anlamlı `alt` metniyle), "Bu sayfa kayboldu" başlığı ve koparılabilir şeritler gibi görünen üç bağlantı (Ana sayfa, Karnem, Rehber). Sayfa yalnızca `tema.js` ve `ortak.js`'i yükler. `<base>` etiketi kullanmaz; bütün adresler göreli olduğu için sayfa proje zip'inden bilgisayarda açıldığında da çalışır.

### 4.12 `data/*.json` dosyaları

Bu dosyalar projenin kendi veri dosyalarıdır; `fetch` ile okunurlar.

- **`data/besinler.json`**: `guncelleme` (tarih), `uyari` (uyarı metni), `kaynaklar` (her biri `id`, `ad`, `url`; ASPCA, Pet Poison Helpline, AKC, MSD Veterinary Manual, VCA gibi) ve `besinler` dizisi. Her besinde `id`, `ad`, `esAnlamlilar` (arama için: "Alkol" için "bira", "şarap", "rakı"...), `turler` (kedi ve/veya köpek), `risk` (yuksek/orta/dusuk), `neden`, `belirtiler` ve `kaynak` (kaynaklardan birinin `id`'si) vardır. Dosyada 25 besin bulunuyor (12 yüksek, 7 orta, 6 düşük risk).
- **`data/irklar.json`**: `kaynak` notu ve `irklar` dizisi. Her ırkta `id`, `ad`, `tur`, `koken`, `boyut`, `tuy`, `wiki` (`dil` ve Vikipedi madde `baslik`'ı) ve kısa `not` vardır. 32 ırk bulunuyor; Türkçe maddesi olmayan iki ırk için `dil: "en"` kullanılmış. Sahip panelindeki ırk önerileri de bu dosyadan gelir.
- **`data/demo-hastalar.json`**: `aciklama`, `hastalar` ve `randevular`. Hastalarda `id`, `ad`, `tur`, `irk`, `cinsiyet`, `yasAy`, `kg`, `sahipAd`, `alerjiler` ve `kayitlar` vardır. Kayıtlarda tarih yerine `gunOnce` ve `sonrakiGun` vardır; `ornekHastayiDonustur` bunları bugüne göre tarihe çevirir. 12 hasta ve 4 randevu (`hastaId`, `saat`, `neden`) bulunuyor. Not: hasta seviyesindeki `kg` alanı kodda kullanılmıyor; kilo bilgisi tartım kayıtlarından okunuyor.

Bütün dosyalarda, ekrana çıkan metinler JavaScript'te `textContent` ile yazılır ve adresler `guvenliAdresMi` kontrolünden geçer. Bu yüzden JSON dosyası değiştirilse bile sayfaya kod sokulamaz.

---

### 4.13 Ders gereksinimlerinin üstüne eklenenler

Ders gereksinimlerinin üstüne, Patikarne'yi gerçek bir hayvan sahibinin ve kliniğin günlük kullanabileceği hâle getirmek için şu parçalar eklendi. Hepsi yine saf HTML, CSS ve JavaScript'tir.

#### Uygulama olarak kurulum (PWA): `manifest.webmanifest`, `sw.js`, `img/ikonlar/`

- **`manifest.webmanifest`** bir JSON dosyasıdır. Telefona "bu site bir uygulama gibi kurulabilir" der: adı (`short_name`), simgeleri, açılış adresi (`start_url`), tam ekran açılması (`display: standalone`) ve ana ekrandaki kısayolları ("Sağlık karnem", "Klinik paneli") burada tanımlıdır. Her sayfanın `<head>` kısmında `<link rel="manifest">` ile bağlanır.
- **`sw.js` (service worker / hizmet çalışanı)** sayfadan ayrı, arka planda çalışan küçük bir betiktir. DOM'a erişemez; yalnızca sitenin yaptığı istekleri görür.
  - `install` olayında sitenin dosyalarını önbelleğe (`caches`) kaydeder.
  - `activate` olayında eski sürümün önbelleğini siler (`ONBELLEK_ADI` değişince).
  - `fetch` olayında "önce ağ" stratejisi uygular: İnternet varsa dosyayı sunucudan alır ve önbelleği tazeler; yoksa önbellekteki kopyayı verir. Böylece site internetsiz açılır ama güncellemeler de gecikmez. Vikipedi, Open-Meteo gibi dış adreslere dokunmaz (`origin` kontrolü).
- **`ortak.js` → `servisCalisaniniKaydet`** service worker'ı yalnızca `https` veya `localhost` adresinde kaydeder (tarayıcılar başka durumda izin vermez).
- **`ortak.js` → `beforeinstallprompt` dinleyicisi** Chrome/Android'in "yüklenebilir" bildirimini yakalar ve `kurulumIstegi` değişkeninde saklar; `sahip.js` → `kurulumKartiniCiz` "Uygulamayı yükle" düğmesini gösterir. iPhone'da bu olay olmadığı için `iPhoneMu` ile "Paylaş → Ana Ekrana Ekle" yönergesi gösterilir. `uygulamaOlarakAcikMi` sitenin ana ekrandan açılıp açılmadığını `display-mode: standalone` medya sorgusuyla anlar.
- **Neden önemli?** Safari, 7 gün ziyaret edilmeyen sitelerin `localStorage` verisini silebilir; ana ekrana eklenen uygulamalar bu kuraldan muaftır. Yani PWA, verilerin kaybolmasına karşı da bir önlemdir.

#### Klinik davet bağlantısı (kliniğe özel görünüm)

- **`kopru.js` → `klinikDavetLinki(klinik)`** kliniğin herkese açık bilgilerini (ad, WhatsApp numarası, kurumsal renk) JSON'a çevirip `sahip.html#klinik=<kod>` bağlantısı üretir. Hasta bilgisi içermez.
- **`kopru.js` → `klinikDavetiniCoz(hash)`** bağlantıyı çözer; adı 2 karakterden kısaysa veya bozuksa `null` döner. Renk, açık zeminde 4,5:1 kontrastı sağlamıyorsa kabul edilmez.
- **`sahip.js` → `klinikDavetiniIsle`** sayfa açılışında adreste `#klinik=` varsa kliniği `benimKlinigim` anahtarıyla kaydeder, rolü "sahip" yapar, kliniğin rengini uygular ve `history.replaceState` ile adres çubuğundaki kodu temizler (sayfa yenilenince tekrar işlenmesin). Sahip paneli zaten açıkken davet bağlantısına dokunulursa `hashchange` dinleyicisi aynı fonksiyonu çağırır.
- **`sahip.js` → `klinigimiCiz`** "Kliniğim" kartını ve başlığın altındaki "… iş birliğiyle" rozetini çizer: WhatsApp'tan yazma, `tel:` bağlantısıyla arama ve "Karnemi kliniğe gönder" düğmeleri.
- **`ortak.js` → `kayitliKlinikRenginiUygula`** role bakar: klinik kendi rengini (`klinik`), sahip bağlı olduğu kliniğin rengini (`benimKlinigim`) görür.
- **`veteriner.js` → `davetBolumunuCiz`** klinik panelinde davet bağlantısını, "Kopyala", "WhatsApp'ta paylaş" ve "Tezgâh afişini yazdır" düğmelerini gösterir.

#### Yazdırılabilir afişler: `afis.html`, `js/afis.js`

- `afis.html#klinik` → **`klinikAfisiniCiz`**: kliniğin adı ve rengiyle A4 tezgâh afişi; QR kodu davet bağlantısını açar.
- `afis.html#kayip` → **`kayipIlaniniCiz`**: sahip panelindeki formdan (`kayipIlani` anahtarı) gelen bilgilerle fotoğraflı kayıp ilanı; QR kodu sahibine WhatsApp mesajı açar.
- **`qrOlustur(veri, aciklama)`** QR görselini `api.qrserver.com` (anahtarsız) ile oluşturur. QR'a yalnızca herkese açık bilgi girer (kliniğin davet bağlantısı veya ilanda zaten yazılı olan telefon). Görsel yüklenemezse `error` olayı bağlantıyı yazı olarak gösterir.
- **`telefonGoster`** "905321112233" biçimini "0532 111 22 33" olarak okunur hâle getirir.
- CSS'te `.afis` sınıfı ekranda A4 oranında bir kâğıt gibi görünür; `@media print` içinde tam sayfa olur, `print-color-adjust: exact` renklerin yazıcıda korunmasını sağlar.

#### Klinik paneli: aylık özet

- **`hatirlatmaKaydet`** WhatsApp hatırlatma düğmesine tıklanınca `hatirlatmaGecmisi` anahtarına kayıt ekler (en fazla son 500 kayıt tutulur).
- **`geriDonusuIsaretle`** klinik bir hastaya kayıt gönderdiğinde, o hasta son 45 günde hatırlatılmışsa "geri döndü" olarak işaretler.
- **`istatistikleriCiz`** dört kutu çizer (`istatistikKutusu` yardımcısıyla): bekleyen uygulama sayısı (7 gün içinde gelen veya geciken aşı, parazit ve ilaç; `hatirlatmaOgeleriniBul` listesinin uzunluğu), bu ay gönderilen hatırlatma, geri dönen hasta ve dönüş oranı. Kutulardaki sayılar `sayarakGoster` ile sıfırdan sayarak gelir. Hiç hatırlatma yokken ve örnek hastalar görünürken, kutuların nasıl görüneceği "Örnek rakamlar" notuyla gösterilir.

#### Takvim dosyası (.ics)

- **`kopru.js` → `icsMetni`** iPhone ve Outlook takvimlerinin okuduğu RFC 5545 standardında bir etkinlik metni üretir: tüm gün süren etkinlik (`DTSTART;VALUE=DATE`), bir gün önce 09:00'da çalan hatırlatma (`VALARM`, `TRIGGER:-PT15H`).
- **`icsKacis`** virgül, noktalı virgül ve ters eğik çizgiyi standarda göre kaçışlar.
- **`icsSatiriKatla`** 75 bayttan uzun satırları böler. Türkçe harfler UTF-8'de 2 bayt tuttuğu için sayım `TextEncoder` ile bayt üzerinden yapılır ve bir harf asla ortadan bölünmez.
- Dosya `dosyaIndir` ile `text/calendar` türünde indirilir. Sahip panelinde "iPhone / Outlook (.ics)" düğmesi ve Google Takvim bağlantısı aynı "Takvime ekle" açılır kutusunun içinde, iki seçenek olarak durur (bkz. 4.7 → `yaklasanOgesiOlustur`).

#### Bakıcı notu

- **`kopru.js` → `bakiciYukuOlustur`** paylaşım bağlantısına üçüncü tür ekler: `tip: "bakici"`. Taşınan bilgiler bakım tarihleri, beslenme, ilaçlar, alışkanlıklar, notlar, sahibin ve kliniğin telefonu; sağlık kayıtları taşınmaz.
- **`paylasimYukunuCoz`** bu türü de tanır ve metinleri 300 karakterle sınırlar.
- **`sahip.js` → `bakiciFormunuHazirla`** mama takibi varsa beslenme satırını otomatik doldurur; bitiş tarihinin başlangıçtan önce olmasını engeller.
- **`karne.js` → `bakimNotunuCiz`, `bakiciEylemleriniCiz`** bakıcıya talimatları ve "Kliniği ara", "Sahibini ara", "WhatsApp'tan yaz" düğmelerini gösterir.

#### Excel/CSV'den hasta aktarma: `kopru.js` bölüm 9, `veteriner.js` bölüm 5c

Klinik, kendi programından ya da Excel'den "CSV" olarak kaydettiği aşı listesini panele yükler; hastaları tek tek elle girmez. CSV, her satırın bir kayıt, hücrelerin ayırıcı bir işaretle (`;` veya `,`) ayrıldığı düz metin dosyasıdır.

İş iki dosyaya bölünmüştür: **okuma ve çevirme** `kopru.js`'te, **ekran** `veteriner.js`'te.

- **`csvMetniniCoz(baytlar)`** dosyanın baytlarını metne çevirir. Önce UTF-8 dener; `fatal: true` seçeneği sayesinde dosya UTF-8 değilse hata fırlatılır ve `catch` içinde Türkçe Windows kodlamasıyla (`windows-1254`) yeniden çözülür. Türkçe Excel CSV'yi çoğunlukla bu eski kodlamayla kaydettiği için, bu olmasa "Köpek" yerine "K�pek" görünürdü. Baştaki görünmez BOM işareti de silinir.
- **`csvAyristir(metin)`** metni satır ve hücre dizisine çevirir.
  - Önce ayırıcıyı bulur: ilk satırda `;`, sekme ve `,` işaretlerinden hangisi en çok geçiyorsa odur. Türkçe Excel `;` kullanır, çünkü Türkçede virgül ondalık ayırıcıdır.
  - Sonra metni karakter karakter dolaşır. `tirnakIcinde` değişkeni, tırnak içindeki `;` ve satır sonlarının hücreyi bölmemesini sağlar ("Kaya; Elif" tek hücre kalır). `""` yan yana gelirse tırnak işaretinin kendisi demektir.
  - Tamamen boş satırlar atlanır.
- **`csvSutunlariniBul(baslikSatiri)`** başlıkları tanır. `CSV_SUTUNLARI` nesnesinde her alan için kabul edilen başlıklar listelidir (ör. telefon için "telefon", "tel", "gsm", "cep"). Başlık `aramaMetni` ile sadeleştirildiği için "Hasta Adı", "HASTA ADI" ve "hasta adi" aynı sayılır. Sonuç, hangi alanın kaçıncı sütunda olduğunu söyleyen bir nesnedir: `{ ad: 0, tur: 1, ... }`.
- **`csvTarihi(metin)`** "05.12.2026", "5/12/2026" veya "2026-12-05" biçimlerini projenin "YYYY-AA-GG" biçimine çevirir; tanımazsa `null` döner.
- **`uygulamaTuru(ad)`** uygulama adından kayıt türünü tahmin eder: içinde "parazit" geçiyorsa parazit, "muayene" veya "kontrol" geçiyorsa ziyaret, diğerleri aşı.
- **`csvHastalariniOku(satirlar, sutunlar)`** satırları hastaya dönüştürür.
  - Hasta adı yoksa, tür kedi ya da köpek değilse veya sonraki tarih okunamıyorsa satır **atlanır** ve nedeni `atlananlar` dizisine yazılır ("7. satır: hasta adı yok"). Kontrol hasta oluşturulmadan önce yapılır, yani hatalı satır hiçbir iz bırakmaz.
  - Aynı ad ve telefon tek hasta sayılır; bir hastanın birden fazla aşısı ayrı satırlarda olabilir.
  - Kimlik (`id`) rastgele değil, satır içeriğinden üretilir (`akt-pamuk-905320000000`). Böylece klinik aynı listeyi gelecek ay tekrar yüklerse hastalar çoğalmaz.
  - En fazla 3000 satır okunur.
- **`csvSablonu()`** "Örnek şablonu indir" düğmesinin verdiği dosyayı üretir. Başına BOM eklenir; Excel bu işareti görünce dosyayı UTF-8 olarak açar ve Türkçe harfler bozulmaz.

Ekran tarafı (`veteriner.js`):

- Dosya seçilince `change` olayı **`aktarimDosyasiniOku`**'yu çağırır. Bu fonksiyon dosyayı `dosya.arrayBuffer()` ile okur (bu bir Promise olduğu için `await` kullanılır), yukarıdaki fonksiyonlardan geçirir ve bir sorun varsa `aktarimHatasiGoster` ile açıklamalı bir hata kutusu gösterir: dosya 5 MB'tan büyük, veri yok, "Hasta adı" ve "Tür" sütunları yok gibi.
- **`aktarimOnizlemesiniCiz`** hastaları hemen eklemez; önce "12 hasta, 18 uygulama okundu" özetini, atlanan satırları ve ilk 5 hastayı gösterir. Klinik "Ekle" demeden hiçbir şey kaydedilmez. Okunan sonuç bu arada `bekleyenAktarim` değişkeninde bekler.
- **`aktarimiTamamla`** hastaları `hastalar` anahtarına ekler. Aynı kimlikli hasta zaten varsa yeni hasta açılmaz; yalnızca yeni uygulamaları eklenir, ırk ve sahip adı güncellenir. Sonunda "5 yeni hasta eklendi, 2 hasta güncellendi" mesajı çıkar.
- Seçimden sonra `olay.target.value = ""` yapılır; yoksa aynı dosya ikinci kez seçildiğinde `change` olayı çalışmazdı.

#### Hatırlatma mesaj şablonu ve sırayla gönderme: `veteriner.js` bölüm 2 ve 2c

- **Mesaj şablonu.** Klinik ayarlarındaki "Hatırlatma mesajı" alanına klinik kendi metnini yazabilir. Metinde `{sahip}`, `{hayvan}`, `{uygulama}`, `{tarih}`, `{klinik}` alanları kullanılabilir. Boş bırakılırsa `VARSAYILAN_MESAJ` kullanılır.
- **`hatirlatmaMesaji(hasta, kayit)`** şablondaki her alanı gerçek değerle değiştirir. Bunun için `metin.split("{hayvan}").join("Pamuk")` kalıbı kullanılır: metin alan adından bölünür ve parçalar değerle yeniden birleştirilir, böylece alan kaç kez geçerse geçsin hepsi değişir.
  - Sahip için yalnızca ilk ad kullanılır ("Merhaba Elif").
  - Uygulama adının yalnızca ilk harfi küçültülür; "DHPPi" gibi kısaltmalar bozulmaz.
  - Tarih geçtiyse sonuna "(tarih geçti)" eklenir.
  - Sahip adı yoksa "Merhaba ," gibi kalıntılar düzenli ifadeyle temizlenir.
- **`hatirlatmaOgeleriniBul(hastalar)`** her hastanın yaklaşan uygulamalarından 30 güne kadar gecikmiş ve 7 gün içinde gelecek olanları tarih sırasıyla verir.
- **`gonderilecekHatirlatmalar`** bunlardan son 7 günde zaten hatırlatılmış olanları çıkarır. "Sırayla gönder (5)" düğmesindeki sayı buradan gelir; gönderilecek yoksa düğme gizlenir.
- **Sırayla gönderme penceresi.** Hekim her hasta için listede ayrı ayrı düğmeye basmak yerine bir `<dialog>` penceresinde sırayla ilerler.
  - `siraDurumu` nesnesi listeyi, sıradaki hastanın numarasını, gönderilen ve atlanan sayısını tutar.
  - **`sirayiBaslat`** listeyi hazırlar ve pencereyi `showModal()` ile açar.
  - **`siradakiniGoster`** "3 / 5" ilerlemesini, `<progress>` çubuğunu, hastanın bilgisini ve hazır mesajı gösterir. Mesaj bir `<textarea>`'dadır, hekim isterse düzenleyebilir. `input` olayı her değişiklikte **`siraBaglantisiniGuncelle`** ile WhatsApp bağlantısını yeniler.
  - "WhatsApp'ta aç" bağlantısına tıklanınca hatırlatma kaydedilir (`hatirlatmaKaydet`) ve sıra ilerler. `setTimeout(siradakiniGoster, 0)` kullanılır: tarayıcı önce tıklanan bağlantıyı açar, içerik ondan sonra sıradaki hastaya geçer. Doğrudan çağrılsaydı bağlantının adresi açılmadan değişebilirdi.
  - "Atla" sıradakine geçer, hatırlatma kaydetmez.
  - Liste bitince "4 hatırlatma gönderildi, 1 atlandı" özeti çıkar. Pencere hangi yolla kapanırsa kapansın (Escape dahil) `close` olayı paneli yeniden çizer.
- **Neden otomatik göndermiyor?** Saf HTML/JS ile WhatsApp'a kendiliğinden mesaj göndermek mümkün değil; bunun için WhatsApp Business API ve bir sunucu gerekir. `wa.me` bağlantısı yalnızca mesajı hazır doldurulmuş olarak açar, "Gönder"e hekim basar. Bu yöntem aynı zamanda mesajları kliniğin kendi numarasından ve kendi kontrolünde tutar.

#### Diğer sayfalar

- **`gizlilik.html`** aydınlatma metni, dış hizmetler tablosu (hangi hizmete ne zaman ne gider), KVKK haklarının uygulamada nasıl kullanılacağı ve kullanım koşulları.
- **`404.html`** GitHub Pages'in yanlış adreslerde gösterdiği sayfadır; kayıp ilanı afişi gibi tasarlanmıştır (bkz. 4.11). `<base>` etiketi kullanmaz, bağlantıları göreli adreslerdir; bu yüzden proje zip'ten çıkarılıp bilgisayarda açıldığında da çalışır.
- Bütün sayfalara **Open Graph** etiketleri (`og:title`, `og:image` vb.) eklendi; bağlantı WhatsApp veya sosyal medyada paylaşılınca `img/paylasim.jpg` kartı görünür.

#### Ek "Hoca sorarsa" cevapları

**Service worker nedir, sitende ne işe yarıyor?**
Tarayıcının sayfadan ayrı çalıştırdığı bir betik. Sitemin isteklerini yakalıyor: İnternet varken dosyayı sunucudan alıp önbelleğe yazıyor, internet yokken önbellekteki kopyayı veriyor. Bu sayede site ana ekrana eklenebiliyor ve internetsiz açılıyor. Dış API'lere dokunmuyor.

**QR kodunu kütüphanesiz nasıl ürettin?**
QR kodunu kendim çizmedim; anahtarsız `api.qrserver.com` hizmetinin döndürdüğü görseli `<img>` ile gösteriyorum. Bu servis QR'a dönüştürülecek metni gördüğü için QR'a yalnızca zaten herkese açık bilgileri koyuyorum: kliniğin davet bağlantısı veya kayıp ilanında yazılı olan telefon. Hasta karnesini asla QR'a koymuyorum.

**Klinik başka bir rengi seçerse site nasıl değişiyor?**
CSS'te vurgu rengi `--renk-vurgu: var(--klinik-vurgu, #c4302a)` diye tanımlı. JavaScript `document.documentElement.style.setProperty("--klinik-vurgu", renk)` ile yalnızca bu değişkeni dolduruyor; değişkeni kullanan bütün düğme ve bağlantılar kendiliğinden yeni rengi alıyor. Koyu temada bu değişken kullanılmıyor.

**.ics dosyasında satırları neden 75 baytta bölüyorsun?**
Takvim standardı (RFC 5545) 75 bayttan uzun satırların bölünmesini ve devam satırının bir boşlukla başlamasını istiyor. Türkçe harfler 2 bayt tuttuğu için karakter değil bayt sayıyorum (`TextEncoder`), yoksa bir harf ortadan bölünüp bozulurdu.

**CSV dosyasını kütüphane kullanmadan nasıl okudun?**
Dosyayı `arrayBuffer()` ile bayt olarak okuyorum ve `TextDecoder` ile metne çeviriyorum. Önce UTF-8 deniyorum, olmazsa Türkçe Excel'in kullandığı `windows-1254` kodlamasına geçiyorum. Sonra `csvAyristir` metni karakter karakter dolaşıyor: ayırıcıyı görünce yeni hücreye, satır sonunu görünce yeni satıra geçiyor. Tırnak içindeyken bu işaretleri hücrenin parçası sayıyor. Ayırıcıyı ilk satırda en çok hangi işaret geçiyorsa ona göre seçiyorum, çünkü Türkçe Excel virgül yerine noktalı virgül kullanıyor.

**Aynı Excel listesini iki kez yüklersem hastalar iki kez mi eklenir?**
Hayır. Hasta kimliğini rastgele üretmiyorum, hasta adı ve telefondan üretiyorum. Aynı liste tekrar gelince kimlikler aynı çıkıyor; `aktarimiTamamla` var olan hastayı buluyor ve yalnızca yeni uygulamaları ekliyor. Uygulama kimliği de ad ve tarihten üretildiği için aynı aşı iki kez yazılmıyor.

**Mesaj şablonundaki {hayvan} gibi alanları nasıl dolduruyorsun?**
Her alan için `metin.split("{hayvan}").join(hasta.ad)` yapıyorum. `split` metni alan adının geçtiği yerlerden parçalara ayırıyor, `join` parçaları araya hayvanın adını koyarak birleştiriyor. Böylece alan metinde birden fazla geçse bile hepsi değişiyor. Değerleri `degerler` nesnesinde topladım, `Object.keys` ile hepsini sırayla dolaşıyorum.

---

## 5. Gereksinim → nerede

| Ödev gereksinimi | Nerede ve nasıl karşılanıyor |
|---|---|
| En az 3 sayfa ve ortak menü | 9 sayfa: `index.html`, `sahip.html`, `veteriner.html`, `rehber.html`, `iletisim.html`, `karne.html`, `afis.html`, `gizlilik.html`, `404.html`. Hepsinde aynı `<header class="ust-bant">` ve `<nav id="ana-menu">`; bulunulan sayfa `aria-current="page"` ile işaretli. |
| Semantik etiketler | Her sayfada `header`, `nav`, `main`, `section`, `footer`. `article`: rol kartları, örnek karne, `irkKartiOlustur`, `kayitOgesiOlustur`, `hastaKartiOlustur`, `karne-icerik`. Ayrıca `aside`, `dialog`, `details`, `fieldset`, `dl`, `table`, `progress`. |
| meta viewport | Dokuz sayfanın `<head>`'inde `<meta name="viewport" content="width=device-width, initial-scale=1">`. |
| Doğrulama nitelikli form | `iletisim.html` `iletisim-formu`: `required`, `type="email"` (`eposta`), `minlength` (`ad-soyad`, `mesaj`), `maxlength`, zorunlu `<select>` (`konu`). Diğer formlarda ayrıca `min`, `max`, `step`, `pattern`. |
| Anlamlı alt metni | `index.html`, `iletisim.html`, `sahip.html` fotoğrafları; JS'de `hayvanKartiniCiz`, `irkAyrintisiniGoster`, `fotoOnizlemesiniGuncelle` içinde üretilen `alt`'lar. Süs SVG'leri `aria-hidden="true"`. |
| Tek harici CSS dosyası | `css/style.css`; bütün sayfalarda tek `<link rel="stylesheet">`. |
| Flexbox | `.ust-bant__ic`, `.dugme-grubu`, `.cip-grubu`, `.ana-menu__liste`, `body`, `.sekmeler`, `.rol-karti__govde`, `.besin-satiri__ozet`, `.satir-form`. |
| Grid | `.form`, `.form-izgara`, `.rol-izgara`, `.besin-listesi`, `.irk-listesi`, `.panel-izgara`, `.vet-izgara`, `.kayit`, `.yaklasan`, `.alt-bant__izgara`, `.kahraman__izgara`. |
| En az 2 kırılma noktası | `@media (min-width: 40em)` ve `@media (min-width: 64em)` (`style.css` bölüm 13). Ek olarak `prefers-reduced-motion` ve `print` (bölüm 14). |
| Mobil açılır menü | HTML: `.menu-dugmesi` (`aria-expanded`, `aria-controls`). JS: `ortak.js` `menuyuKur` / `menuyuAyarla` (`classList.toggle("acik")`, Escape ile kapanma). CSS: `.ana-menu`, `.ana-menu.acik`; 40em üstünde `.menu-dugmesi { display: none; }`. |
| CSS değişkenleri (:root) | `style.css` bölüm 2: `:root { --renk-..., --boyut-..., --bosluk-..., --gecis }`; koyu tema `:root.tema-koyu`; klinik rengi `--klinik-vurgu`. |
| transition / animation | `--gecis` ile `.dugme`, `a`, `.ana-menu`, `.cip`, `.rol-karti` geçişleri; `@keyframes bildirim-gir`, `iskelet-parilti`, `pencere-gir`. |
| :hover ve :focus | `.dugme--birincil:hover`, `.rol-karti:hover`, `.cip:hover`, `.kilo-grafigi__nokta:hover`; `.alan__girdi:focus`, `.atla-linki:focus`, `:focus-visible`, `.basari-paneli:focus`. |
| Harici JS, satır içi olay yok | `js/` klasöründe 10 dosya; HTML'de hiçbir `onclick` vb. yok. Bütün olaylar `addEventListener` ile. |
| addEventListener ile en az 3 farklı olay | 14 farklı tarayıcı olayı: `click` (ör. `menuyuKur`, `pencereleriKur`), `input` (`besin-arama`), `submit` (`formuGonder`), `change` (`tipeGoreFormuAyarla`), `keydown` (Escape, `menuyuKur`), `focusout` (`canliDogrulamayiKur`), `focus` (`paylas-baglanti`), `reset` (`kayit-formu`), `resize` (kilo grafiğini yeniden çizme), `hashchange` (`karneSayfasiniHazirla`, `sekmeyiAdrestenAc`), `close` (`sira-penceresi`), `error` (`qrOlustur`), `beforeinstallprompt` (`ortak.js`), `transitionend` (`belirmeAnimasyonunuKur`). Ayrıca kendi özel olayımız `kurulum-hazir`. |
| Dizi/JSON'dan createElement ile dinamik eleman | `ortak.js` `ogeOlustur`; `rehber.js` `besinSatiriOlustur`, `besinGrubuOlustur`, `irkKartiOlustur`; `sahip.js` `kayitOgesiOlustur`, `yaklasanOgesiOlustur`, `tipeGoreFormuAyarla` (`option`), `kiloGrafiginiCiz` ve `hayvanKartiniCiz` (çizilmiş yüz; `createElementNS`); `veteriner.js` `hastaKartiOlustur`, `hatirlatmaOgesiOlustur`; `karne.js` `karneSatirlariniCiz`; `ortak.js` `ikonlariCiz`, `hayvanCiz`, `martiyiEkle` ve `kutla` (şekil listelerinden `createElementNS`, kutlama parçaları `createElement`). |
| Arama veya filtreleme | `rehber.js` `besinEslesiyorMu`, `irkEslesiyorMu`, `cipGrubunuKur`; `sahip.js` `kayitEslesiyorMu`; `veteriner.js` `hastaEslesiyorMu`; ortak sadeleştirme `aramaMetni`. |
| classList ile görünüm değişimi | `menuyuAyarla` (`acik`), `temaDugmesiniKur` ve `kayitliTemayiUygula` (`tema-koyu`), `cipSeciminiGuncelle` ve `sekmeyiAc` (`secili`), `alaniDogrula` (`alan--hatali`), `bildirimGoster` (`bildirim--hata`), `mamaDurumunuCiz` (`mama-cubugu--az`), `martiyiEkle` (`otuyor`), `hayvanCiz` (`sevildi`). |
| fetch + async/await | Proje verisi: `besinleriYukle`, `irklariYukle`, `irkOnerileriniYukle`, `veteriner.js` `ornekHastalariYukle`. Anahtarsız dış API: `vikipediOzetiGetir` (Vikipedi), `havaVerisiniGetir` (Open-Meteo), şehir formunun `submit` dinleyicisi (Open-Meteo geocoding). Her istekte `zamanAsimi()` ile 8 saniyelik zaman aşımı. |
| Yükleniyor ve hata durumları ekranda | `ortak.js` `yukleniyorGoster` (iskelet + `aria-busy`), `hataKutusuGoster` ("Tekrar dene" düğmesi, `file://` açıklaması); `karneSayfasiniHazirla` içindeki "Bu bağlantı açılamadı" kutusu. |
| localStorage | `ortak.js` `depoOku` (tür kontrolüyle), `depoYaz`, `depoSil`, `depoyuTemizle`; `tema.js` `kayitliTemayiUygula`. Anahtarlar: tema, rol, hayvanlar, kayitlar, seciliHayvan, konum, sahipBilgisi, klinik, hastalar, klinikKayitlari, ornekHastalarGizli, hatirlatmaGecmisi, benimKlinigim, bakiciNotu, kayipIlani, iletisimTaslak, iletisimMesajlari. |
| Gönderimde JS doğrulama, preventDefault, alan yanında hata, başarı geri bildirimi | `iletisim.js` `formuGonder` (`preventDefault`, `formuDogrula`, ilk hatalı alana odak, `basari-paneli`); hata mesajı `ortak.js` `alaniDogrula` ile `<alan id>-hata` paragrafına. Aynı kalıp `kayitFormunuGonder` ve diğer formlarda. |
| Kullanıcı girdisi textContent ile | Bütün metinler `ogeOlustur` ve `textContent` ile; ek metin `createTextNode` ile. Metni HTML olarak yorumlayan hiçbir yöntem kullanılmıyor. |
| API anahtarı yok | Vikipedi REST, Open-Meteo forecast ve geocoding anahtarsız; Google Takvim ve wa.me yalnızca bağlantı. Kodda hiçbir anahtar yok. |
| GitHub deposu ve anlamlı commit'ler | `github.com/beyzanuryavuztr/patikarne`; commit'ler küçük parçalar hâlinde, her biri yapılan işi Türkçe anlatan mesajlarla (ör. "Köprü: sıkıştırılmış paylaşım bağlantısı, bağlantı çözme ve WhatsApp yardımcıları"). |
| Düzenli klasörler | `css/`, `js/`, `img/` (ve `img/fotograflar/`), ek olarak `data/`, `fonts/`, `docs/`. |

---

## 6. Hoca sorarsa: hazır cevaplar

**1. Ekrana yazdığın metinleri neden textContent ile yazdın?**
Metni HTML olarak yorumlayan yöntemler (en bilineni `innerHTML`) tehlikelidir: kullanıcı bir alana `<img src=x onerror="...">` yazarsa ve ben bunu HTML olarak ekrana koyarsam, o kod çalışır; buna XSS (siteler arası betik çalıştırma) denir. Bu yüzden ekrana yazdığım her metni `textContent` ile yazdım; `textContent` metni her zaman düz yazı olarak koyar. Bunu tek bir yardımcı fonksiyonda (`ogeOlustur`) topladım, böylece unutma ihtimali kalmadı. SVG çizimlerini de HTML metni yazarak değil, şekil listelerinden `createElementNS` ile üretiyorum.

**2. Sayfa yenilenince veriler nasıl kalıyor?**
Verileri tarayıcının `localStorage` hafızasında tutuyorum. `localStorage` yalnızca metin sakladığı için diziyi `JSON.stringify` ile metne çevirip yazıyorum, okurken `JSON.parse` ile geri nesneye çeviriyorum. Bu işleri `depoYaz` ve `depoOku` fonksiyonları yapıyor. Her anahtarın başına `patikarne:` ekliyorum. `depoOku` okuduğu değerin türünü de kontrol ediyor: liste beklerken metin gelirse varsayılanı döndürüyor. Okuduğum veriyi ayrıca `hayvanTemizle` ve `kayitTemizle` ile temizliyorum ki elle bozulmuş bir kayıt ekranı bozmasın.

**3. fetch başarısız olursa ne oluyor?**
Her `fetch` bir `try/catch` içinde. `fetch` yalnızca ağ hatasında reddedildiği için `yanit.ok` değerine de bakıyorum; 404 gibi bir durumda kendim hata fırlatıyorum. Her isteğe `zamanAsimi()` ile 8 saniyelik bir süre veriyorum; yanıt gelmezse istek iptal ediliyor ve yine `catch` çalışıyor, böylece "yükleniyor" sonsuza kadar sürmüyor. Hata olursa `hataKutusuGoster` ile ekranda "Bilgiler yüklenemedi" kutusu ve bir "Tekrar dene" düğmesi gösteriyorum. Sayfa bilgisayardan dosya olarak açıldıysa nedenini açıklayıp canlı siteye bağlantı veriyorum. Veri gelene kadar da `yukleniyorGoster` ile yanıp sönen iskelet kutular gösteriyorum.

**4. Paylaşım bağlantısı nasıl çalışıyor, veri neden sunucuya gitmiyor?**
Sitenin sunucusu olmadığı için veriyi bağlantının içinde taşıyorum. Karneyi JSON'a çeviriyorum, tarayıcının `CompressionStream` özelliğiyle sıkıştırıyorum, base64url ile adrese uygun metne çeviriyorum ve `karne.html#veri=z.<kod>` adresine yazıyorum. Karşı taraf bağlantıyı açınca `karne.js` adresin `#` sonrasını okuyup tersini yapıyor. Tarayıcı bir sayfayı isterken adresin `#` sonrasını sunucuya göndermez, o kısım yalnızca tarayıcıda kalır. Bu yüzden veri GitHub Pages'e ulaşmaz. Ama bağlantıyı alan herkes veriyi görebilir; bunu sayfada kullanıcıya açıkça yazdım.

**5. Form doğrulamayı nasıl yaptın, neden novalidate?**
HTML'de alanlara `required`, `minlength`, `type="email"` gibi nitelikler koydum. Forma `novalidate` ekledim; bu, tarayıcının kendi uyarı baloncuklarını kapatıyor ama niteliklerin çalışmasını durdurmuyor. Gönderimde `submit` olayında `preventDefault()` ile sayfanın yenilenmesini engelliyorum, `formuDogrula` her alanın `validity` bilgisini okuyup Türkçe bir mesaj üretiyor ve mesajı alanın hemen altındaki paragrafa yazıyor. Böylece mesajlar her tarayıcıda aynı, Türkçe ve alanın yanında oluyor. Hata varsa odağı ilk hatalı alana taşıyorum; hata yoksa başarı panelini gösteriyorum.

**6. Mobil menü nasıl açılıp kapanıyor?**
Telefonda menü başlangıçta CSS ile gizli (`opacity: 0; visibility: hidden`). Menü düğmesine tıklayınca `menuyuKur` içindeki dinleyici menüye `acik` class'ını ekliyor ve `.ana-menu.acik` kuralı menüyü kayarak gösteriyor. Aynı anda düğmenin `aria-expanded` değeri değişiyor, ikon hamburgerden çarpıya dönüyor. Escape tuşu ya da menüdeki bir bağlantıya tıklamak menüyü kapatıyor. Ekran 40em'den genişse medya sorgusu düğmeyi gizliyor ve menüyü yatay gösteriyor.

**7. Koyu tema nasıl çalışıyor ve neden sayfa açılırken beyaz parlamıyor?**
Bütün renkler CSS değişkeni. Koyu temada `<html>` etiketine `tema-koyu` class'ı ekleniyor ve `:root.tema-koyu` kuralı yalnızca değişkenlerin değerini değiştiriyor. Tercih `localStorage`'da saklanıyor; kayıt yoksa işletim sisteminin tercihine bakılıyor. Parlama olmamasının nedeni `tema.js`'yi `<head>` içinde `defer` olmadan yüklemem: tarayıcı onu sayfayı çizmeye başlamadan çalıştırıyor, class daha ilk çizimde hazır oluyor.

**8. Kilo grafiğini kütüphanesiz nasıl çizdin?**
SVG kullandım. Elemanları `createElementNS` ile oluşturdum, çünkü SVG elemanları HTML'den farklı bir ad alanında. Her tartımın tarihini yatay konuma, kilosunu dikey konuma çeviren iki küçük fonksiyon yazdım (`xKonumu`, `yKonumu`); SVG'de y ekseni aşağı doğru büyüdüğü için kiloyu ters çevirdim. Kilo eksenini 9 · 9,5 · 10 gibi yuvarlak adımlarla kuruyorum. Sonra her adım için kılavuz çizgisini, `polyline` ile çizgiyi, `polygon` ile altındaki dolguyu ve `circle` ile noktaları ekledim. Grafiği kutunun gerçek genişliğinde çiziyorum; pencere genişliği gerçekten değişince, boyutlandırma bittikten 200 ms sonra yeniden çiziyorum. Renkleri CSS'ten aldığım için koyu temaya da uyuyor. Ekran okuyucu için `aria-label` ile özet verdim.

**9. Klinik rengi okunaksızsa ne oluyor?**
Seçilen rengin açık zeminle kontrast oranını WCAG formülüyle hesaplıyorum (`kontrastOrani`). Oran 4,5:1'in altındaysa renk önizlemede bile uygulanmıyor, alanın altında "Bu renk açık zeminde yeterince okunmuyor" uyarısı çıkıyor ve form kaydedilmiyor. Renk uygunsa düğme yazısının beyaz mı koyu mu olacağını da aynı formülle seçiyorum. Koyu temada klinik rengini hiç kullanmıyorum, çünkü koyu bir renk koyu zeminde okunmaz.

**10. Event delegation nedir, nerede kullandın?**
Her düğmeye ayrı dinleyici eklemek yerine onların ortak kapsayıcısına tek dinleyici ekliyorum. Tıklama olayı içten dışa doğru yükseldiği için kapsayıcı da yakalıyor; `olay.target.closest(...)` ile hangi düğmeye basıldığını buluyorum. Listelerim sürekli yeniden çizildiği için bu çok işime yaradı: yeni düğmelere tek tek dinleyici eklemem gerekmiyor. Örnekler: sahip panelinde kayıt silme (`kayit-listesi`), hayvan çipleri, sekmeler, mama düğmeleri; klinik panelinde "Sahibine kayıt gönder" düğmeleri; rehberdeki filtre çipleri (`cipGrubunuKur`); formların canlı doğrulaması (`canliDogrulamayiKur`).

**11. Hangi API'leri kullandın, anahtar gerekiyor mu?**
Üç anahtarsız API kullandım: Vikipedi REST özet API'si (ırk açıklaması ve fotoğrafı), Open-Meteo hava tahmini API'si ve Open-Meteo konum arama API'si (yürüyüş önerisi). Hiçbiri anahtar istemiyor. Ayrıca projenin kendi JSON dosyalarını `fetch` ile okuyorum. Google Takvim ve WhatsApp için yalnızca hazır doldurulmuş bağlantı üretiyorum, bunlar API çağrısı değil.

**12. Yapay zekâyı nasıl kullandın?**
Kodu Anthropic'in Claude adlı yapay zekâ asistanıyla, benim yönlendirmemle yazdım. Ne yapılacağına, hangi özelliklerin olacağına ve tasarıma ben karar verdim; asistan kodu yazdı, ben siteyi tarayıcıda test ettim, hataları ve istediğim değişiklikleri geri bildirdim. Web geliştirmede yeni olduğum için kodun her bölümünü bu çalışma kılavuzuyla tek tek inceledim ve öğrendim. Bu beyanı proje teslimine de açıkça ekliyorum.

**13. Neden defer kullandın?**
`defer`'lı betikler HTML okunurken paralel iniyor, ama HTML tamamen okunduktan sonra ve sırayla çalışıyor. Böylece kodum çalıştığında bütün elemanlar hazır oluyor ve `ortak.js` her zaman sayfaya özel dosyadan önce çalışıyor; sayfa dosyaları ortak fonksiyonları güvenle kullanabiliyor. Tek istisna `tema.js`; onun neden defer'sız olduğunu tema sorusunda anlattım.

**14. Tarihleri neden metin olarak saklıyorsun, neden toISOString kullanmadın?**
Tarihleri "YYYY-AA-GG" metni olarak saklıyorum; bu biçim alfabetik sıralanınca tarih sırasına da giriyor, karşılaştırması kolay. `toISOString` tarihi UTC'ye çevirdiği için Türkiye'de gece 00:00–03:00 arasında bir önceki günü veriyor. Bu yüzden `tarihMetni` fonksiyonunda yerel saati kullanan `getFullYear`, `getMonth`, `getDate` ile tarihi kendim oluşturuyorum.

**15. Arama nasıl çalışıyor, Türkçe karakter sorunu var mı?**
Kullanıcı her harf yazdığında `input` olayı çalışıyor, arama metni bir durum nesnesine yazılıyor ve liste `filter` ile süzülüp yeniden çiziliyor. Hem aranan metni hem de besin adını `aramaMetni` ile sadeleştiriyorum: Türkçe kurallarla küçük harfe çeviriyorum ve ç, ğ, ı, ö, ş, ü harflerini İngilizce karşılıklarına dönüştürüyorum. Böylece "cikolata" yazan da "Çikolata"yı buluyor. Besinlerde eş anlamlıların içinde de arıyorum.

**16. Yükleniyor durumunu nasıl gösteriyorsun?**
`yukleniyorGoster` veri gelecek kutunun içine gri, parlayan iskelet kutular koyuyor; parlama efekti CSS'te `@keyframes iskelet-parilti` ile yapılıyor. Ekran okuyucu kullanıcıları için görünmez bir "Yükleniyor…" metni ve `aria-busy="true"` ekliyorum. Veri gelince `replaceChildren` ile iskeletin yerine gerçek içerik konuyor.

**17. Responsive tasarımı nasıl yaptın?**
Mobil öncelikli çalıştım: temel CSS kuralları telefon için, iki medya sorgusu (40em tablet, 64em masaüstü) geniş ekranlar için ekleme yapıyor. Grid ile sütun sayısını değiştiriyorum (ör. ırk listesi 1, 2, 4 sütun). Meta viewport etiketi sayfanın telefonda gerçek genişlikte açılmasını sağlıyor. Uzun içeriklerin sayfayı yana taşırmaması için grid öğelerine `min-width: 0` verdim. Karne tablosu telefonda karta dönüşüyor.

**18. `min-width: 0` neden gerekti?**
Grid ve Flexbox öğelerinin varsayılan en küçük genişliği içeriklerinin genişliği. Sahip panelindeki sekme çubuğu gibi yatay kaydırılan uzun bir içerik, öğeyi ekrandan geniş yapıyor ve bütün sayfa yana kayıyordu. `min-width: 0` öğenin içeriğinden dar olmasına izin veriyor; taşma öğenin kendi içinde `overflow-x: auto` ile kaydırılıyor.

**19. Bağlantıdan gelen veriye neden güvenmiyorsun?**
Bağlantı ya da yedek dosyası elle değiştirilebilir. Bu yüzden `kopru.js`'de her alanı tek tek kontrol ediyorum: metin mi, uzunluğu makul mü, tarih geçerli mi, tür bilinen değerlerden biri mi. Bilinmeyen her şeyi atıyorum, uzunluklara ve kayıt sayısına sınır koyuyorum. Klinikten gelen kayıtları her zaman "Klinikten · doğrulanmadı" olarak işaretliyorum. Adresleri yalnızca `https://` ile başlıyorsa bağlantı yapıyorum. Ekrana da yine `textContent` ile yazıyorum.

**20. Fotoğrafları nasıl saklıyorsun?**
Telefon fotoğrafları birkaç MB olduğu için olduğu gibi saklasam `localStorage` dolardı. `fotografiKucult` fotoğrafı bir `<canvas>`'a en uzun kenarı 480 piksel olacak şekilde çiziyor ve `toDataURL` ile JPEG metnine çeviriyor; bu metni hayvan kaydında saklıyorum. Fotoğraf paylaşım bağlantısına hiç girmiyor. Hafıza dolarsa `depoYaz` `false` döndürüyor ve kullanıcıyı uyarıyorum.

**21. `<dialog>` kullanmanın avantajı ne?**
`<dialog>` tarayıcının yerleşik penceresi. `showModal()` ile açınca arkayı karartıyor, odağı pencerenin içine alıyor ve Escape tuşuyla kapanıyor; bunları kendim yazmam gerekmedi. Ben ek olarak arkadaki karartılmış alana tıklanınca da kapanmasını sağladım: tıklanan eleman pencerenin kendisiyse (`olay.target === pencere`) tıklama içeriğe değil arka plana yapılmış demektir. Bunu `ortak.js`'teki tek bir fonksiyonda (`pencereleriKur`) yazdım; sitedeki bütün pencereler aynı şekilde kapanıyor, `data-pencere-kapat` niteliği olan düğmeler de pencereyi kapatıyor.

**22. Erişilebilirlik için neler yaptın?**
Semantik etiketler, anlamlı `alt` metinleri, her alanın `<label>`'ı, hata mesajlarının `aria-live` ve `aria-describedby` ile ekran okuyucuya bildirilmesi, menü düğmesinde `aria-expanded`, seçili çiplerde `aria-pressed`, "İçeriğe geç" bağlantısı, klavyede görünen odak halkası (`:focus-visible`), en az 4,5:1 kontrast, "hareketi azalt" tercihine uyum ve süs ikonlarında, gezen hayvanlarda, martıda ve kutlama parçalarında `aria-hidden`. Liste güncellemelerinde sonuç sayısını da `aria-live` ile duyuruyorum. Bildirim alanını sayfa açılırken boş olarak ekliyorum (`bildirimAlaniniHazirla`), çünkü ekran okuyucu ancak önceden var olan bir canlı bölgedeki değişikliği okur. Paylaşım bağlantısı hazır olunca odağı "Bağlantı hazır" başlığına taşıyorum.

**23. Yedekleme nasıl çalışıyor?**
`yedegiIndir` bütün veriyi JSON'a çevirip bir `Blob` oluşturuyor, geçici bir adres verip görünmez bir `<a download>` ile indiriyor. Geri yüklerken `yedektenYukle` dosyayı okuyor, `JSON.parse` ediyor ve `yedekVerisiniTemizle` ile temizliyor. Dosya Patikarne yedeği değilse ya da bozuksa hata bildirimi gösteriyorum. Mevcut veri varsa önce onay alıyorum.

**24. Hatırlatma listesinde eski aşı neden tekrar görünmüyor?**
`yaklasanKayitlariBul` aynı türdeki ve aynı adlı uygulamaların yalnızca en son kaydına bakıyor. Örneğin geçen yıl yapılan kuduz aşısının "sonraki tarihi" geçmiş olsa da, bu yıl yeni bir kuduz aşısı kaydı varsa eski kayıt hesaba katılmıyor. Liste yalnızca gerçekten yaklaşan ya da geciken uygulamaları gösteriyor.

**25. Klinik paneli demo verileri neden her gün güncel görünüyor?**
`demo-hastalar.json`'da sabit tarih yok; her kaydın "kaç gün önce yapıldığı" ve "kaç gün sonra tekrar gerektiği" yazıyor. `ornekHastayiDonustur` bu sayıları bugünün tarihine ekleyip çıkararak gerçek tarihe çeviriyor. Böylece site hangi gün açılırsa açılsın "bu hafta aşısı gelen" örnek hastalar görünüyor.

**26. Yazdırma nasıl çalışıyor?**
Karne sayfasındaki düğme `window.print()` çağırıyor. CSS'teki `@media print` bölümü yazdırırken menüyü, alt bandı, düğmeleri gizliyor, renkleri açık yapıyor ve `@page { size: A4; }` ile sayfa boyutunu ayarlıyor. Kullanıcı yazdır penceresinden PDF olarak da kaydedebiliyor.

**27. "Maya'nın karnesi" başlığındaki eki nasıl buluyorsun?**
`sahip.js`'teki `iyelikli` fonksiyonu Türkçe ünlü uyumunu uyguluyor. Adın son ünlüsünü buluyorum: a ya da ı ise "ın", e ya da i ise "in", o ya da u ise "un", ö ya da ü ise "ün" ekleniyor. Ad ünlüyle bitiyorsa araya "n" giriyor. Böylece "Maya'nın", "Pamuk'un", "Gümüş'ün" doğru çıkıyor. Başlığı `textContent` ile yazıyorum.

**28. Kayıt ekleyince çıkan pati yağmuru ve uçan martı nasıl çalışıyor?**
İkisi de `ortak.js`'te ve yalnızca süs. `kutla` ekranın ortasına 12 küçük parça ekliyor; her birinin uçacağı yönü `Math.cos` ve `Math.sin` ile hesaplayıp CSS değişkenlerine (`--x`, `--y`) yazıyorum, uçma hareketini CSS animasyonu yapıyor ve 1,3 saniye sonra parçaları siliyorum. Martıyı `martiyiEkle` SVG olarak çiziyor; uçuşu tamamen CSS animasyonu. Martıya tıklanınca bir sınıf ekliyorum ve CSS "Ak ak!" baloncuğunu gösteriyor. İkisi de ekran okuyucudan gizli (`aria-hidden`) ve "hareketi azalt" açıksa hiç eklenmiyor (`hareketAzMi`).

---

## 7. Kendini sına

1. `ogeOlustur` fonksiyonu hangi üç işi yapar ve neden projede bu kadar sık kullanılır?
2. `formuDogrula`, `[hidden]` bir bölümün içindeki alanları neden atlar? Bunun sahip panelindeki kayıt formunda somut bir örneğini verin.
3. `paylasimLinkiOlustur` ürettiği bağlantıda `z.` öneki ne anlama gelir; tarayıcı `CompressionStream` desteklemezse ne olur?
4. `btoa("aşı")` neden hata verir ve `kopru.js` bu sorunu nasıl çözer?
5. `canliDogrulamayiKur` neden `blur` yerine `focusout` olayını kullanır?
6. Koyu temada klinik rengi neden uygulanmaz? Bunu sağlayan CSS kuralı hangisidir?
7. Kilo grafiğinde `yKonumu` fonksiyonu neden `(enCok - kg)` ile hesap yapar?
8. `karne.js`'de hangi düğmenin gösterileceğine kayıtlı rol değil bağlantının türü karar verir. Bunun nedeni nedir?
9. `fetch("data/besinler.json")` 404 döndürürse `catch` bloğu kendiliğinden çalışır mı? Koddaki hangi satır bunu sağlar?
10. Sahip panelinde "Temizle" düğmesine basılınca varsayılan tarihin geri gelmesi için neden `setTimeout(..., 0)` kullanılmıştır?
11. `csvHastalariniOku` hasta kimliğini neden rastgele değil, hasta adı ve telefondan üretir?
12. Sırayla gönderme penceresinde "WhatsApp'ta aç" tıklanınca `siradakiniGoster` neden doğrudan değil `setTimeout(..., 0)` ile çağrılır?
13. `depoOku("rol", null, "string")` çağrısında üçüncü parametre neden gerekir? Kayıtlı değer bir dizi olsaydı ne dönerdi?
14. Kilo grafiği gizli bir sekmedeyken neden çizilmez ve Özet sekmesi açılınca ne olur?
