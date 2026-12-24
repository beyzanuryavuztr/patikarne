/* veteriner.js
   Klinik paneli (veteriner.html):
   1. Veriler: örnek hastalar data/demo-hastalar.json dosyasından fetch ile gelir
      (tarihler bugüne göre hesaplanır); sahiplerden gelen karneler localStorage'dadır.
   2. Hatırlatma listesi: 7 gün içinde gelen ve geciken uygulamalar, WhatsApp mesajıyla.
   2b. Bu ayın özeti: bekleyen uygulama, gönderilen hatırlatma, geri dönen hasta.
   2c. Hatırlatmaları sırayla gönderme (toplu akış) ve düzenlenebilir mesaj şablonu.
   3. Hasta listesi: arama ve tür filtresi.
   4. Kayıt gönderme: muayenede yapılan işlem bir bağlantıya dönüştürülüp sahibe gönderilir.
   5. Klinik ayarları: ad, WhatsApp numarası ve kurumsal renk (kontrast kontrolüyle).
   5b. Müşteri daveti: kliniğe özel bağlantı ve QR'lı tezgâh afişi.
   5c. Excel/CSV'den hasta içe aktarma (önizlemeli).
   6. Paylaşılan karneyi bağlantıdan açma. */

const TUR_ADLARI = { kedi: "Kedi", kopek: "Köpek" };

let ornekHastalar = [];        // demo-hastalar.json'dan
let ornekRandevular = [];
let ornekVerilerYuklendi = false;
const hastaFiltresi = { arama: "", tur: "hepsi" };
let islemYapilanHastaId = null;

const hatirlatmaListesi = document.getElementById("hatirlatma-listesi");
const hastaListesi = document.getElementById("hasta-listesi");


/* ---------- 1. Veriler ---------- */

function klinikBilgisi() {
  return depoOku("klinik", { ad: "", tel: "", renk: "" });
}

function klinikAdi() {
  return klinikBilgisi().ad || "Kliniğimiz";
}

// JSON'daki göreli tarihleri (gunOnce, sonrakiGun) bugüne göre gerçek tarihe çevirir
function ornekHastayiDonustur(ham) {
  const bugun = bugunMetni();
  const kayitlar = ham.kayitlar.map(function (k) {
    return kayitTemizle({
      id: k.id, hayvanId: ham.id, tip: k.tip, baslik: k.baslik,
      tarih: gunEkle(bugun, -k.gunOnce),
      sonrakiTarih: k.sonrakiGun === null ? null : gunEkle(bugun, k.sonrakiGun),
      kg: k.kg, not: k.not, kaynak: "klinik"
    });
  }).filter(Boolean);
  return {
    id: ham.id, ad: ham.ad, tur: ham.tur, irk: ham.irk, cinsiyet: ham.cinsiyet,
    dogumTarihi: ayEkle(bugun, -ham.yasAy), alerjiler: ham.alerjiler || "",
    sahipAd: ham.sahipAd, sahipTel: "", kaynak: "ornek", kayitlar: kayitlar
  };
}

// Sahipten gelen karneler (karne.html "Hasta listeme ekle" ile kaydeder)
function paylasilanHastalar() {
  return depoOku("hastalar", []).map(function (ham) {
    const hayvan = hayvanTemizle(ham);
    if (!hayvan) {
      return null;
    }
    const kayitlar = (Array.isArray(ham.kayitlar) ? ham.kayitlar : []).map(kayitTemizle).filter(Boolean);
    return {
      id: hayvan.id, ad: hayvan.ad, tur: hayvan.tur, irk: hayvan.irk, cinsiyet: hayvan.cinsiyet,
      dogumTarihi: hayvan.dogumTarihi, alerjiler: hayvan.alerjiler,
      sahipAd: metinAl(ham.sahipAd, 60), sahipTel: telefonuDuzenle(ham.sahipTel || ""),
      kaynak: ham.kaynak === "aktarim" ? "aktarim" : "paylasim", kayitlar: kayitlar
    };
  }).filter(Boolean);
}

// Klinikte eklenen ve sahibe gönderilen kayıtlar (hangi hastaya ait olduğu hayvanId'de)
function klinikEkKayitlari() {
  return depoOku("klinikKayitlari", []).map(kayitTemizle).filter(Boolean);
}

// Ekranda gösterilecek bütün hastalar: örnekler (gizlenmediyse) + paylaşılanlar + klinik kayıtları
function tumHastalar() {
  const ornekGizliMi = depoOku("ornekHastalarGizli", false);
  const liste = (ornekGizliMi ? [] : ornekHastalar).concat(paylasilanHastalar());
  const ekKayitlar = klinikEkKayitlari();
  return liste.map(function (hasta) {
    const buHastaninEkleri = ekKayitlar.filter(function (kayit) {
      return kayit.hayvanId === hasta.id;
    });
    return Object.assign({}, hasta, { kayitlar: hasta.kayitlar.concat(buHastaninEkleri) });
  });
}

async function ornekVerileriYukle() {
  yukleniyorGoster(hatirlatmaListesi, 3);
  yukleniyorGoster(hastaListesi, 2);
  try {
    const yanit = await fetch("data/demo-hastalar.json", zamanAsimi());
    if (!yanit.ok) {
      throw new Error("Sunucu yanıtı: " + yanit.status);
    }
    const veri = await yanit.json();
    ornekHastalar = veri.hastalar.map(ornekHastayiDonustur);
    ornekRandevular = veri.randevular;
    ornekVerilerYuklendi = true;
    paneliCiz();
  } catch (hata) {
    // Örnekler gelmese de paylaşılan hastalar gösterilebilir
    ornekVerilerYuklendi = false;
    paneliCiz();
    hataKutusuGoster(hatirlatmaListesi, "Örnek hasta verileri alınamadı. Bağlantınızı kontrol edip tekrar deneyin.", ornekVerileriYukle);
  }
}


/* ---------- 2. Hatırlatma listesi ---------- */

