/* rehber.js
   Rehber sayfası iki bölümden oluşur:
   1. Tehlikeli besinler: data/besinler.json fetch ile okunur, arama ve tür filtresi uygulanır.
   2. Irk rehberi: data/irklar.json listeyi verir; bir ırka tıklanınca açıklama ve
      fotoğraf Vikipedi'nin anahtarsız API'sinden (fetch + async/await) getirilir.
   Her iki bölümde de yükleniyor ve hata durumları ekranda gösterilir. */


/* ---------- Ortak: filtre durumu ve çip düğmeleri ---------- */

const besinDurumu = { tumu: [], kaynaklar: {}, arama: "", tur: "hepsi" };
const irkDurumu = { tumu: [], arama: "", tur: "hepsi" };

const TUR_ADLARI = { kedi: "Kedi", kopek: "Köpek" };
const RISK_ADLARI = { yuksek: "Yüksek risk", orta: "Orta risk", dusuk: "Düşük risk" };
const BOYUT_ADLARI = { kucuk: "Küçük", orta: "Orta boy", buyuk: "Büyük" };
const TUY_ADLARI = { kisa: "kısa tüylü", orta: "orta tüylü", uzun: "uzun tüylü", tuysuz: "tüysüz" };

// Çip grubundaki seçimi günceller: seçilen çip "secili" sınıfını alır
function cipSeciminiGuncelle(grup, secilenCip) {
  grup.querySelectorAll(".cip").forEach(function (cip) {
    const seciliMi = cip === secilenCip;
    cip.classList.toggle("secili", seciliMi);
    cip.setAttribute("aria-pressed", String(seciliMi));
  });
}

function cipGrubunuKur(grupSecici, durum, yenidenCiz) {
  const grup = document.querySelector(grupSecici);
  grup.addEventListener("click", function (olay) {
    const cip = olay.target.closest(".cip");
    if (!cip) {
      return;
    }
    durum.tur = cip.dataset.tur;
    cipSeciminiGuncelle(grup, cip);
    yenidenCiz();
  });
}

// Türlere göre okunur metin: ["kedi","kopek"] → "Kedi ve köpek için"
function turMetni(turler) {
  if (turler.length === 2) {
    return "Kedi ve köpek için";
  }
  return turler[0] === "kedi" ? "Kediler için" : "Köpekler için";
}


/* ---------- 1. Tehlikeli besinler ---------- */

const besinListesi = document.getElementById("besin-listesi");
const besinSonucSayisi = document.getElementById("besin-sonuc-sayisi");

async function besinleriYukle() {
  yukleniyorGoster(besinListesi, 3);
  besinSonucSayisi.textContent = "";
  try {
    const yanit = await fetch("data/besinler.json", zamanAsimi());
    if (!yanit.ok) {
      throw new Error("Sunucu yanıtı: " + yanit.status);
    }
    const veri = await yanit.json();
    besinDurumu.tumu = veri.besinler;
    veri.kaynaklar.forEach(function (kaynak) {
      besinDurumu.kaynaklar[kaynak.id] = kaynak;
    });
    kaynakNotunuYaz(veri);
    besinleriGoster();
  } catch (hata) {
    hataKutusuGoster(besinListesi, "Besin listesi şu anda alınamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.", besinleriYukle);
  }
}

function kaynakNotunuYaz(veri) {
  const not = document.getElementById("besin-kaynaklari");
  const adlar = veri.kaynaklar.map(function (kaynak) {
    return kaynak.ad;
  });
  not.textContent = "Kaynaklar: " + adlar.join("; ") + ". Son güncelleme: " + veri.guncelleme + ".";
}

function besinEslesiyorMu(besin) {
  if (besinDurumu.tur !== "hepsi" && besin.turler.indexOf(besinDurumu.tur) === -1) {
    return false;
  }
  if (besinDurumu.arama === "") {
    return true;
  }
  const aranacakMetin = aramaMetni(besin.ad + " " + besin.esAnlamlilar.join(" "));
  return aranacakMetin.indexOf(besinDurumu.arama) !== -1;
}

