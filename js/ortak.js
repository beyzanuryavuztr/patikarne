/* ortak.js
   Bütün sayfalarda çalışan ortak kodlar:
   1. localStorage yardımcıları
   2. Öğe oluşturma ve metin araçları
   3. Tarih araçları
   4. Bildirim, yükleniyor ve hata kutuları
   5. Menü, tema düğmesi ve "Panelim" bağlantısı
   Sayfaya özel dosyalar (anasayfa.js, rehber.js ...) bu dosyadan SONRA yüklenir
   ve buradaki fonksiyonları kullanır. */

const DEPO_ONEKI = "patikarne:";
const CANLI_SITE = "https://beyzanuryavuztr.github.io/patikarne/";


/* ---------- 1. localStorage yardımcıları ----------
   Her anahtarın başına "patikarne:" eklenir; değerler JSON olarak saklanır. */

function depoOku(anahtar, varsayilanDeger) {
  try {
    const hamDeger = localStorage.getItem(DEPO_ONEKI + anahtar);
    if (hamDeger === null) {
      return varsayilanDeger;
    }
    return JSON.parse(hamDeger);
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


/* ---------- 4. Bildirim, yükleniyor ve hata kutuları ---------- */

// Ekranın altında birkaç saniye görünen kısa mesaj
function bildirimGoster(mesaj, tur) {
  let alan = document.querySelector(".bildirim-alani");
  if (!alan) {
    alan = ogeOlustur("div", "bildirim-alani");
    alan.setAttribute("role", "status");
    alan.setAttribute("aria-live", "polite");
    document.body.appendChild(alan);
  }
  const bildirim = ogeOlustur("p", "bildirim", mesaj);
  if (tur === "hata") {
    bildirim.classList.add("bildirim--hata");
  }
  alan.appendChild(bildirim);
  setTimeout(function () {
    bildirim.remove();
  }, 4500);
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


/* ---------- 5. Menü, tema düğmesi ve "Panelim" bağlantısı ---------- */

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

// Rol seçilmişse "Panelim" bağlantısı doğrudan o panele gider
function panelBaglantisiniAyarla() {
  const rol = depoOku("rol", null);
  const baglantilar = document.querySelectorAll("[data-panel-linki]");
  baglantilar.forEach(function (baglanti) {
    if (rol === "sahip") {
      baglanti.href = "sahip.html";
    } else if (rol === "veteriner") {
      baglanti.href = "veteriner.html";
    }
  });
}

menuyuKur();
temaDugmesiniKur();
panelBaglantisiniAyarla();