// Klinik ayarlarında mesaj yazılmamışsa kullanılan şablon
const VARSAYILAN_MESAJ = "Merhaba {sahip}, {klinik} olarak hatırlatmak isteriz: {hayvan} için {uygulama} tarihi {tarih}. Size uygun bir gün ve saati bu mesajı yanıtlayarak bildirebilirsiniz.";

// Şablondaki {sahip}, {hayvan}, {uygulama}, {tarih}, {klinik} alanlarını doldurur
function hatirlatmaMesaji(hasta, kayit) {
  const sablon = klinikBilgisi().mesaj || VARSAYILAN_MESAJ;
  const gecikti = gunFarki(kayit.sonrakiTarih) < 0;
  const degerler = {
    sahip: hasta.sahipAd ? hasta.sahipAd.split(" ")[0] : "",
    klinik: klinikAdi(),
    hayvan: hasta.ad,
    // Yalnızca ilk harf küçülür: "Karma aşı (DHPPi/L)" → "karma aşı (DHPPi/L)"
    uygulama: kayit.baslik.charAt(0).toLocaleLowerCase("tr") + kayit.baslik.slice(1),
    tarih: tarihGoster(kayit.sonrakiTarih) + (gecikti ? " (tarih geçti)" : "")
  };
  let metin = sablon;
  Object.keys(degerler).forEach(function (alan) {
    metin = metin.split("{" + alan + "}").join(degerler[alan]);
  });
  // Sahip adı boşsa "Merhaba ," gibi kalıntıları temizle
  return metin.replace(/ +,/g, ",").replace(/ {2,}/g, " ").trim();
}

function hatirlatmaOgesiOlustur(oge) {
  const hasta = oge.hasta;
  const kayit = oge.kayit;
  const kart = ogeOlustur("article", "yaklasan hatirlatma");

  const tarih = tarihAyristir(kayit.sonrakiTarih);
  const tarihBlogu = ogeOlustur("div", "tarih-blogu");
  tarihBlogu.setAttribute("aria-hidden", "true");
  tarihBlogu.appendChild(ogeOlustur("span", "tarih-blogu__gun", String(tarih.getDate())));
  tarihBlogu.appendChild(ogeOlustur("span", "tarih-blogu__ay", tarih.toLocaleDateString("tr-TR", { month: "short" })));
  kart.appendChild(tarihBlogu);

  const govde = ogeOlustur("div", "yaklasan__govde");
  govde.appendChild(ogeOlustur("h3", "yaklasan__baslik", hasta.ad + " · " + kayit.baslik));
  const bilgi = ogeOlustur("p", "yaklasan__bilgi", (hasta.sahipAd || "Sahip bilgisi yok") + " · " + TUR_ADLARI[hasta.tur] + " ");
  const kalanGun = gunFarki(kayit.sonrakiTarih);
  let durumMetni = kalanGun + " gün sonra";
  let durumSinifi = "orta";
  if (kalanGun < 0) {
    durumMetni = Math.abs(kalanGun) + " gün gecikti";
    durumSinifi = "yuksek";
  } else if (kalanGun === 0) {
    durumMetni = "Bugün";
  }
  bilgi.appendChild(ogeOlustur("span", "rozet rozet--" + durumSinifi, durumMetni));
  govde.appendChild(bilgi);
  kart.appendChild(govde);

  const whatsapp = ogeOlustur("a", "dugme dugme--ikincil hatirlatma__dugme", "WhatsApp hatırlatması");
  whatsapp.href = whatsappLinki(hasta.sahipTel, hatirlatmaMesaji(hasta, kayit));
  whatsapp.target = "_blank";
  whatsapp.rel = "noopener";
  whatsapp.setAttribute("aria-label", hasta.ad + " için WhatsApp hatırlatması gönder (yeni sekmede açılır)");
  whatsapp.addEventListener("click", function () {
    hatirlatmaKaydet(hasta, kayit);
    whatsapp.textContent = "Hatırlatıldı · tekrar gönder";
  });
  const onceki = sonHatirlatma(kayit.id);
  if (onceki) {
    whatsapp.textContent = "Hatırlatıldı · tekrar gönder";
    bilgi.appendChild(ogeOlustur("span", "rozet rozet--dusuk", "Hatırlatıldı: " + tarihGoster(onceki.tarih)));
  }
  kart.appendChild(whatsapp);
  return kart;
}

// Her hastanın en son kayıtlarına bakılır; 30 güne kadar geciken ve 7 gün içinde gelenler alınır
function hatirlatmaOgeleriniBul(hastalar) {
  const ogeler = [];
  hastalar.forEach(function (hasta) {
    yaklasanKayitlariBul(hasta.kayitlar).forEach(function (kayit) {
      const kalanGun = gunFarki(kayit.sonrakiTarih);
      if (kalanGun >= -30 && kalanGun <= 7) {
        ogeler.push({ hasta: hasta, kayit: kayit });
      }
    });
  });
  ogeler.sort(function (a, b) {
    return a.kayit.sonrakiTarih.localeCompare(b.kayit.sonrakiTarih);
  });
  return ogeler;
}

// Son 7 günde hatırlatılmamış olanlar (sırayla gönderim için)
function gonderilecekHatirlatmalar(hastalar) {
  return hatirlatmaOgeleriniBul(hastalar).filter(function (oge) {
    const onceki = sonHatirlatma(oge.kayit.id);
    return !onceki || gunFarki(onceki.tarih) < -7;
  });
}

