/* ortak.js
   Bütün sayfalarda çalışan ortak kodlar:
   1. localStorage yardımcıları
   2. Öğe oluşturma ve metin araçları
   3. Tarih araçları
   4. Bildirim, yükleniyor ve hata kutuları
   5. Menü, tema düğmesi ve panel bağlantısı
   6. Form doğrulama (bütün formlar ortak kullanır)
   7. Klinik rengi (white-label) ve kontrast hesabı
   8. Uygulama olarak kurulum (PWA, service worker)
   9. Ekrana girerken beliren öğeler
   10. Sayfanın altında gezen kedi ve köpek
   11. Hareketli ikonlar (data-ikon)
   12. Uçan martı ve kutlama yağmuru
   13. Her girişte değişen fotoğraf
   Sayfaya özel dosyalar (anasayfa.js, rehber.js ...) bu dosyadan SONRA yüklenir
   ve buradaki fonksiyonları kullanır. */

const DEPO_ONEKI = "patikarne:";
const CANLI_SITE = "https://beyzanuryavuztr.github.io/patikarne/";

// Tür ve cinsiyet değerlerinin ekranda görünen adları (bütün sayfalarda ortak)
const TUR_ADLARI = { kedi: "Kedi", kopek: "Köpek" };
const CINSIYET_ADLARI = { disi: "Dişi", erkek: "Erkek" };


/* ---------- 1. localStorage yardımcıları ----------
   Her anahtarın başına "patikarne:" eklenir; değerler JSON olarak saklanır. */

// Bir değerin türünü adıyla verir: "dizi", "yok" (null) ya da typeof sonucu ("object", "string"…)
function turAdi(deger) {
  if (Array.isArray(deger)) {
    return "dizi";
  }
  return deger === null ? "yok" : typeof deger;
}

// Kayıtlı değer beklenen türde değilse (ör. liste yerine metin) varsayılan döner; böylece
// elle bozulmuş bir kayıt sayfayı çökertmez. Beklenen tür varsayılandan anlaşılır; varsayılanı
// null olan anahtarlarda üçüncü parametreyle ("object" ya da "string") verilir.
function depoOku(anahtar, varsayilanDeger, beklenenTur) {
  try {
    const hamDeger = localStorage.getItem(DEPO_ONEKI + anahtar);
    if (hamDeger === null) {
      return varsayilanDeger;
    }
    const deger = JSON.parse(hamDeger);
    const tur = beklenenTur || turAdi(varsayilanDeger);
    return turAdi(deger) === tur ? deger : varsayilanDeger;
  } catch (hata) {
    return varsayilanDeger;
  }
}

// Başarılıysa true döner. Hafıza doluysa (QuotaExceededError) false döner.
function depoYaz(anahtar, deger) {
  try {
    localStorage.setItem(DEPO_ONEKI + anahtar, JSON.stringify(deger));
    return true;
  } catch (hata) {
    return false;
  }
}

// Tema tercihi dışındaki bütün "patikarne:" anahtarlarını siler ("bütün verileri sil" için)
function depoyuTemizle() {
  try {
    Object.keys(localStorage).forEach(function (anahtar) {
      if (anahtar.indexOf(DEPO_ONEKI) === 0 && anahtar !== DEPO_ONEKI + "tema") {
        localStorage.removeItem(anahtar);
      }
    });
  } catch (hata) {
    // Depolama kapalıysa silinecek bir şey de yoktur
  }
}

function depoSil(anahtar) {
  try {
    localStorage.removeItem(DEPO_ONEKI + anahtar);
  } catch (hata) {
    // Silinemezse yapacak bir şey yok
  }
}


/* ---------- 2. Öğe oluşturma ve metin araçları ---------- */

// Kısa yol: ogeOlustur("p", "kucuk-metin", "Merhaba") → <p class="kucuk-metin">Merhaba</p>
// Metin her zaman textContent ile yazılır; metni HTML olarak yorumlayan yöntemler bu projede kullanılmaz.
function ogeOlustur(etiketAdi, sinifAdi, metin) {
  const oge = document.createElement(etiketAdi);
  if (sinifAdi) {
    oge.className = sinifAdi;
  }
  if (metin !== undefined && metin !== null) {
    oge.textContent = metin;
  }
  return oge;
}

// Arama için metni sadeleştirir: küçük harf (Türkçe kurallarıyla) ve
// Türkçe karakterleri İngilizce karşılıklarına çevirir.
// Böylece "Çikolata", "çikolata" ve "cikolata" aynı sonucu verir.
function aramaMetni(metin) {
  const kucukHarfli = String(metin).toLocaleLowerCase("tr");
  return kucukHarfli
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u")
    .replace(/â/g, "a")
    .replace(/î/g, "i")
    .replace(/û/g, "u")
    .trim();
}

// Yalnızca https ile başlayan adresleri kabul eder (javascript: gibi tehlikeli adresleri engeller)
function guvenliAdresMi(adres) {
  return typeof adres === "string" && adres.indexOf("https://") === 0;
}

// Türk cep telefonunu WhatsApp biçimine çevirir: "0532 123 45 67" → "905321234567"
// Geçersizse boş metin döner.
function telefonuDuzenle(telefon) {
  let rakamlar = String(telefon).replace(/\D/g, "");
  if (rakamlar.indexOf("90") === 0 && rakamlar.length === 12) {
    rakamlar = rakamlar.slice(2);
  } else if (rakamlar.indexOf("0") === 0 && rakamlar.length === 11) {
    rakamlar = rakamlar.slice(1);
  }
  if (rakamlar.length === 10 && rakamlar.charAt(0) === "5") {
    return "90" + rakamlar;
  }
  return "";
}

// Benzersiz kimlik üretir (kayıtlar ve hayvanlar için)
function kimlikUret() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}


// fetch(adres, zamanAsimi()) olarak kullanılır: 8 saniyede yanıt gelmezse istek iptal edilir;
// böylece "yükleniyor" durumu sonsuza kadar sürmez, hata kutusu gösterilir.
// AbortSignal.timeout'u tanımayan eski tarayıcılarda boş seçenek döner (zaman aşımı olmaz).
function zamanAsimi() {
  return typeof AbortSignal.timeout === "function" ? { signal: AbortSignal.timeout(8000) } : {};
}


/* ---------- 3. Tarih araçları ----------
   Tarihler "YYYY-AA-GG" metni olarak saklanır (ör. "2026-12-01").
   toISOString kullanılmaz; o fonksiyon UTC'ye çevirdiği için
   Türkiye'de gece 00:00–03:00 arasında bir önceki günü verir. */