// Ayrıntılar (neden, belirtiler, kaynak) katlanır alanda durur; az sonuç varsa açık gelir
// Tek bir besin satırı: adına dokununca neden tehlikeli olduğu ve kaynağı açılır (<details>)
function besinSatiriOlustur(besin, acikMi) {
  const satir = ogeOlustur("li");
  const ayrinti = ogeOlustur("details", "besin-satiri besin-satiri--" + besin.risk);
  ayrinti.open = acikMi === true;

  const ozet = ogeOlustur("summary", "besin-satiri__ozet");
  const metin = ogeOlustur("span", "besin-satiri__metin");
  metin.appendChild(ogeOlustur("span", "besin-satiri__ad", besin.ad));
  metin.appendChild(ogeOlustur("span", "besin-satiri__tur", turMetni(besin.turler)));
  ozet.appendChild(metin);
  ayrinti.appendChild(ozet);

  const icerik = ogeOlustur("div", "besin-satiri__icerik");
  const tanimListesi = ogeOlustur("dl");
  tanimListesi.appendChild(ogeOlustur("dt", null, "Neden tehlikeli"));
  tanimListesi.appendChild(ogeOlustur("dd", null, besin.neden));
  tanimListesi.appendChild(ogeOlustur("dt", null, "Olası belirtiler"));
  tanimListesi.appendChild(ogeOlustur("dd", null, besin.belirtiler));
  icerik.appendChild(tanimListesi);

  const kaynak = besinDurumu.kaynaklar[besin.kaynak];
  if (kaynak && guvenliAdresMi(kaynak.url)) {
    const kaynakSatiri = ogeOlustur("p", "besin-satiri__kaynak", "Kaynak: ");
    const link = ogeOlustur("a", null, kaynak.ad);
    link.href = kaynak.url;
    link.rel = "noopener";
    kaynakSatiri.appendChild(link);
    icerik.appendChild(kaynakSatiri);
  }
  ayrinti.appendChild(icerik);
  satir.appendChild(ayrinti);
  return satir;
}

// Besinler risk düzeyine göre üç grupta gösterilir: önce yüksek, sonra orta, en son düşük risk
function besinGrubuOlustur(risk, besinler, acikMi) {
  const grup = ogeOlustur("section", "besin-grubu");
  const baslik = ogeOlustur("h3", "besin-grubu__baslik");
  baslik.appendChild(ogeOlustur("span", "rozet rozet--" + risk, RISK_ADLARI[risk]));
  baslik.appendChild(ogeOlustur("span", "besin-grubu__sayi", besinler.length + " besin"));
  grup.appendChild(baslik);

  const liste = ogeOlustur("ul", "besin-grubu__liste");
  besinler.forEach(function (besin) {
    liste.appendChild(besinSatiriOlustur(besin, acikMi));
  });
  grup.appendChild(liste);
  return grup;
}

function besinleriGoster() {
  const eslesenler = besinDurumu.tumu.filter(besinEslesiyorMu);
  besinListesi.setAttribute("aria-busy", "false");

  if (eslesenler.length === 0) {
    const bos = ogeOlustur("div", "bos-durum");
    bos.appendChild(ogeOlustur("p", "bos-durum__baslik", "Bu aramayla eşleşen bir besin bulunamadı."));
    bos.appendChild(ogeOlustur("p", null, "Listede olmaması o besinin güvenli olduğu anlamına gelmez. Emin değilseniz veterinerinize danışın."));
    besinListesi.replaceChildren(bos);
    besinSonucSayisi.textContent = "Sonuç yok.";
    return;
  }

  const azSonucMu = eslesenler.length <= 3; // Az sonuç varsa ayrıntılar açık gelir
  const gruplar = [];
  ["yuksek", "orta", "dusuk"].forEach(function (risk) {
    const gruptakiler = eslesenler.filter(function (besin) {
      return besin.risk === risk;
    });
    if (gruptakiler.length > 0) {
      gruplar.push(besinGrubuOlustur(risk, gruptakiler, azSonucMu));
    }
  });
  besinListesi.replaceChildren(...gruplar);
  besinSonucSayisi.textContent = besinDurumu.tumu.length + " besinden " + eslesenler.length + " tanesi gösteriliyor.";
}

document.getElementById("besin-arama").addEventListener("input", function (olay) {
  besinDurumu.arama = aramaMetni(olay.target.value);
  besinleriGoster();
});