function hatirlatmalariCiz(hastalar) {
  const ogeler = hatirlatmaOgeleriniBul(hastalar);
  hatirlatmaListesi.setAttribute("aria-busy", "false");

  // "Sırayla gönder" düğmesi: gönderilecek hatırlatma sayısıyla
  const siraDugmesi = document.getElementById("sira-baslat");
  const gonderilecekSayisi = gonderilecekHatirlatmalar(hastalar).length;
  siraDugmesi.hidden = gonderilecekSayisi === 0;
  siraDugmesi.textContent = "Sırayla gönder (" + gonderilecekSayisi + ")";

  if (ogeler.length === 0) {
    const bos = ogeOlustur("div", "bos-durum");
    bos.appendChild(ogeOlustur("p", "bos-durum__baslik", "Bu hafta hatırlatılacak uygulama yok"));
    bos.appendChild(ogeOlustur("p", null, "Sahiplerden gelen karnelerdeki sonraki tarihler yaklaştıkça burada görünür."));
    hatirlatmaListesi.replaceChildren(bos);
    return;
  }
  const kartlar = ogeler.map(hatirlatmaOgesiOlustur);
  const telefonsuzVarMi = ogeler.some(function (oge) {
    return !oge.hasta.sahipTel;
  });
  if (telefonsuzVarMi) {
    kartlar.unshift(ogeOlustur("p", "kucuk-metin ikincil-metin", "Telefon numarası olmayan hastalarda WhatsApp, mesajı göndereceğiniz kişiyi seçmenizi ister."));
  }
  hatirlatmaListesi.replaceChildren(...kartlar);
}


/* ---------- 2b. Bu ayın özeti (bekleyen uygulama → hatırlatma → geri dönüş) ----------
   WhatsApp hatırlatmasına tıklanınca kayıt tutulur. Aynı hastaya sonraki 45 gün içinde
   kayıt gönderilirse hasta "geri döndü" sayılır. */

function hatirlatmaGecmisi() {
  return depoOku("hatirlatmaGecmisi", []);
}

function hatirlatmaKaydet(hasta, kayit) {
  const gecmis = hatirlatmaGecmisi();
  gecmis.push({ id: kimlikUret(), hastaId: hasta.id, kayitId: kayit.id, tarih: bugunMetni(), geriDonus: false });
  depoYaz("hatirlatmaGecmisi", gecmis.slice(-500));
  istatistikleriCiz();
}

// Kayıt gönderilen hasta, son 45 günde hatırlatılmışsa "geri döndü" olarak işaretlenir
function geriDonusuIsaretle(hastaId) {
  const sinir = gunEkle(bugunMetni(), -45);
  const gecmis = hatirlatmaGecmisi().map(function (h) {
    if (h.hastaId === hastaId && !h.geriDonus && h.tarih >= sinir) {
      h.geriDonus = true;
    }
    return h;
  });
  depoYaz("hatirlatmaGecmisi", gecmis);
}

function sonHatirlatma(kayitId) {
  const gecmis = hatirlatmaGecmisi().filter(function (h) {
    return h.kayitId === kayitId;
  });
  return gecmis.length > 0 ? gecmis[gecmis.length - 1] : null;
}

function istatistikKutusu(deger, etiket, vurguluMu) {
  const kutu = ogeOlustur("div", "istatistik" + (vurguluMu ? " istatistik--vurgulu" : ""));
  const degerOgesi = ogeOlustur("p", "istatistik__deger", deger);
  kutu.appendChild(degerOgesi);
  sayarakGoster(degerOgesi);
  kutu.appendChild(ogeOlustur("p", "istatistik__etiket", etiket));
  return kutu;
}

function istatistikleriCiz() {
  const ayBasi = bugunMetni().slice(0, 8) + "01";
  const buAy = hatirlatmaGecmisi().filter(function (h) {
    return h.tarih >= ayBasi;
  });
  const not = document.getElementById("istatistik-not");
  const bekleyenUygulama = hatirlatmaOgeleriniBul(tumHastalar()).length;

  let gonderilen = buAy.length;
  let donen = buAy.filter(function (h) {
    return h.geriDonus;
  }).length;
  // Hiç hatırlatma yokken örnek hastalar gösteriliyorsa, nasıl görüneceği örnek rakamlarla gösterilir
  const ornekMi = gonderilen === 0 && ornekVerilerYuklendi && !depoOku("ornekHastalarGizli", false);
  if (ornekMi) {
    gonderilen = 18;
    donen = 11;
    not.textContent = "Örnek rakamlar. WhatsApp hatırlatması gönderdikçe gerçek rakamlarınız görünür.";
  } else {
    not.textContent = "Hatırlatılan hasta 45 gün içinde kliniğe gelirse \"geri döndü\" sayılır.";
  }
  const oran = gonderilen > 0 ? Math.round(donen / gonderilen * 100) : 0;

  document.getElementById("istatistikler").replaceChildren(
    istatistikKutusu(String(bekleyenUygulama), "uygulama bekliyor (7 gün içinde veya geciken)", true),
    istatistikKutusu(String(gonderilen), "hatırlatma gönderildi"),
    istatistikKutusu(String(donen), "hasta geri döndü"),
    istatistikKutusu("%" + oran, "dönüş oranı")
  );
}


/* ---------- 2c. Hatırlatmaları sırayla gönderme ----------
   Hekim her hastayı tek tek aramak yerine sırayla ilerler: mesajı görür, isterse düzenler,
   WhatsApp'ta açar ve pencere kendiliğinden sıradaki hastaya geçer. */

const siraPenceresi = document.getElementById("sira-penceresi");
const siraMesaji = document.getElementById("sira-mesaj");
const siraGonder = document.getElementById("sira-gonder");
const siraDurumu = { ogeler: [], sira: 0, gonderilen: 0, atlanan: 0 };