function ikiHane(sayi) {
  return String(sayi).padStart(2, "0");
}

// Date nesnesini "YYYY-AA-GG" metnine çevirir (yerel saate göre)
function tarihMetni(tarih) {
  return tarih.getFullYear() + "-" + ikiHane(tarih.getMonth() + 1) + "-" + ikiHane(tarih.getDate());
}

function bugunMetni() {
  return tarihMetni(new Date());
}

// "YYYY-AA-GG" metnini yerel Date nesnesine çevirir; geçersizse null döner
function tarihAyristir(metin) {
  if (typeof metin !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(metin)) {
    return null;
  }
  const parcalar = metin.split("-");
  const yil = Number(parcalar[0]);
  const ay = Number(parcalar[1]);
  const gun = Number(parcalar[2]);
  const tarih = new Date(yil, ay - 1, gun);
  // 31 Şubat gibi olmayan tarihleri ele
  if (tarih.getFullYear() !== yil || tarih.getMonth() !== ay - 1 || tarih.getDate() !== gun) {
    return null;
  }
  return tarih;
}

// Bir tarihe gün ekler: gunEkle("2026-12-30", 3) → "2027-01-02"
function gunEkle(metin, gunSayisi) {
  const tarih = tarihAyristir(metin);
  if (!tarih) {
    return null;
  }
  tarih.setDate(tarih.getDate() + gunSayisi);
  return tarihMetni(tarih);
}

// Bir tarihe ay ekler: ayEkle("2026-12-01", 3) → "2027-03-01"
function ayEkle(metin, aySayisi) {
  const tarih = tarihAyristir(metin);
  if (!tarih) {
    return null;
  }
  tarih.setMonth(tarih.getMonth() + aySayisi);
  return tarihMetni(tarih);
}

// Bugünden kaç gün sonra olduğunu verir (geçmiş tarihler için eksi sayı)
function gunFarki(metin) {
  const hedef = tarihAyristir(metin);
  const bugun = tarihAyristir(bugunMetni());
  if (!hedef) {
    return null;
  }
  return Math.round((hedef - bugun) / 86400000);
}

// "2026-12-01" → "1 Aralık 2026"
function tarihGoster(metin) {
  const tarih = tarihAyristir(metin);
  if (!tarih) {
    return "";
  }
  return tarih.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}


// Sonraki tarihin durumunu rozet metni ve rengi olarak verir (sahip ve klinik panelinde ortak):
// geçmişse "N gün gecikti" (kırmızı), bir hafta içindeyse turuncu, daha ilerideyse yeşil
function sonrakiDurumu(tarih) {
  const kalanGun = gunFarki(tarih);
  if (kalanGun < 0) {
    return { metin: Math.abs(kalanGun) + " gün gecikti", sinif: "yuksek" };
  }
  if (kalanGun === 0) {
    return { metin: "Bugün", sinif: "orta" };
  }
  return { metin: kalanGun + " gün sonra", sinif: kalanGun <= 7 ? "orta" : "dusuk" };
}

// Takvim yaprağı görünümlü tarih bloğu ("29 / ARA"). Süstür; tarih yanındaki metinde de yazar.
function tarihBloguOlustur(tarihMetni) {
  const tarih = tarihAyristir(tarihMetni);
  const blok = ogeOlustur("div", "tarih-blogu");
  blok.setAttribute("aria-hidden", "true");
  blok.appendChild(ogeOlustur("span", "tarih-blogu__gun", String(tarih.getDate())));
  blok.appendChild(ogeOlustur("span", "tarih-blogu__ay", tarih.toLocaleDateString("tr-TR", { month: "short" })));
  return blok;
}


/* ---------- 4. Bildirim, yükleniyor ve hata kutuları ---------- */

// Ekranın altında birkaç saniye görünen kısa mesaj
// Bildirim alanı sayfa açılırken boş olarak eklenir. Ekran okuyucular yalnızca önceden var olan
// bir "canlı bölgedeki" değişiklikleri okur; alan ilk mesajla birlikte eklenseydi o mesaj kaçardı.
function bildirimAlaniniHazirla() {
  let alan = document.querySelector(".bildirim-alani");
  if (!alan) {
    alan = ogeOlustur("div", "bildirim-alani");
    alan.setAttribute("role", "status");
    alan.setAttribute("aria-live", "polite");
    document.body.appendChild(alan);
  }
  return alan;
}

function bildirimGoster(mesaj, tur) {
  const alan = bildirimAlaniniHazirla();
  const bildirim = ogeOlustur("p", "bildirim", mesaj);
  if (tur === "hata") {
    bildirim.classList.add("bildirim--hata");
  } else {
    // Başarı bildiriminin başında küçük, zıplayan bir kalp (süs; ekran okuyucu okumaz)
    const kalp = ogeOlustur("span", "bildirim__kalp");
    kalp.setAttribute("aria-hidden", "true");
    bildirim.prepend(kalp);
  }
  alan.appendChild(bildirim);
  // Aynı anda en fazla iki bildirim görünsün; eskisi kaldırılır
  while (alan.children.length > 2) {
    alan.firstElementChild.remove();
  }
  setTimeout(function () {
    bildirim.remove();
  }, 4500);
}