cipGrubunuKur('[data-filtre="besin"]', besinDurumu, besinleriGoster);


/* ---------- 2. Irk rehberi ---------- */

const irkListesi = document.getElementById("irk-listesi");
const irkSonucSayisi = document.getElementById("irk-sonuc-sayisi");
const irkPenceresi = document.getElementById("irk-penceresi");
const irkPenceresiIcerik = document.getElementById("irk-penceresi-icerik");

async function irklariYukle() {
  yukleniyorGoster(irkListesi, 4);
  irkSonucSayisi.textContent = "";
  try {
    const yanit = await fetch("data/irklar.json", zamanAsimi());
    if (!yanit.ok) {
      throw new Error("Sunucu yanıtı: " + yanit.status);
    }
    const veri = await yanit.json();
    irkDurumu.tumu = veri.irklar;
    irklariGoster();
  } catch (hata) {
    hataKutusuGoster(irkListesi, "Irk listesi şu anda alınamadı. Tekrar deneyin.", irklariYukle);
  }
}

function irkEslesiyorMu(irk) {
  if (irkDurumu.tur !== "hepsi" && irk.tur !== irkDurumu.tur) {
    return false;
  }
  return aramaMetni(irk.ad + " " + irk.koken).indexOf(irkDurumu.arama) !== -1;
}

function irkOzeti(irk) {
  return TUR_ADLARI[irk.tur] + " · " + BOYUT_ADLARI[irk.boyut] + ", " + TUY_ADLARI[irk.tuy] + " · Köken: " + irk.koken;
}

function irkKartiOlustur(irk) {
  const kart = ogeOlustur("article", "irk-karti");
  kart.appendChild(ogeOlustur("p", "irk-karti__tur", TUR_ADLARI[irk.tur]));
  kart.appendChild(ogeOlustur("h3", "irk-karti__ad", irk.ad));
  kart.appendChild(ogeOlustur("p", "irk-karti__ozellik", BOYUT_ADLARI[irk.boyut] + ", " + TUY_ADLARI[irk.tuy] + " · " + irk.koken));
  kart.appendChild(ogeOlustur("p", "irk-karti__not", irk.not));

  const dugme = ogeOlustur("button", "dugme dugme--sade irk-karti__dugme", "Ayrıntılar");
  dugme.type = "button";
  dugme.setAttribute("aria-label", irk.ad + " hakkında ayrıntılar");
  dugme.addEventListener("click", function () {
    irkPenceresiniAc(irk);
  });
  kart.appendChild(dugme);
  return kart;
}

function irklariGoster() {
  const eslesenler = irkDurumu.tumu.filter(irkEslesiyorMu);
  irkListesi.setAttribute("aria-busy", "false");

  if (eslesenler.length === 0) {
    const bos = ogeOlustur("div", "bos-durum");
    bos.appendChild(ogeOlustur("p", "bos-durum__baslik", "Bu aramayla eşleşen bir ırk yok."));
    bos.appendChild(ogeOlustur("p", null, "Listede Türkiye'de sık görülen 32 ırk bulunuyor. Melez hayvanlar için ırk seçmeniz gerekmez."));
    irkListesi.replaceChildren(bos);
    irkSonucSayisi.textContent = "Sonuç yok.";
    return;
  }

  const kartlar = eslesenler.map(irkKartiOlustur);
  irkListesi.replaceChildren(...kartlar);
  irkSonucSayisi.textContent = irkDurumu.tumu.length + " ırktan " + eslesenler.length + " tanesi gösteriliyor.";
}