function siradakiniGoster() {
  const toplam = siraDurumu.ogeler.length;
  const cubuk = document.getElementById("sira-cubugu");
  cubuk.max = toplam;
  cubuk.value = siraDurumu.sira;

  if (siraDurumu.sira >= toplam) {
    document.getElementById("sira-icerik").hidden = true;
    document.getElementById("sira-son").hidden = false;
    document.getElementById("sira-ilerleme").textContent = "Tamamlandı";
    document.getElementById("sira-sonuc").textContent =
      siraDurumu.gonderilen + " hatırlatma gönderildi" + (siraDurumu.atlanan > 0 ? ", " + siraDurumu.atlanan + " atlandı." : ".");
    paneliCiz();
    return;
  }

  const oge = siraDurumu.ogeler[siraDurumu.sira];
  const kalanGun = gunFarki(oge.kayit.sonrakiTarih);
  const durum = kalanGun < 0 ? Math.abs(kalanGun) + " gün gecikti" : (kalanGun === 0 ? "bugün" : kalanGun + " gün sonra");
  document.getElementById("sira-ilerleme").textContent = (siraDurumu.sira + 1) + " / " + toplam;
  document.getElementById("sira-hasta").textContent = oge.hasta.ad + " · " + oge.kayit.baslik;
  document.getElementById("sira-bilgi").textContent =
    (oge.hasta.sahipAd || "Sahip bilgisi yok") + " · " + tarihGoster(oge.kayit.sonrakiTarih) + " (" + durum + ")" +
    (oge.hasta.sahipTel ? "" : " · telefon yok: WhatsApp kişi seçmenizi ister");
  siraMesaji.value = hatirlatmaMesaji(oge.hasta, oge.kayit);
  siraBaglantisiniGuncelle();
}

function siraBaglantisiniGuncelle() {
  const oge = siraDurumu.ogeler[siraDurumu.sira];
  if (oge) {
    siraGonder.href = whatsappLinki(oge.hasta.sahipTel, siraMesaji.value);
  }
}

function sirayiBaslat() {
  siraDurumu.ogeler = gonderilecekHatirlatmalar(tumHastalar());
  siraDurumu.sira = 0;
  siraDurumu.gonderilen = 0;
  siraDurumu.atlanan = 0;
  document.getElementById("sira-icerik").hidden = false;
  document.getElementById("sira-son").hidden = true;
  siradakiniGoster();
  siraPenceresi.showModal();
}

document.getElementById("sira-baslat").addEventListener("click", sirayiBaslat);

// Mesaj düzenlendikçe WhatsApp bağlantısı güncellenir
siraMesaji.addEventListener("input", siraBaglantisiniGuncelle);

// WhatsApp yeni sekmede açılır; kayıt tutulur ve pencere sıradakine geçer
siraGonder.addEventListener("click", function () {
  const oge = siraDurumu.ogeler[siraDurumu.sira];
  hatirlatmaKaydet(oge.hasta, oge.kayit);
  siraDurumu.gonderilen++;
  siraDurumu.sira++;
  setTimeout(siradakiniGoster, 0); // Bağlantı açıldıktan sonra içerik değişsin
});

document.getElementById("sira-atla").addEventListener("click", function () {
  siraDurumu.atlanan++;
  siraDurumu.sira++;
  siradakiniGoster();
});

siraPenceresi.addEventListener("click", function (olay) {
  if (olay.target === siraPenceresi || olay.target.closest("[data-pencere-kapat]")) {
    siraPenceresi.close();
  }
});

// Pencere nasıl kapanırsa kapansın (Escape dahil) liste güncellenir
siraPenceresi.addEventListener("close", paneliCiz);

/* ---------- 3. Hasta listesi ve randevular ---------- */

function hastaEslesiyorMu(hasta) {
  if (hastaFiltresi.tur !== "hepsi" && hasta.tur !== hastaFiltresi.tur) {
    return false;
  }
  const aranacakMetin = aramaMetni(hasta.ad + " " + hasta.sahipAd + " " + hasta.irk);
  return aranacakMetin.indexOf(hastaFiltresi.arama) !== -1;
}

function hastaKartiOlustur(hasta) {
  const kart = ogeOlustur("article", "hasta-karti");
  const ust = ogeOlustur("div", "hasta-karti__ust");
  ust.appendChild(ogeOlustur("p", "irk-karti__tur", TUR_ADLARI[hasta.tur]));
  const kaynakAdlari = { paylasim: "Paylaşılan karne", aktarim: "Aktarıldı", ornek: "Örnek" };
  ust.appendChild(ogeOlustur("span", "rozet", kaynakAdlari[hasta.kaynak]));
  kart.appendChild(ust);
  kart.appendChild(ogeOlustur("h3", "hasta-karti__ad", hasta.ad));
  kart.appendChild(ogeOlustur("p", "hasta-karti__bilgi", [hasta.irk, hasta.sahipAd ? "Sahibi: " + hasta.sahipAd : ""].filter(Boolean).join(" · ")));
  if (hasta.alerjiler) {
    kart.appendChild(ogeOlustur("p", "hasta-karti__uyari", "Alerji: " + hasta.alerjiler));
  }

  const sonKayitlar = hasta.kayitlar.slice().sort(function (a, b) {
    return b.tarih.localeCompare(a.tarih);
  });
  if (sonKayitlar.length > 0) {
    kart.appendChild(ogeOlustur("p", "hasta-karti__son", "Son işlem: " + sonKayitlar[0].baslik + " · " + tarihGoster(sonKayitlar[0].tarih)));
  }

  const dugme = ogeOlustur("button", "dugme dugme--sade hasta-karti__dugme", "Kayıt gönder");
  dugme.type = "button";
  dugme.dataset.hastaId = hasta.id;
  dugme.setAttribute("aria-label", hasta.ad + " için kayıt gönder");
  kart.appendChild(dugme);
  return kart;
}

function hastalariCiz(hastalar) {
  const sonucSayisi = document.getElementById("hasta-sonuc-sayisi");
  hastaListesi.setAttribute("aria-busy", "false");

  if (hastalar.length === 0) {
    const bos = ogeOlustur("div", "bos-durum");
    bos.appendChild(ogeOlustur("p", "bos-durum__baslik", "Henüz hasta yok"));
    bos.appendChild(ogeOlustur("p", null, "Sahipler karnelerini paylaştığında, bağlantıyı açıp \"Hasta listeme ekle\" dediğiniz hastalar burada görünür."));
    hastaListesi.replaceChildren(bos);
    sonucSayisi.textContent = "";
    return;
  }
  const eslesenler = hastalar.filter(hastaEslesiyorMu).sort(function (a, b) {
    return a.ad.localeCompare(b.ad, "tr");
  });
  if (eslesenler.length === 0) {
    const bos = ogeOlustur("div", "bos-durum");
    bos.appendChild(ogeOlustur("p", "bos-durum__baslik", "Eşleşen hasta yok"));
    hastaListesi.replaceChildren(bos);
    sonucSayisi.textContent = "Sonuç yok.";
    return;
  }
  hastaListesi.replaceChildren(...eslesenler.map(hastaKartiOlustur));
  sonucSayisi.textContent = hastalar.length + " hastadan " + eslesenler.length + " tanesi gösteriliyor.";
}