// Bir öğedeki sayıyı 0'dan gerçek değerine kadar sayarak gösterir ("%61" gibi metinlerde de).
// Sayının önündeki ve arkasındaki yazı aynen kalır. "Hareketi azalt" açıksa sayı doğrudan yazılır.
function sayarakGoster(oge) {
  const metin = oge.textContent;
  const eslesme = metin.match(/[0-9][0-9.]*/);
  if (!eslesme || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  const hedef = Number(eslesme[0].replace(/\./g, ""));
  const once = metin.slice(0, eslesme.index);
  const sonra = metin.slice(eslesme.index + eslesme[0].length);
  const sure = 900;
  const baslangic = performance.now();

  function adim(simdi) {
    const ilerleme = Math.min((simdi - baslangic) / sure, 1);
    const yumusak = 1 - Math.pow(1 - ilerleme, 3); // sona doğru yavaşlar
    oge.textContent = once + Math.round(hedef * yumusak).toLocaleString("tr-TR") + sonra;
    if (ilerleme < 1) {
      requestAnimationFrame(adim);
    }
  }
  requestAnimationFrame(adim);
}

// Verinin geldiği yere gri, yanıp sönen kutular koyar
function yukleniyorGoster(kapsayici, kutuSayisi) {
  const liste = ogeOlustur("div", "iskelet-listesi");
  liste.setAttribute("aria-hidden", "true");
  for (let i = 0; i < kutuSayisi; i++) {
    liste.appendChild(ogeOlustur("div", "iskelet"));
  }
  const ekranOkuyucuMetni = ogeOlustur("p", "gorsel-gizli", "Yükleniyor…");
  kapsayici.replaceChildren(liste, ekranOkuyucuMetni);
  kapsayici.setAttribute("aria-busy", "true");
}

// Veri alınamazsa açıklama ve "Tekrar dene" düğmesi gösterir
function hataKutusuGoster(kapsayici, aciklama, tekrarDeneFonksiyonu) {
  const kutu = ogeOlustur("div", "hata-kutusu");
  kutu.setAttribute("role", "alert");
  kutu.appendChild(ogeOlustur("p", "hata-kutusu__baslik", "Bilgiler yüklenemedi"));

  // Site dosyadan (file://) açıldıysa tarayıcı veri dosyalarını okumaya izin vermez
  if (window.location.protocol === "file:") {
    kutu.appendChild(ogeOlustur("p", null, "Sayfa bilgisayardaki bir dosyadan açıldığı için tarayıcı veri dosyalarını okumaya izin vermiyor. Sayfayı canlı siteden açın."));
    const canliLink = ogeOlustur("a", "ok-linki", "Canlı siteden aç");
    const sayfaAdi = window.location.pathname.split("/").pop() || "index.html";
    canliLink.href = CANLI_SITE + sayfaAdi;
    kutu.appendChild(canliLink);
  } else {
    kutu.appendChild(ogeOlustur("p", null, aciklama));
    if (tekrarDeneFonksiyonu) {
      const dugme = ogeOlustur("button", "dugme dugme--ikincil", "Tekrar dene");
      dugme.type = "button";
      dugme.addEventListener("click", tekrarDeneFonksiyonu);
      kutu.appendChild(dugme);
    }
  }
  kapsayici.replaceChildren(kutu);
  kapsayici.setAttribute("aria-busy", "false");
}


// Bütün açılır pencereler (<dialog class="pencere">): kapatma düğmesine (data-pencere-kapat)
// veya pencerenin dışındaki karartılmış alana tıklanınca kapanır. Escape'i tarayıcı kendisi işler.
function pencereleriKur() {
  document.querySelectorAll("dialog.pencere").forEach(function (pencere) {
    pencere.addEventListener("click", function (olay) {
      if (olay.target === pencere || olay.target.closest("[data-pencere-kapat]")) {
        pencere.close();
      }
    });
  });
}


/* ---------- 5. Menü, tema düğmesi ve panel bağlantısı ---------- */

function menuyuKur() {
  const menuDugmesi = document.querySelector(".menu-dugmesi");
  const menu = document.getElementById("ana-menu");
  if (!menuDugmesi || !menu) {
    return;
  }
  const dugmeMetni = menuDugmesi.querySelector(".gorsel-gizli");

  function menuyuAyarla(acilsinMi) {
    menu.classList.toggle("acik", acilsinMi);
    menuDugmesi.setAttribute("aria-expanded", String(acilsinMi));
    dugmeMetni.textContent = acilsinMi ? "Menüyü kapat" : "Menüyü aç";
  }

  menuDugmesi.addEventListener("click", function () {
    menuyuAyarla(!menu.classList.contains("acik"));
  });

  // Escape tuşu menüyü kapatır ve odağı düğmeye geri verir
  document.addEventListener("keydown", function (olay) {
    if (olay.key === "Escape" && menu.classList.contains("acik")) {
      menuyuAyarla(false);
      menuDugmesi.focus();
    }
  });

  // Menüden bir bağlantıya tıklanınca menü kapanır
  menu.addEventListener("click", function (olay) {
    if (olay.target.closest("a")) {
      menuyuAyarla(false);
    }
  });
}

function temaDugmesiniKur() {
  const temaDugmesi = document.querySelector(".tema-dugmesi");
  if (!temaDugmesi) {
    return;
  }
  const dugmeMetni = temaDugmesi.querySelector(".tema-dugmesi__metin");

  function dugmeyiGuncelle() {
    const koyuMu = document.documentElement.classList.contains("tema-koyu");
    temaDugmesi.setAttribute("aria-pressed", String(koyuMu));
    dugmeMetni.textContent = koyuMu ? "Açık temaya geç" : "Koyu temaya geç";
  }

  temaDugmesi.addEventListener("click", function () {
    const koyuMu = document.documentElement.classList.toggle("tema-koyu");
    depoYaz("tema", koyuMu ? "koyu" : "acik");
    dugmeyiGuncelle();
  });

  dugmeyiGuncelle();
}

// Rol seçilmişse menüdeki panel bağlantısı doğrudan o panele gider ve adını alır:
// hayvan sahibi için "Karnem", klinik için "Klinik paneli". Rol yoksa ana sayfadaki seçime gider.
function panelBaglantisiniAyarla() {
  const rol = depoOku("rol", null, "string");
  document.querySelectorAll("[data-panel-linki]").forEach(function (baglanti) {
    if (rol === "sahip") {
      baglanti.href = "sahip.html";
      baglanti.textContent = "Karnem";
    } else if (rol === "veteriner") {
      baglanti.href = "veteriner.html";
      baglanti.textContent = "Klinik paneli";
    }
  });
}

/* ---------- 6. Form doğrulama ----------
   Bütün formlar burada doğrulanır. Formlarda "novalidate" olduğu için tarayıcı
   kendi uyarı baloncuklarını göstermez; bu fonksiyonlar HTML'deki nitelikleri
   (required, minlength, type="email", min, max, pattern) okuyup Türkçe mesaj üretir.
   Kural: bir alanın hata mesajı, id'si "<alan id'si>-hata" olan <p> etiketine yazılır
   (radyo düğmelerinde "<name>-hata"). */

function alanHatasiniBul(alan) {
  const deger = alan.value.trim();

  if (alan.type === "checkbox") {
    if (alan.required && !alan.checked) {
      return alan.dataset.zorunluMesaji || "Devam etmek için bu kutuyu işaretleyin.";
    }
    return "";
  }
  if (alan.type === "radio") {
    const seciliVarMi = alan.form.querySelector('input[name="' + alan.name + '"]:checked') !== null;
    return alan.required && !seciliVarMi ? "Lütfen bir seçim yapın." : "";
  }
  if (alan.validity.badInput) {
    return "Geçerli bir değer girin.";
  }
  if (alan.required && deger === "") {
    return alan.tagName === "SELECT" ? "Lütfen bir seçim yapın." : "Bu alan zorunludur.";
  }
  if (deger === "") {
    return ""; // İsteğe bağlı ve boş: sorun yok
  }
  if (alan.minLength > 0 && deger.length < alan.minLength) {
    return "En az " + alan.minLength + " karakter yazın (şu an " + deger.length + ").";
  }
  if (alan.type === "email" && alan.validity.typeMismatch) {
    return "Geçerli bir e-posta adresi yazın (ör. ad@klinik.com).";
  }
  if (alan.type === "tel" && telefonuDuzenle(deger) === "") {
    return "Cep telefonunu 05XX XXX XX XX biçiminde yazın.";
  }
  if (alan.validity.rangeOverflow) {
    if (alan.type === "date") {
      return alan.dataset.maxMesaji || "Tarih en geç " + tarihGoster(alan.max) + " olabilir.";
    }
    return "En fazla " + alan.max + " olabilir.";
  }
  if (alan.validity.rangeUnderflow) {
    if (alan.type === "date") {
      return "Tarih en erken " + tarihGoster(alan.min) + " olabilir.";
    }
    return "En az " + alan.min + " olmalı.";
  }
  if (alan.validity.stepMismatch) {
    return "En fazla iki ondalık basamak yazın.";
  }
  if (alan.validity.patternMismatch) {
    return alan.dataset.desenMesaji || "Yazılan değerin biçimi geçersiz.";
  }
  return "";
}

// Alanı kontrol eder, mesajı altına yazar ve görünümü değiştirir. Geçerliyse true döner.
function alaniDogrula(alan) {
  const mesaj = alanHatasiniBul(alan);
  const hataAnahtari = alan.type === "radio" ? alan.name : alan.id;
  const hataEtiketi = document.getElementById(hataAnahtari + "-hata");
  if (hataEtiketi) {
    hataEtiketi.textContent = mesaj;
  }
  const alanKutusu = alan.closest(".alan");
  if (alanKutusu) {
    alanKutusu.classList.toggle("alan--hatali", mesaj !== "");
  }
  alan.setAttribute("aria-invalid", mesaj !== "" ? "true" : "false");
  return mesaj === "";
}

// Formdaki bütün alanları kontrol eder; ilk hatalı alanı döner, hepsi doğruysa null döner.
// Gizli (hidden) bölümlerdeki alanlar atlanır.
function formuDogrula(form) {
  let ilkHataliAlan = null;
  const bakilanRadyoGruplari = {};

  Array.from(form.elements).forEach(function (alan) {
    const atlanacakMi = !alan.name || alan.disabled || alan.type === "file" ||
      alan.type === "submit" || alan.type === "button" || alan.closest("[hidden]") !== null;
    if (atlanacakMi) {
      return;
    }
    if (alan.type === "radio") {
      if (bakilanRadyoGruplari[alan.name]) {
        return;
      }
      bakilanRadyoGruplari[alan.name] = true;
    }
    const gecerliMi = alaniDogrula(alan);
    if (!gecerliMi && ilkHataliAlan === null) {
      ilkHataliAlan = alan;
    }
  });
  return ilkHataliAlan;
}

function formHatalariniTemizle(form) {
  form.querySelectorAll(".alan__hata").forEach(function (etiket) {
    etiket.textContent = "";
  });
  form.querySelectorAll(".alan--hatali").forEach(function (kutu) {
    kutu.classList.remove("alan--hatali");
  });
  form.querySelectorAll("[aria-invalid]").forEach(function (alan) {
    alan.removeAttribute("aria-invalid");
  });
}

// Kullanıcı yazdıkça: hatalı işaretlenmiş alan düzeltilince mesaj kaybolur.
// Dolu bir alandan çıkınca da kontrol edilir (boş alana dokunup çıkana hemen hata gösterilmez).
function canliDogrulamayiKur(form) {
  form.addEventListener("input", function (olay) {
    if (olay.target.getAttribute("aria-invalid") === "true") {
      alaniDogrula(olay.target);
    }
  });
  form.addEventListener("change", function (olay) {
    const alan = olay.target;
    if (alan.type === "radio" || alan.type === "checkbox" || alan.tagName === "SELECT") {
      alaniDogrula(alan);
    }
  });
  form.addEventListener("focusout", function (olay) {
    const alan = olay.target;
    const yaziAlaniMi = alan.tagName === "TEXTAREA" || (alan.tagName === "INPUT" && alan.type !== "checkbox" && alan.type !== "radio" && alan.type !== "file");
    if (yaziAlaniMi && alan.value.trim() !== "") {
      alaniDogrula(alan);
    }
  });
}


/* ---------- 7. Klinik rengi (white-label) ----------
   Klinik ayarlarında seçilen renk sitenin vurgu rengi olur (yalnızca açık temada;
   koyu temada okunabilirlik için varsayılan renk kalır). Renk, WCAG kontrast
   formülüyle kontrol edilir: metin için en az 4.5:1 gerekir. */

// "#c4302a" gibi bir rengin göreli parlaklığı (0 = siyah, 1 = beyaz)
function goreliParlaklik(hexRenk) {
  const kanallar = [1, 3, 5].map(function (baslangic) {
    const deger = parseInt(hexRenk.slice(baslangic, baslangic + 2), 16) / 255;
    return deger <= 0.03928 ? deger / 12.92 : Math.pow((deger + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * kanallar[0] + 0.7152 * kanallar[1] + 0.0722 * kanallar[2];
}

// İki renk arasındaki kontrast oranı (1 ile 21 arası)
function kontrastOrani(renk1, renk2) {
  const parlak = Math.max(goreliParlaklik(renk1), goreliParlaklik(renk2));
  const koyu = Math.min(goreliParlaklik(renk1), goreliParlaklik(renk2));
  return (parlak + 0.05) / (koyu + 0.05);
}

function klinikRenginiUygula(renk) {
  const kok = document.documentElement;
  if (typeof renk !== "string" || !/^#[0-9a-f]{6}$/i.test(renk)) {
    kok.style.removeProperty("--klinik-vurgu");
    kok.style.removeProperty("--klinik-vurgu-metin");
    return;
  }
  kok.style.setProperty("--klinik-vurgu", renk);
  // Düğme yazısı: beyaz yeterince okunuyorsa beyaz, değilse koyu
  kok.style.setProperty("--klinik-vurgu-metin", kontrastOrani(renk, "#ffffff") >= 4.5 ? "#ffffff" : "#1f1a2e");
}

// Klinik kendi panelinde kendi rengini; sahip ise bağlı olduğu kliniğin rengini görür
function kayitliKlinikRenginiUygula() {
  const anahtar = depoOku("rol", null, "string") === "veteriner" ? "klinik" : "benimKlinigim";
  const klinik = depoOku(anahtar, null, "object");
  if (klinik && klinik.renk) {
    klinikRenginiUygula(klinik.renk);
  }
}


/* ---------- 8. Uygulama olarak kurulum (PWA) ----------
   sw.js (service worker) siteyi çevrimdışı açılabilir yapar; manifest.webmanifest
   ana ekran simgesini ve adını tanımlar. Chrome/Android "yükle" isteğini
   beforeinstallprompt olayıyla bildirir; istek saklanır ve düğmeye basılınca gösterilir. */

let kurulumIstegi = null;

window.addEventListener("beforeinstallprompt", function (olay) {
  olay.preventDefault(); // Tarayıcının kendi bandı yerine kendi düğmemizi kullanırız
  kurulumIstegi = olay;
  document.dispatchEvent(new Event("kurulum-hazir"));
});

// Site ana ekrandan "uygulama" olarak mı açıldı?
function uygulamaOlarakAcikMi() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function iPhoneMu() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent);
}

function servisCalisaniniKaydet() {
  const guvenliBaglantiMi = window.location.protocol === "https:" || window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
  if ("serviceWorker" in navigator && guvenliBaglantiMi) {
    navigator.serviceWorker.register("sw.js").catch(function () {
      // Kayıt başarısız olsa da site normal çalışır
    });
  }
}


/* ---------- 9. Ekrana girerken beliren öğeler ----------
   Kartlar ve bölüm başlıkları ekrana girdiğinde çıkartma gibi hafif eğik gelip yerine oturur.
   Sınıf yalnızca JS çalışırsa eklenir; JS yoksa ya da "hareketi azalt" açıksa içerik normal görünür. */

const BELIREN_OGELER = ".bolum-basligi, .yan-yana > header, .rol-karti, .adim, .bilgi-listesi li, .ozellik-izgara > li, .form-kutusu, .surum-tablosu";

function belirmeAnimasyonunuKur() {
  const hareketAzMi = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (hareketAzMi || !("IntersectionObserver" in window)) {
    return;
  }
  const gozcu = new IntersectionObserver(function (girdiler) {
    girdiler.forEach(function (girdi) {
      if (girdi.isIntersecting) {
        girdi.target.classList.add("gorundu");
        gozcu.unobserve(girdi.target); // Her öğe yalnızca bir kez belirir
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll(BELIREN_OGELER).forEach(function (oge) {
    // Aynı kaptaki kardeşler sırayla gelsin: her birine biraz daha gecikme
    const sira = Array.prototype.indexOf.call(oge.parentElement.children, oge);
    oge.style.setProperty("--gecikme", Math.min(sira, 5) * 90 + "ms");
    oge.classList.add("beliren");
    // Belirme bitince sınıflar kalkar; kartın kendi üzerine gelme hareketi gecikmesiz çalışsın
    oge.addEventListener("transitionend", function (olay) {
      if (olay.target === oge && olay.propertyName === "transform" && oge.classList.contains("gorundu")) {
        oge.classList.remove("beliren", "gorundu");
      }
    });
    gozcu.observe(oge);
  });
}



/* ---------- 10. Sayfanın altında gezen kedi ve köpek ----------
   Alt bandın üst kenarında köpek soldan sağa, kedi sağdan sola yürür. Yalnızca süstür
   (aria-hidden); ama fareyle üstlerine tıklanınca başlarının üstünde bir kalp çıkar.
   Çizimler aşağıdaki şekil listelerinden createElementNS ile üretilir (HTML metni kullanılmaz). */

const SVG_ADRESI = "http://www.w3.org/2000/svg";

// SVG öğeleri createElement ile değil createElementNS ile oluşturulur
function svgOgesi(etiketAdi, nitelikler) {
  const oge = document.createElementNS(SVG_ADRESI, etiketAdi);
  Object.keys(nitelikler).forEach(function (ad) {
    oge.setAttribute(ad, nitelikler[ad]);
  });
  return oge;
}

// Her hayvan, sağa bakan yan görünüşüyle [etiket, nitelikler, (iç şekiller)] listesidir.
// Büyük kafalı, iri gözlü "yavru" çizimler. "bacak" sınıfı adım atar, "kuyruk" grubu sallanır;
// kuyruk iki kat çizilir (kalın koyu çizgi üstüne ince kürk rengi) ki kenarı olsun.
const HAYVAN_SEKILLERI = {
  // Kangal yavrusu: krem kürk, siyah maske ve kulak, kıvrık kuyruk, mercan tasma
  kopek: [
    ["g", { class: "kuyruk" }, [
      ["path", { class: "kuyruk__cizgi", d: "M24 36c-9 0-14-7-11-15 2-5 8-5 8 0" }],
      ["path", { class: "kuyruk__ic", d: "M24 36c-9 0-14-7-11-15 2-5 8-5 8 0" }]
    ]],
    ["rect", { class: "bacak bacak--arka", x: 24, y: 43, width: 10, height: 15, rx: 5 }],
    ["rect", { class: "bacak bacak--on", x: 50, y: 43, width: 10, height: 15, rx: 5 }],
    ["ellipse", { class: "govde", cx: 42, cy: 39, rx: 22, ry: 12 }],
    ["rect", { class: "bacak", x: 33, y: 43, width: 10, height: 15, rx: 5 }],
    ["rect", { class: "bacak bacak--ikinci", x: 59, y: 43, width: 10, height: 15, rx: 5 }],
    ["circle", { class: "govde", cx: 74, cy: 25, r: 18 }],
    ["path", { class: "tasma", d: "M58.5 33.5q8 8.5 19.5 6.5" }],
    ["circle", { class: "kunye", cx: 67.5, cy: 42, r: 2.8 }],
    ["ellipse", { class: "maske", cx: 88, cy: 31, rx: 9.5, ry: 7.5 }],
    ["ellipse", { class: "kulak", cx: 65, cy: 24, rx: 6.5, ry: 11.5, transform: "rotate(14 65 24)" }],
    ["ellipse", { class: "yanak", cx: 77, cy: 33, rx: 3.6, ry: 2.2 }],
    ["circle", { class: "goz", cx: 80, cy: 21, r: 4 }],
    ["circle", { class: "parlak", cx: 81.5, cy: 19.4, r: 1.5 }],
    ["ellipse", { class: "burun", cx: 96, cy: 27.5, rx: 3.3, ry: 2.6 }],
    ["path", { class: "dil", d: "M89.5 36.5q1.8 5 4 0Z" }],
    ["path", { class: "cizgi", d: "M87 36q3.5 2.5 7.5-.5" }]
  ],
  // Turuncu tekir: çizgili kürk, beyaz ağız, pembe iç kulak, bıyıklar
  kedi: [
    ["g", { class: "kuyruk kuyruk--kedi" }, [
      ["path", { class: "kuyruk__cizgi", d: "M25 40c-12-1-16-12-10-24 2-4 6-3 5 1" }],
      ["path", { class: "kuyruk__ic", d: "M25 40c-12-1-16-12-10-24 2-4 6-3 5 1" }]
    ]],
    ["rect", { class: "bacak bacak--arka", x: 27, y: 46, width: 8, height: 12, rx: 4 }],
    ["rect", { class: "bacak bacak--on", x: 50, y: 46, width: 8, height: 12, rx: 4 }],
    ["ellipse", { class: "govde", cx: 42, cy: 42, rx: 20, ry: 10.5 }],
    ["path", { class: "desen", d: "M35 33v5M41 32v6M47 33v5" }],
    ["rect", { class: "bacak", x: 35, y: 46, width: 8, height: 12, rx: 4 }],
    ["rect", { class: "bacak bacak--ikinci", x: 58, y: 46, width: 8, height: 12, rx: 4 }],
    ["path", { class: "govde", d: "M59 24 59.5 5 72 15Z" }],
    ["path", { class: "govde", d: "M76 15 87 5 87.5 24Z" }],
    ["path", { class: "ic-kulak", d: "M62 18 62.3 10 68 15Z" }],
    ["path", { class: "ic-kulak", d: "M79 14.5 84.5 10 84.6 18Z" }],
    ["circle", { class: "govde", cx: 73, cy: 30, r: 16 }],
    ["path", { class: "desen", d: "M69 15.5v5M73 15v5.5M77 15.5v5" }],
    ["ellipse", { class: "maske", cx: 84, cy: 35.5, rx: 6.5, ry: 5 }],
    ["ellipse", { class: "yanak", cx: 76, cy: 36, rx: 3.2, ry: 1.9 }],
    ["ellipse", { class: "goz", cx: 79, cy: 27.5, rx: 3.6, ry: 4.3 }],
    ["circle", { class: "parlak", cx: 80.3, cy: 25.7, r: 1.4 }],
    ["path", { class: "burun burun--kedi", d: "M85.5 31.5h4.5l-2.25 2.6Z" }],
    ["path", { class: "cizgi", d: "M85 36q1.4 1.8 2.75 0q1.4 1.8 2.75 0" }],
    ["path", { class: "biyik", d: "M91 34.5l9-2.5M91 37l9 .5" }]
  ]
};

function hayvanCiz(tur) {
  const svg = svgOgesi("svg", { viewBox: "0 0 104 62", focusable: "false" });
  sekilleriEkle(svg, HAYVAN_SEKILLERI[tur]);
  const hayvan = ogeOlustur("span", "gezen gezen--" + tur);
  hayvan.appendChild(svg);
  // Tıklanınca kalp: sınıf eklenir, animasyon bitince kaldırılır ki tekrar tıklanabilsin
  hayvan.addEventListener("click", function () {
    hayvan.classList.remove("sevildi");
    void hayvan.offsetWidth; // tarayıcıya sınıfın kalktığını fark ettirir; animasyon baştan başlar
    hayvan.classList.add("sevildi");
  });
  return hayvan;
}

function gezenHayvanlariEkle() {
  const altBant = document.querySelector(".alt-bant");
  if (!altBant || hareketAzMi()) {
    return;
  }
  const gezinti = ogeOlustur("div", "gezinti");
  gezinti.setAttribute("aria-hidden", "true");
  gezinti.appendChild(hayvanCiz("kopek"));
  gezinti.appendChild(hayvanCiz("kedi"));
  altBant.prepend(gezinti);
}


/* ---------- 11. Hareketli ikonlar ----------
   HTML'de <span class="hikon" data-ikon="siringa"></span> yazılır; çizim buradan üretilir.
   Böylece aynı ikon birçok sayfada tek yerden kullanılır. "hareket" sınıflı parça,
   ikon ekrana ilk girdiğinde iki kez, kartın üzerine gelindiğinde ise sürekli oynar
   (hareketler style.css'teki "Hareketli ikonlar" bölümünde). Bütün ikonlar 48×48'lik ızgarada. */

const IKON_SEKILLERI = {
  karne: [
    ["rect", { x: 10, y: 6, width: 28, height: 36, rx: 4 }],
    ["path", { d: "M16 6v36" }],
    ["path", { class: "dolgu dolgu--pembe hareket hareket--atis", d: "M28 31s-7-4.2-7-8.6a3.6 3.6 0 0 1 7-1.6 3.6 3.6 0 0 1 7 1.6c0 4.4-7 8.6-7 8.6Z" }]
  ],
  siringa: [
    ["rect", { class: "dolgu dolgu--acik", x: 12, y: 18, width: 22, height: 12, rx: 2 }],
    ["rect", { class: "dolgu dolgu--pembe hareket hareket--sivi", x: 14, y: 20, width: 18, height: 8, rx: 1 }],
    ["path", { d: "M34 24h10M18 18v3M24 18v3M30 18v3" }],
    ["path", { class: "hareket hareket--piston", d: "M4 16v16M4 24h8" }]
  ],
  takvim: [
    ["rect", { x: 6, y: 10, width: 36, height: 32, rx: 4 }],
    ["path", { d: "M6 18h36M16 6v8M32 6v8" }],
    ["rect", { class: "dolgu dolgu--limon hareket hareket--yaprak", x: 13, y: 23, width: 22, height: 14, rx: 2 }],
    ["path", { class: "hareket hareket--yaprak", d: "m19 30 3.5 3 7-7" }]
  ],
  ucak: [
    ["path", { class: "iz", d: "M4 42c5-1 9-4 11-9" }],
    ["path", { class: "dolgu dolgu--acik hareket hareket--suzul", d: "M6 22 42 8 32 40 22 28Z M22 28 42 8" }]
  ],
  grafik: [
    ["path", { d: "M8 8v32h32" }],
    ["polyline", { class: "hareket hareket--ciz", points: "13,33 20,26 27,29 37,15", pathLength: "1" }],
    ["circle", { class: "dolgu dolgu--mercan hareket hareket--atis", cx: 37, cy: 15, r: 3.5 }]
  ],
  pati: [
    ["g", { class: "hareket hareket--salla" }, [
      ["ellipse", { class: "dolgu dolgu--mercan", cx: 24, cy: 31, rx: 8.5, ry: 7.5 }],
      ["circle", { class: "dolgu dolgu--mercan", cx: 13, cy: 21, r: 3.8 }],
      ["circle", { class: "dolgu dolgu--mercan", cx: 20, cy: 14, r: 3.8 }],
      ["circle", { class: "dolgu dolgu--mercan", cx: 28, cy: 14, r: 3.8 }],
      ["circle", { class: "dolgu dolgu--mercan", cx: 35, cy: 21, r: 3.8 }]
    ]]
  ],
  buyutec: [
    ["g", { class: "hareket hareket--tara" }, [
      ["circle", { class: "dolgu dolgu--acik", cx: 20, cy: 20, r: 11 }],
      ["path", { d: "M28 28l12 12M14 17a7 7 0 0 1 5-4" }]
    ]]
  ],
  gunes: [
    ["circle", { class: "dolgu dolgu--limon", cx: 24, cy: 24, r: 8 }],
    ["path", { class: "hareket hareket--don", d: "M24 4v6M24 38v6M4 24h6M38 24h6M9.9 9.9l4.2 4.2M33.9 33.9l4.2 4.2M9.9 38.1l4.2-4.2M33.9 14.1l4.2-4.2" }]
  ],
  mama: [
    ["circle", { class: "dolgu dolgu--mercan hareket hareket--dus", cx: 19, cy: 22, r: 2.6 }],
    ["circle", { class: "dolgu dolgu--mercan hareket hareket--dus hareket--gec", cx: 27, cy: 20, r: 2.6 }],
    ["path", { class: "dolgu dolgu--acik", d: "M6 28h36l-4 12H10Z" }],
    ["path", { d: "M14 10c2 2 2 4 0 6M24 8c2 2 2 4 0 6" }]
  ],
  ev: [
    ["path", { d: "M7 22 24 8l17 14v18H7Z" }],
    ["path", { class: "dolgu dolgu--pembe hareket hareket--atis", d: "M24 35s-6-3.6-6-7.4a3.1 3.1 0 0 1 6-1.4 3.1 3.1 0 0 1 6 1.4c0 3.8-6 7.4-6 7.4Z" }]
  ],
  yedek: [
    ["path", { d: "M8 30v10h32V30" }],
    ["path", { class: "hareket hareket--zipla", d: "M24 6v20M16 18l8 8 8-8" }]
  ]
};

// [etiket, nitelikler, (varsa) iç parçalar] listesini SVG öğelerine çevirir
function sekilleriEkle(kap, sekiller) {
  sekiller.forEach(function (sekil) {
    const oge = svgOgesi(sekil[0], sekil[1]);
    if (sekil[2]) {
      sekilleriEkle(oge, sekil[2]);
    }
    kap.appendChild(oge);
  });
}

function ikonlariCiz() {
  const ikonlar = document.querySelectorAll(".hikon[data-ikon]");
  // İkon ekrana ilk girdiğinde "oynat" sınıfı alır; hareketi bir kez gösterip durur
  const gozcu = "IntersectionObserver" in window ? new IntersectionObserver(function (girdiler) {
    girdiler.forEach(function (girdi) {
      if (girdi.isIntersecting) {
        girdi.target.classList.add("oynat");
        gozcu.unobserve(girdi.target);
      }
    });
  }, { threshold: 0.6 }) : null;

  ikonlar.forEach(function (kap) {
    const sekiller = IKON_SEKILLERI[kap.dataset.ikon];
    if (!sekiller) {
      return;
    }
    kap.setAttribute("aria-hidden", "true");
    const svg = svgOgesi("svg", { viewBox: "0 0 48 48", focusable: "false" });
    sekilleriEkle(svg, sekiller);
    kap.replaceChildren(svg);
    if (gozcu) {
      gozcu.observe(kap);
    }
  });
}


/* ---------- 12. Uçan martı ve kutlama yağmuru ----------
   İkisi de yalnızca süstür: ekran okuyucudan gizlenir (aria-hidden) ve
   "hareketi azalt" ayarı açıksa hiç eklenmez. Hareketler style.css'te. */

function hareketAzMi() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Sayfanın üst kısmından ara sıra bir martı geçer; tıklanınca "Ak ak!" der
function martiyiEkle() {
  if (hareketAzMi()) {
    return;
  }
  const gokyuzu = ogeOlustur("div", "gokyuzu");
  gokyuzu.setAttribute("aria-hidden", "true");
  const marti = ogeOlustur("span", "marti");
  const svg = svgOgesi("svg", { viewBox: "0 0 66 46", focusable: "false" });
  // Tombul yavru martı: beyaz gövde, gri kanatlar, sarı gaga, iri göz ve pembe yanak
  sekilleriEkle(svg, [
    ["path", { class: "marti__kanat marti__kanat--arka", d: "M32 22C27 11 19 6 8 5c4 5 7 12 12 19Z" }],
    ["path", { class: "marti__kuyruk", d: "M13 28 2 24l3 9Z" }],
    ["ellipse", { class: "marti__govde", cx: 30, cy: 28, rx: 19, ry: 12.5 }],
    ["circle", { class: "marti__govde", cx: 46, cy: 19, r: 11 }],
    ["path", { class: "marti__gaga", d: "M55.5 18.5 64 21l-8.5 3.2Z" }],
    ["ellipse", { class: "marti__yanak", cx: 48.5, cy: 24, rx: 2.8, ry: 1.7 }],
    ["circle", { class: "marti__goz", cx: 50, cy: 17, r: 2.4 }],
    ["circle", { class: "marti__parlak", cx: 50.9, cy: 16.1, r: 0.9 }],
    ["path", { class: "marti__ayak", d: "M27 40v3.5M33 40v3.5" }],
    ["path", { class: "marti__kanat", d: "M38 25C35 13 27 6 14 3c3 7 6 16 12 24Z" }]
  ]);
  marti.appendChild(svg);
  marti.addEventListener("click", function () {
    marti.classList.remove("otuyor");
    void marti.offsetWidth; // animasyonu baştan başlatır
    marti.classList.add("otuyor");
  });
  gokyuzu.appendChild(marti);
  document.body.appendChild(gokyuzu);
}

// Kayıt veya hayvan eklenince ekranın ortasından pati, kalp ve kemikler saçılır
function kutla() {
  if (hareketAzMi()) {
    return;
  }
  const kutlama = ogeOlustur("div", "kutlama");
  kutlama.setAttribute("aria-hidden", "true");
  const turler = ["pati", "kalp", "kemik"];
  for (let i = 0; i < 12; i++) {
    const parca = ogeOlustur("span", "kutlama__parca kutlama__parca--" + turler[i % 3]);
    // Her parça çember üzerinde farklı bir yöne, biraz rastgele uzaklığa uçar
    const aci = (i / 12) * 2 * Math.PI;
    const uzaklik = 110 + Math.random() * 90;
    parca.style.setProperty("--x", Math.round(Math.cos(aci) * uzaklik) + "px");
    parca.style.setProperty("--y", Math.round(Math.sin(aci) * uzaklik) + "px");
    parca.style.setProperty("--don", Math.round(Math.random() * 360 - 180) + "deg");
    kutlama.appendChild(parca);
  }
  document.body.appendChild(kutlama);
  setTimeout(function () {
    kutlama.remove();
  }, 1300);
}


/* ---------- 13. Her girişte değişen fotoğraf ----------
   Ana sayfadaki ve iletişim sayfasındaki büyük fotoğraf (HTML'de data-degisen-foto)
   her girişte listeden başka bir fotoğrafla değişir. Son gösterilen sıra localStorage'da
   tutulur; böylece arka arkaya aynı fotoğraf gelmez. Ana sayfadaki örnek karne kartı da
   fotoğraftaki hayvana göre (ad, tür, kediye/köpeğe özgü karma aşı) yeniden yazılır.
   "konum": fotoğraf kutuya kırpıldığında hayvanın yüzünün görünür kalacağı nokta. */

const DEGISEN_FOTOGRAFLAR = [
  { dosya: "ana-kahraman", konum: "66% 50%", tur: "kedi", ad: "Duman", altBaslik: "Tekir kedi · 2 yaş",
    alt: "İstanbul Balat'ta rengârenk evlerin önünde, park etmiş bir arabanın kaputunda oturan tekir-beyaz kedi" },
  { dosya: "iletisim-kahraman", konum: "50% 50%", tur: "kopek", ad: "Paşa", altBaslik: "Kangal · 4 yaş",
    alt: "Ankara'da yoncalı çimenlerin üzerinde uzanmış, kara maskeli iri bir Kangal köpeği" },
  { dosya: "kahraman-istanbul-kedi", konum: "45% 35%", tur: "kedi", ad: "Tarçın", altBaslik: "Üç renkli kedi · 3 yaş",
    alt: "İstanbul'da beyaz ahşap bir köşkün önündeki kırmızı bankta oturan, başını çevirip objektife bakan üç renkli kedi" },
  { dosya: "kahraman-istanbul-tekir", konum: "56% 45%", tur: "kedi", ad: "Zeytin", altBaslik: "Tekir kedi · 5 yaş",
    alt: "İstanbul'da yeşil bir bahçenin önünde, tuğla duvarın üstüne kıvrılıp gözlerini kısarak dinlenen tekir-beyaz kedi" },
  { dosya: "kahraman-rumelifeneri-kopek", konum: "52% 60%", tur: "kopek", ad: "Fındık", altBaslik: "Melez köpek · 3 yaş",
    alt: "İstanbul Rumelifeneri'nde deniz kıyısındaki bir tepede oturup objektife bakan kahverengi sokak köpeği" },
  { dosya: "kahraman-ankara-kopek", konum: "62% 40%", tur: "kopek", ad: "Karamel", altBaslik: "Melez köpek · 4 yaş",
    alt: "Ankara'da ODTÜ ormanında, güneşli toprağın üstünde tasmasıyla oturup yana bakan açık kahverengi köpek" }
];

function degisenFotografiSec() {
  const resimler = document.querySelectorAll("img[data-degisen-foto]");
  if (resimler.length === 0) {
    return;
  }
  // Bir önceki sıra dışındaki sıralardan rastgele biri seçilir
  const onceki = depoOku("sonFoto", -1, "number");
  let sira;
  if (onceki < 0 || onceki >= DEGISEN_FOTOGRAFLAR.length) {
    sira = Math.floor(Math.random() * DEGISEN_FOTOGRAFLAR.length);
  } else {
    sira = Math.floor(Math.random() * (DEGISEN_FOTOGRAFLAR.length - 1));
    if (sira >= onceki) {
      sira += 1;
    }
  }
  depoYaz("sonFoto", sira);

  const foto = DEGISEN_FOTOGRAFLAR[sira];
  const yol = "img/fotograflar/" + foto.dosya;
  resimler.forEach(function (resim) {
    resim.srcset = yol + "-800.webp 800w, " + yol + ".webp 1600w";
    resim.src = yol + ".webp";
    resim.alt = foto.alt;
    resim.style.setProperty("--foto-konum", foto.konum);
  });

  // Ana sayfadaki örnek karne kartı fotoğraftaki hayvana uyar
  const karneAdi = document.getElementById("ornek-karne-ad");
  if (karneAdi) {
    karneAdi.textContent = foto.ad;
    document.getElementById("ornek-karne-tur").textContent = foto.altBaslik;
    document.getElementById("ornek-karne-karma").textContent = foto.tur === "kedi" ? "Karma aşı (FVRCP)" : "Karma aşı (DHPPi/L)";
  }
}


bildirimAlaniniHazirla();
pencereleriKur();
menuyuKur();
temaDugmesiniKur();
panelBaglantisiniAyarla();
kayitliKlinikRenginiUygula();
servisCalisaniniKaydet();
belirmeAnimasyonunuKur();
gezenHayvanlariEkle();
ikonlariCiz();
martiyiEkle();
degisenFotografiSec();