// Vikipedi özetini getirir. Aynı ırk ikinci kez açılırsa sessionStorage'daki kopya kullanılır.
async function vikipediOzetiGetir(dil, baslik) {
  const onbellekAnahtari = "patikarne:vikipedi:" + dil + ":" + baslik;
  try {
    const kayitli = sessionStorage.getItem(onbellekAnahtari);
    if (kayitli) {
      return JSON.parse(kayitli);
    }
  } catch (hata) {
    // Önbellek kullanılamıyorsa doğrudan istek atılır
  }

  const guvenliDil = dil === "en" ? "en" : "tr";
  const adres = "https://" + guvenliDil + ".wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(baslik.replace(/ /g, "_"));
  const yanit = await fetch(adres, zamanAsimi());
  if (!yanit.ok) {
    throw new Error("Vikipedi yanıtı: " + yanit.status);
  }
  const veri = await yanit.json();

  // Yalnızca ihtiyaç duyulan alanlar saklanır
  const ozet = {
    metin: typeof veri.extract === "string" ? veri.extract.trim() : "",
    gorsel: veri.thumbnail && guvenliAdresMi(veri.thumbnail.source) ? veri.thumbnail.source : "",
    sayfa: veri.content_urls && veri.content_urls.desktop ? veri.content_urls.desktop.page : ""
  };
  try {
    sessionStorage.setItem(onbellekAnahtari, JSON.stringify(ozet));
  } catch (hata) {
    // Önbelleğe yazılamazsa sorun değil
  }
  return ozet;
}

// Açılan son pencerenin numarası: pencere kapatılıp başka ırk açılırsa, önceki ırkın
// geç gelen Vikipedi yanıtı yeni pencereye yazılmaz
let irkIstegiNo = 0;

async function irkPenceresiniAc(irk) {
  const istekNo = ++irkIstegiNo;
  document.getElementById("irk-penceresi-baslik").textContent = irk.ad;
  document.getElementById("irk-penceresi-ozet").textContent = irkOzeti(irk);
  yukleniyorGoster(irkPenceresiIcerik, 2);
  if (!irkPenceresi.open) {
    irkPenceresi.showModal();
  }

  try {
    const ozet = await vikipediOzetiGetir(irk.wiki.dil, irk.wiki.baslik);
    if (istekNo === irkIstegiNo) {
      irkAyrintisiniGoster(irk, ozet);
    }
  } catch (hata) {
    if (istekNo !== irkIstegiNo) {
      return;
    }
    hataKutusuGoster(irkPenceresiIcerik, "Vikipedi'ye şu anda ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.", function () {
      irkPenceresiniAc(irk);
    });
  }
}

function irkAyrintisiniGoster(irk, ozet) {
  const parcalar = [];

  if (ozet.gorsel) {
    const resim = ogeOlustur("img", "pencere__foto");
    resim.src = ozet.gorsel;
    resim.alt = irk.ad + " ırkından bir " + (irk.tur === "kedi" ? "kedi" : "köpek") + " (Vikipedi görseli)";
    resim.loading = "lazy";
    parcalar.push(resim);
  }

  parcalar.push(ogeOlustur("p", null, ozet.metin || irk.not));

  if (irk.wiki.dil === "en") {
    parcalar.push(ogeOlustur("p", "kucuk-metin ikincil-metin", "Bu ırk için Türkçe Vikipedi maddesi bulunmadığından İngilizce özet gösteriliyor."));
  }

  parcalar.push(ogeOlustur("p", "not-kutusu", "Irk özellikleri genel eğilimlerdir. Hayvanınızın bakımı ve sağlığı için veterinerinize danışın."));

  if (guvenliAdresMi(ozet.sayfa)) {
    const kaynak = ogeOlustur("p", "kucuk-metin ikincil-metin", "Metin ve görsel: ");
    const link = ogeOlustur("a", null, "Vikipedi maddesi");
    link.href = ozet.sayfa;
    link.rel = "noopener";
    kaynak.appendChild(link);
    kaynak.appendChild(document.createTextNode(" (metin CC BY-SA 4.0; görsel lisansı Wikimedia Commons sayfasında belirtilir)."));
    parcalar.push(kaynak);
  }

  irkPenceresiIcerik.replaceChildren(...parcalar);
  irkPenceresiIcerik.setAttribute("aria-busy", "false");
}

document.getElementById("irk-arama").addEventListener("input", function (olay) {
  irkDurumu.arama = aramaMetni(olay.target.value);
  irklariGoster();
});

cipGrubunuKur('[data-filtre="irk"]', irkDurumu, irklariGoster);

document.getElementById("irk-penceresi-kapat").addEventListener("click", function () {
  irkPenceresi.close();
});

// Pencerenin dışındaki karartılmış alana tıklanınca kapat
irkPenceresi.addEventListener("click", function (olay) {
  if (olay.target === irkPenceresi) {
    irkPenceresi.close();
  }
});


/* ---------- Başlat ---------- */

besinleriYukle();
irklariYukle();