function randevulariCiz(hastalar) {
  const liste = document.getElementById("randevu-listesi");
  const ornekGizliMi = depoOku("ornekHastalarGizli", false);
  const randevular = ornekGizliMi ? [] : ornekRandevular.slice().sort(function (a, b) {
    return a.saat.localeCompare(b.saat);
  });

  if (randevular.length === 0) {
    liste.replaceChildren(ogeOlustur("li", "ikincil-metin", "Bugün için randevu yok."));
    return;
  }
  const ogeler = randevular.map(function (randevu) {
    const hasta = hastalar.find(function (h) {
      return h.id === randevu.hastaId;
    });
    const oge = ogeOlustur("li", "randevu");
    oge.appendChild(ogeOlustur("span", "randevu__saat", randevu.saat));
    const bilgi = ogeOlustur("span", "randevu__bilgi");
    bilgi.appendChild(ogeOlustur("strong", null, hasta ? hasta.ad : "Hasta"));
    bilgi.appendChild(ogeOlustur("span", null, metinAl(randevu.neden, 80)));
    oge.appendChild(bilgi);
    return oge;
  });
  liste.replaceChildren(...ogeler);
}

function paneliCiz() {
  const hastalar = tumHastalar();
  const ornekGizliMi = depoOku("ornekHastalarGizli", false);
  document.getElementById("demo-seridi").hidden = ornekGizliMi || !ornekVerilerYuklendi;
  document.getElementById("demo-geri-seridi").hidden = !ornekGizliMi;
  istatistikleriCiz();
  hatirlatmalariCiz(hastalar);
  hastalariCiz(hastalar);
  randevulariCiz(hastalar);
}

document.getElementById("hasta-arama").addEventListener("input", function (olay) {
  hastaFiltresi.arama = aramaMetni(olay.target.value);
  hastalariCiz(tumHastalar());
});

document.getElementById("hasta-filtresi").addEventListener("click", function (olay) {
  const cip = olay.target.closest(".cip");
  if (!cip) {
    return;
  }
  hastaFiltresi.tur = cip.dataset.tur;
  document.querySelectorAll("#hasta-filtresi .cip").forEach(function (digerCip) {
    const seciliMi = digerCip === cip;
    digerCip.classList.toggle("secili", seciliMi);
    digerCip.setAttribute("aria-pressed", String(seciliMi));
  });
  hastalariCiz(tumHastalar());
});

document.getElementById("demo-kaldir").addEventListener("click", function () {
  depoYaz("ornekHastalarGizli", true);
  paneliCiz();
  bildirimGoster("Örnek hastalar gizlendi.");
});

document.getElementById("demo-geri").addEventListener("click", function () {
  depoYaz("ornekHastalarGizli", false);
  paneliCiz();
});


/* ---------- 4. Kayıt gönderme ---------- */

const islemPenceresi = document.getElementById("islem-penceresi");
const islemFormu = document.getElementById("islem-formu");
const islemTipi = document.getElementById("islem-tip");

function islemFormunuTipeGoreAyarla() {
  const tartimMi = islemTipi.value === "tartim";
  document.getElementById("islem-kg-alani").hidden = !tartimMi;
  document.getElementById("islem-sonraki-alani").hidden = tartimMi;
  const baslik = document.getElementById("islem-baslik");
  if (tartimMi && baslik.value.trim() === "") {
    baslik.value = "Tartım";
  } else if (!tartimMi && baslik.value === "Tartım") {
    baslik.value = "";
  }
}

function islemPenceresiniAc(hasta) {
  islemYapilanHastaId = hasta.id;
  islemFormu.reset();
  formHatalariniTemizle(islemFormu);
  islemFormu.hidden = false;
  document.getElementById("islem-sonuc").hidden = true;
  document.getElementById("islem-penceresi-baslik").textContent = hasta.ad + " · kayıt gönder";
  document.getElementById("islem-penceresi-ozet").textContent =
    "Kayıt bir bağlantıya dönüştürülür; " + (hasta.sahipAd || "sahibi") + " bağlantıyı açınca karnesine ekler.";
  const tarihAlani = document.getElementById("islem-tarih");
  tarihAlani.max = bugunMetni();
  tarihAlani.value = bugunMetni();
  islemFormunuTipeGoreAyarla();
  islemPenceresi.showModal();
  islemTipi.focus();
}

islemFormu.addEventListener("submit", async function (olay) {
  olay.preventDefault();
  let ilkHataliAlan = formuDogrula(islemFormu);
  const alanlar = islemFormu.elements;
  const tartimMi = alanlar.tip.value === "tartim";
  const sonrakiTarih = tartimMi ? "" : alanlar.sonrakiTarih.value;
  if (sonrakiTarih !== "" && sonrakiTarih <= alanlar.tarih.value) {
    const sonrakiAlani = alanlar.sonrakiTarih;
    document.getElementById("islem-sonraki-hata").textContent = "Sonraki tarih, uygulama tarihinden sonra olmalı.";
    sonrakiAlani.closest(".alan").classList.add("alan--hatali");
    sonrakiAlani.setAttribute("aria-invalid", "true");
    if (ilkHataliAlan === null) {
      ilkHataliAlan = sonrakiAlani;
    }
  }
  if (ilkHataliAlan !== null) {
    ilkHataliAlan.focus();
    return;
  }

  const hasta = tumHastalar().find(function (h) {
    return h.id === islemYapilanHastaId;
  });
  const kayit = kayitTemizle({
    id: kimlikUret(), hayvanId: hasta.id, tip: alanlar.tip.value, baslik: alanlar.baslik.value,
    tarih: alanlar.tarih.value, sonrakiTarih: sonrakiTarih,
    kg: tartimMi ? alanlar.kg.value : null, not: alanlar.not.value,
    kaynak: "klinik", klinikAdi: klinikAdi()
  });

  // Kayıt klinikte de saklanır; hatırlatma listesi bu yeni tarihi de görür
  const ekKayitlar = depoOku("klinikKayitlari", []);
  ekKayitlar.push(kayit);
  if (!depoYaz("klinikKayitlari", ekKayitlar)) {
    bildirimGoster("Kaydedilemedi: tarayıcı hafızası dolu.", "hata");
    return;
  }
  // Hatırlatılan hasta geldiyse "geri döndü" sayılır (yalnızca kayıt başarıyla saklandıysa)
  geriDonusuIsaretle(hasta.id);

  // Bağlantı hazırlanırken düğme kilitlenir; çift tıklama aynı kaydı iki kez eklemesin
  const kaydetDugmesi = islemFormu.querySelector("[type=submit]");
  kaydetDugmesi.disabled = true;
  const klinik = { ad: klinikAdi(), tel: klinikBilgisi().tel };
  const baglanti = await paylasimLinkiOlustur(islemYukuOlustur(klinik, hasta, [kayit]));
  kaydetDugmesi.disabled = false;
  document.getElementById("islem-baglantisi").value = baglanti;
  const mesaj = "Merhaba" + (hasta.sahipAd ? " " + hasta.sahipAd.split(" ")[0] : "") + ", " + klinikAdi() + " olarak " +
    hasta.ad + " için bugün yaptığımız işlemi karnenize eklemek için bağlantıya dokunun: " + baglanti;
  document.getElementById("islem-whatsapp").href = whatsappLinki(hasta.sahipTel, mesaj);
  document.getElementById("islem-sonuc-bilgi").textContent = hasta.sahipTel
    ? "WhatsApp doğrudan sahibin numarasıyla açılır."
    : "Sahibin numarası kayıtlı değil; WhatsApp kişi seçmenizi ister.";
  islemFormu.hidden = true;
  document.getElementById("islem-sonuc").hidden = false;
  paneliCiz();
  bildirimGoster(kayit.baslik + " kaydedildi; bağlantı hazır.");
});

islemTipi.addEventListener("change", islemFormunuTipeGoreAyarla);

document.getElementById("islem-kopyala").addEventListener("click", async function () {
  const girdi = document.getElementById("islem-baglantisi");
  const sonuc = await panoyaKopyala(girdi.value);
  if (sonuc === "kopyalandi") {
    bildirimGoster("Bağlantı kopyalandı.");
  } else {
    girdi.focus();
    girdi.select();
    bildirimGoster("Bağlantıyı seçip kopyalayın.", "hata");
  }
});

// Hasta kartlarındaki "Kayıt gönder" düğmeleri (liste dinamik: tek dinleyici)
hastaListesi.addEventListener("click", function (olay) {
  const dugme = olay.target.closest("[data-hasta-id]");
  if (!dugme) {
    return;
  }
  const hasta = tumHastalar().find(function (h) {
    return h.id === dugme.dataset.hastaId;
  });
  if (hasta) {
    islemPenceresiniAc(hasta);
  }
});

islemPenceresi.addEventListener("click", function (olay) {
  if (olay.target === islemPenceresi || olay.target.closest("[data-pencere-kapat]")) {
    islemPenceresi.close();
  }
});


/* ---------- 5. Klinik ayarları ---------- */

const klinikFormu = document.getElementById("klinik-formu");
const renkGirdisi = document.getElementById("klinik-renk");
const ACIK_ZEMIN = "#fff6e9";
const VARSAYILAN_RENK = "#c4302a"; // Patikarne koyu mercan

// Seçilen rengin açık zemindeki okunabilirliğini kullanıcıya gösterir
function renkBilgisiniGuncelle() {
  const oran = kontrastOrani(renkGirdisi.value, ACIK_ZEMIN);
  const yeterliMi = oran >= 4.5;
  document.getElementById("klinik-renk-bilgi").textContent =
    "Kontrast " + oran.toFixed(1).replace(".", ",") + ":1 · " + (yeterliMi ? "metin için okunaklı" : "metin için yetersiz (en az 4,5:1)");
  return yeterliMi;
}

function klinikFormunuDoldur() {
  const klinik = klinikBilgisi();
  klinikFormu.elements.ad.value = klinik.ad || "";
  klinikFormu.elements.tel.value = klinik.tel || "";
  klinikFormu.elements.mesaj.value = klinik.mesaj || "";
  klinikFormu.elements.mesaj.placeholder = VARSAYILAN_MESAJ;
  renkGirdisi.value = klinik.renk || VARSAYILAN_RENK;
  document.getElementById("ayar-uyari").hidden = Boolean(klinik.ad);
  // Klinik adı yoksa ayarlar açık gelir; önce ad kaydedilmeli
  if (!klinik.ad) {
    document.getElementById("klinik-ayarlari").open = true;
  }
  renkBilgisiniGuncelle();
  basligiGuncelle();
  davetBolumunuCiz();
}

function basligiGuncelle() {
  const klinik = klinikBilgisi();
  document.getElementById("klinik-ust-baslik").textContent = klinik.ad ? klinik.ad : "Klinik paneli";
}

// Renk seçerken anında önizleme (okunaksız renk önizlemede de uygulanmaz)
renkGirdisi.addEventListener("input", function () {
  const yeterliMi = renkBilgisiniGuncelle();
  document.getElementById("klinik-renk-hata").textContent = "";
  renkGirdisi.closest(".alan").classList.remove("alan--hatali");
  if (yeterliMi) {
    klinikRenginiUygula(renkGirdisi.value);
  }
});

klinikFormu.addEventListener("submit", function (olay) {
  olay.preventDefault();
  let ilkHataliAlan = formuDogrula(klinikFormu);
  if (!renkBilgisiniGuncelle()) {
    document.getElementById("klinik-renk-hata").textContent = "Bu renk açık zeminde yeterince okunmuyor. Daha koyu bir ton seçin.";
    renkGirdisi.closest(".alan").classList.add("alan--hatali");
    if (ilkHataliAlan === null) {
      ilkHataliAlan = renkGirdisi;
    }
  }
  if (ilkHataliAlan !== null) {
    ilkHataliAlan.focus();
    return;
  }
  const klinik = {
    ad: klinikFormu.elements.ad.value.trim(),
    tel: klinikFormu.elements.tel.value.trim(),
    mesaj: metinAl(klinikFormu.elements.mesaj.value, 500),
    renk: renkGirdisi.value
  };
  depoYaz("klinik", klinik);
  // Klinik ayarlarını kaydeden kişi kliniktir: rol hatırlanır
  depoYaz("rol", "veteriner");
  panelBaglantisiniAyarla();
  klinikRenginiUygula(klinik.renk);
  davetBolumunuCiz();
  document.getElementById("ayar-uyari").hidden = true;
  basligiGuncelle();
  paneliCiz();
  bildirimGoster("Klinik ayarları kaydedildi.");
});

document.getElementById("renk-sifirla").addEventListener("click", function () {
  renkGirdisi.value = VARSAYILAN_RENK;
  renkBilgisiniGuncelle();
  const klinik = klinikBilgisi();
  klinik.renk = "";
  depoYaz("klinik", klinik);
  klinikRenginiUygula(null);
  bildirimGoster("Varsayılan renge dönüldü.");
});


/* ---------- 5b. Müşteri daveti ---------- */

function davetBolumunuCiz() {
  const klinik = klinikBilgisi();
  const icerik = document.getElementById("davet-icerik");
  if (!klinik.ad) {
    icerik.replaceChildren(ogeOlustur("p", "not-kutusu not-kutusu--uyari", "Davet bağlantınızı oluşturmak için önce Klinik ayarları bölümünden klinik adınızı kaydedin."));
    return;
  }
  const baglanti = klinikDavetLinki(klinik);
  const etiket = ogeOlustur("label", "alan__etiket", "Davet bağlantınız");
  etiket.htmlFor = "davet-baglantisi";
  const girdi = ogeOlustur("input", "alan__girdi davet-icerik__baglanti");
  girdi.id = "davet-baglantisi";
  girdi.type = "text";
  girdi.readOnly = true;
  girdi.value = baglanti;
  girdi.addEventListener("focus", function () {
    girdi.select();
  });

  const dugmeler = ogeOlustur("div", "dugme-grubu");
  const afis = ogeOlustur("a", "dugme dugme--birincil", "Tezgâh afişini yazdır");
  afis.href = "afis.html#klinik";
  const kopyala = ogeOlustur("button", "dugme dugme--ikincil", "Kopyala");
  kopyala.type = "button";
  kopyala.addEventListener("click", async function () {
    const sonuc = await panoyaKopyala(baglanti);
    if (sonuc === "kopyalandi") {
      bildirimGoster("Davet bağlantısı kopyalandı.");
    } else {
      girdi.focus();
      bildirimGoster("Bağlantıyı seçip kopyalayın.", "hata");
    }
  });
  const whatsapp = ogeOlustur("a", "dugme dugme--sade", "WhatsApp'ta paylaş");
  whatsapp.href = whatsappLinki("", klinik.ad + " olarak evcil dostlarınızın aşı karnesini artık telefonunuzda tutabilirsiniz. Ücretsiz katılmak için: " + baglanti);
  whatsapp.target = "_blank";
  whatsapp.rel = "noopener";
  dugmeler.append(afis, kopyala, whatsapp);
  icerik.replaceChildren(etiket, girdi, dugmeler);
}


/* ---------- 5c. Excel/CSV'den hasta içe aktarma ----------
   Dosya okunur, kopru.js'deki fonksiyonlarla ayrıştırılır, önce önizleme gösterilir;
   klinik onaylarsa hastalar "hastalar" listesine eklenir (aynı kimlik varsa güncellenir). */

const aktarimOnizleme = document.getElementById("aktarim-onizleme");
let bekleyenAktarim = null;

function aktarimHatasiGoster(mesaj) {
  const kutu = ogeOlustur("div", "hata-kutusu");
  kutu.setAttribute("role", "alert");
  kutu.appendChild(ogeOlustur("p", "hata-kutusu__baslik", "Dosya içe aktarılamadı"));
  kutu.appendChild(ogeOlustur("p", null, mesaj));
  aktarimOnizleme.replaceChildren(kutu);
}

async function aktarimDosyasiniOku(dosya) {
  bekleyenAktarim = null;
  if (dosya.size > 5 * 1024 * 1024) {
    aktarimHatasiGoster("Dosya 5 MB'tan büyük. Yalnızca gerekli sütunları içeren bir liste kaydedin.");
    return;
  }
  const metin = csvMetniniCoz(new Uint8Array(await dosya.arrayBuffer()));
  const satirlar = csvAyristir(metin);
  if (satirlar.length < 2) {
    aktarimHatasiGoster("Dosyada başlık satırından sonra veri bulunamadı.");
    return;
  }
  const sutunlar = csvSutunlariniBul(satirlar[0]);
  if (sutunlar.ad === undefined || sutunlar.tur === undefined) {
    aktarimHatasiGoster("\"Hasta adı\" ve \"Tür\" sütunları bulunamadı. Örnek şablondaki başlıkları kullanın.");
    return;
  }
  const sonuc = csvHastalariniOku(satirlar, sutunlar);
  if (sonuc.hastalar.length === 0) {
    aktarimHatasiGoster("Geçerli hasta satırı bulunamadı. Hasta adı ve türün (kedi/köpek) dolu olduğundan emin olun.");
    return;
  }
  bekleyenAktarim = sonuc;
  aktarimOnizlemesiniCiz(sonuc);
}

function aktarimOnizlemesiniCiz(sonuc) {
  const parcalar = [];
  parcalar.push(ogeOlustur("p", "aktarim-onizleme__ozet", sonuc.hastalar.length + " hasta, " + sonuc.kayitSayisi + " uygulama okundu."));
  if (sonuc.atlananlar.length > 0) {
    const atlananMetni = sonuc.atlananlar.slice(0, 4).map(function (atlanan) {
      return atlanan.satir + ". satır: " + atlanan.neden;
    }).join(" · ");
    const devami = sonuc.atlananlar.length > 4 ? " …" : "";
    parcalar.push(ogeOlustur("p", "kucuk-metin ikincil-metin", sonuc.atlananlar.length + " satır atlandı. " + atlananMetni + devami));
  }
  const liste = ogeOlustur("ul", "aktarim-onizleme__liste");
  sonuc.hastalar.slice(0, 5).forEach(function (hasta) {
    const yaklasan = yaklasanKayitlariBul(hasta.kayitlar)[0];
    const metin = hasta.ad + " (" + TUR_ADLARI[hasta.tur] + ")" +
      (hasta.sahipAd ? " · " + hasta.sahipAd : "") +
      (yaklasan ? " · sonraki: " + tarihGoster(yaklasan.sonrakiTarih) : "");
    liste.appendChild(ogeOlustur("li", null, metin));
  });
  parcalar.push(liste);
  if (sonuc.hastalar.length > 5) {
    parcalar.push(ogeOlustur("p", "kucuk-metin ikincil-metin", "ve " + (sonuc.hastalar.length - 5) + " hasta daha"));
  }
  const dugmeler = ogeOlustur("div", "dugme-grubu");
  const ekle = ogeOlustur("button", "dugme dugme--birincil", sonuc.hastalar.length + " hastayı ekle");
  ekle.type = "button";
  ekle.addEventListener("click", aktarimiTamamla);
  const vazgec = ogeOlustur("button", "dugme dugme--sade", "Vazgeç");
  vazgec.type = "button";
  vazgec.addEventListener("click", function () {
    bekleyenAktarim = null;
    aktarimOnizleme.replaceChildren();
  });
  dugmeler.append(ekle, vazgec);
  parcalar.push(dugmeler);
  aktarimOnizleme.replaceChildren(...parcalar);
}

function aktarimiTamamla() {
  if (!bekleyenAktarim) {
    return;
  }
  const hastalar = depoOku("hastalar", []);
  let yeniSayisi = 0;
  bekleyenAktarim.hastalar.forEach(function (gelen) {
    const mevcut = hastalar.find(function (h) {
      return h.id === gelen.id;
    });
    if (!mevcut) {
      hastalar.push(gelen);
      yeniSayisi++;
      return;
    }
    // Var olan hastanın bilgileri güncellenir, yeni uygulamaları eklenir
    const kimlikler = (mevcut.kayitlar || []).map(function (kayit) {
      return kayit.id;
    });
    mevcut.kayitlar = (mevcut.kayitlar || []).concat(gelen.kayitlar.filter(function (kayit) {
      return kimlikler.indexOf(kayit.id) === -1;
    }));
    mevcut.irk = gelen.irk || mevcut.irk;
    mevcut.sahipAd = gelen.sahipAd || mevcut.sahipAd;
  });
  if (!depoYaz("hastalar", hastalar)) {
    aktarimHatasiGoster("Tarayıcı hafızası dolu; daha kısa bir liste deneyin.");
    return;
  }
  const guncellenenSayisi = bekleyenAktarim.hastalar.length - yeniSayisi;
  bekleyenAktarim = null;
  const sonucMetni = yeniSayisi + " yeni hasta eklendi" + (guncellenenSayisi > 0 ? ", " + guncellenenSayisi + " hasta güncellendi." : ".");
  aktarimOnizleme.replaceChildren(ogeOlustur("p", "durum-var", sonucMetni));
  paneliCiz();
  bildirimGoster("Hasta listesi içe aktarıldı.");
}

document.getElementById("aktarim-dosyasi").addEventListener("change", function (olay) {
  const dosya = olay.target.files[0];
  olay.target.value = ""; // Aynı dosya tekrar seçilebilsin
  if (dosya) {
    aktarimDosyasiniOku(dosya).catch(function () {
      aktarimHatasiGoster("Dosya okunamadı. CSV biçiminde kaydedildiğinden emin olun.");
    });
  }
});

document.getElementById("sablon-indir").addEventListener("click", function () {
  dosyaIndir("patikarne-hasta-sablonu.csv", csvSablonu(), "text/csv;charset=utf-8");
});


/* ---------- 6. Paylaşılan karneyi bağlantıdan açma ---------- */

const karneAcFormu = document.getElementById("karne-ac-formu");

karneAcFormu.addEventListener("submit", function (olay) {
  olay.preventDefault();
  const ilkHataliAlan = formuDogrula(karneAcFormu);
  if (ilkHataliAlan !== null) {
    ilkHataliAlan.focus();
    return;
  }
  const baglanti = karneAcFormu.elements.baglanti.value.trim();
  // Yalnızca #veri= kısmı alınır ve bu sitedeki karne sayfasında açılır
  window.location.href = "karne.html" + baglanti.slice(baglanti.indexOf("#veri="));
});


/* ---------- Başlat ---------- */

// Klinik paneline doğrudan gelen kullanıcının rolü hatırlanır
if (depoOku("rol", null, "string") === null) {
  depoYaz("rol", "veteriner");
  panelBaglantisiniAyarla();
}

document.getElementById("bugun-metni").textContent = new Date().toLocaleDateString("tr-TR", {
  weekday: "long", day: "numeric", month: "long", year: "numeric"
});

canliDogrulamayiKur(islemFormu);
canliDogrulamayiKur(klinikFormu);
canliDogrulamayiKur(karneAcFormu);
klinikFormunuDoldur();
ornekVerileriYukle();
