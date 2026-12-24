/* sahip.js
   Hayvan sahibi paneli (sahip.html):
   1. Veriler ve yardımcılar: hayvanlar ve kayıtlar localStorage'da tutulur.
   2. Ekranı çizme: hayvan seçici, hayvan kartı, yaklaşan tarihler, karne listesi.
   3. Sekmeler
   4. Kayıt ekleme formu
   5. Hayvan ekleme / düzenleme penceresi (fotoğraf küçültme dahil)
   5b. Mama takibi ve kilo grafiği (SVG)
   5c. Yürüyüş havası (Open-Meteo API, yalnızca köpekler)
   6. Veterinerle paylaşma (bağlantı ve WhatsApp)
   6b. Kliniğim (davet bağlantısı), bakıcı notu, kayıp ilanı, uygulama kurulumu
   7. Örnek veriler, yedekleme ve silme
   Ekrana yazılan her kullanıcı girdisi textContent ile yazılır. */


/* ---------- 1. Veriler ve yardımcılar ---------- */

// Her kayıt türünün görünen adı ve "Uygulama adı" alanı için öneriler
const TIP_BILGILERI = {
  asi: { ad: "Aşı", oneriler: ["Kuduz aşısı", "Karma aşı (DHPPi/L)", "Karma aşı (FVRCP)", "Lösemi aşısı (FeLV)", "Bordetella aşısı", "Lyme aşısı"] },
  parazit: { ad: "Parazit", oneriler: ["İç parazit uygulaması", "Dış parazit uygulaması", "İç ve dış parazit uygulaması"] },
  ilac: { ad: "İlaç", oneriler: ["Antibiyotik tedavisi", "Göz damlası", "Kulak damlası", "Cilt tedavisi"] },
  ziyaret: { ad: "Muayene", oneriler: ["Genel muayene", "Kontrol muayenesi", "Diş kontrolü", "Kan tahlili", "Kısırlaştırma operasyonu"] },
  tartim: { ad: "Tartım", oneriler: ["Tartım"] }
};

// Depodan okunan veri de temizlenir (elle bozulmuş kayıtlar ekranı bozmasın)
let hayvanlar = depoOku("hayvanlar", []).map(hayvanTemizle).filter(Boolean);
let kayitlar = depoOku("kayitlar", []).map(kayitTemizle).filter(Boolean);
let seciliHayvanId = depoOku("seciliHayvan", null, "string");

let duzenlenenHayvanId = null; // null ise pencere yeni hayvan eklemek için açılmıştır
let secilenFoto = null;        // pencerede seçilen fotoğrafın küçültülmüş hâli
const karneFiltresi = { arama: "", tip: "hepsi" };

// Değişiklikleri kaydeder. Hafıza doluysa false döner ve kullanıcıyı uyarır.
function verileriKaydet() {
  const basariliMi = depoYaz("hayvanlar", hayvanlar) && depoYaz("kayitlar", kayitlar);
  if (!basariliMi) {
    bildirimGoster("Kaydedilemedi: tarayıcı hafızası dolu. Fotoğrafı kaldırmayı ya da yedek alıp eski kayıtları silmeyi deneyin.", "hata");
  }
  return basariliMi;
}

function seciliHayvan() {
  return hayvanlar.find(function (hayvan) {
    return hayvan.id === seciliHayvanId;
  });
}

function hayvaninKayitlari(hayvanId) {
  return kayitlar.filter(function (kayit) {
    return kayit.hayvanId === hayvanId;
  });
}

// Yeniden eskiye sıralama için karşılaştırma ("YYYY-AA-GG" metinleri alfabetik sıralanabilir)
function yenidenEskiye(a, b) {
  return b.tarih.localeCompare(a.tarih);
}

function sonKilo(hayvanId) {
  const tartimlar = hayvaninKayitlari(hayvanId).filter(function (kayit) {
    return kayit.tip === "tartim" && kayit.kg !== null;
  });
  tartimlar.sort(yenidenEskiye);
  return tartimlar.length > 0 ? tartimlar[0].kg : null;
}

// Doğum tarihinden "8 aylık" veya "3 yaş" metni üretir
function yasMetni(dogumTarihi) {
  const dogum = tarihAyristir(dogumTarihi);
  if (!dogum) {
    return "";
  }
  const bugun = new Date();
  let ay = (bugun.getFullYear() - dogum.getFullYear()) * 12 + (bugun.getMonth() - dogum.getMonth());
  if (bugun.getDate() < dogum.getDate()) {
    ay = ay - 1;
  }
  if (ay < 1) {
    return "1 aylıktan küçük";
  }
  if (ay < 12) {
    return ay + " aylık";
  }
  return Math.floor(ay / 12) + " yaş";
}

function kiloMetni(kg) {
  return kg.toLocaleString("tr-TR") + " kg";
}

// Boş durum kutusu oluşturur; isteğe bağlı olarak bir düğme ekler
function bosDurumOlustur(baslik, aciklama, dugmeMetni, dugmeSekmesi) {
  const kutu = ogeOlustur("div", "bos-durum");
  kutu.appendChild(ogeOlustur("p", "bos-durum__baslik", baslik));
  kutu.appendChild(ogeOlustur("p", null, aciklama));
  if (dugmeMetni) {
    const dugme = ogeOlustur("button", "dugme dugme--ikincil", dugmeMetni);
    dugme.type = "button";
    dugme.dataset.sekmeyeGit = dugmeSekmesi;
    kutu.appendChild(dugme);
  }
  return kutu;
}


/* ---------- 2. Ekranı çizme ---------- */

function ekraniGuncelle() {
  const hayvanVarMi = hayvanlar.length > 0;
  document.getElementById("bos-panel").hidden = hayvanVarMi;
  document.getElementById("dolu-panel").hidden = !hayvanVarMi;
  document.getElementById("hayvan-secici").hidden = !hayvanVarMi;
  if (!hayvanVarMi) {
    document.getElementById("sayfa-baslik").textContent = "Karnem";
  }
  document.getElementById("ornekleri-kaldir").hidden = !hayvanlar.some(function (hayvan) {
    return hayvan.demo;
  });

  // Klinik rozeti, henüz hayvan eklenmemişken de (davetle yeni gelen kullanıcı) görünür
  klinigimiCiz();
  if (!hayvanVarMi) {
    return;
  }
  // Seçili hayvan silinmişse ilk hayvanı seç
  if (!seciliHayvan()) {
    seciliHayvanId = hayvanlar[0].id;
    depoYaz("seciliHayvan", seciliHayvanId);
  }
  // Başka hayvana geçilince eski paylaşım bağlantısı gizlenir
  document.getElementById("paylas-sonuc").hidden = true;
  hayvanCipleriniCiz();
  hayvanKartiniCiz();
  yaklasanlariCiz();
  kayipFormunuHazirla();
  bakiciFormunuHazirla();
  yuruyusKartiniCiz();
  mamaDurumunuCiz();
  kiloGrafiginiCiz();
  karneyiCiz();
}

function hayvanCipleriniCiz() {
  const kapsayici = document.getElementById("hayvan-cipleri");
  const cipler = hayvanlar.map(function (hayvan) {
    const cip = ogeOlustur("button", "cip", hayvan.ad);
    cip.type = "button";
    cip.dataset.hayvanId = hayvan.id;
    const seciliMi = hayvan.id === seciliHayvanId;
    cip.classList.toggle("secili", seciliMi);
    cip.setAttribute("aria-pressed", String(seciliMi));
    return cip;
  });
  kapsayici.replaceChildren(...cipler);
}

// Fotoğrafı olmayan hayvan için önden çizilmiş kedi / köpek yüzü (64×64 ızgara)
const YUZ_SEKILLERI = {
  kedi: [
    ["path", { class: "yuz__kulak", d: "M12 30 14 6 30 18Z" }],
    ["path", { class: "yuz__kulak", d: "M52 30 50 6 34 18Z" }],
    ["circle", { class: "yuz__bas", cx: 32, cy: 36, r: 22 }],
    ["circle", { class: "yuz__goz", cx: 24, cy: 34, r: 3 }],
    ["circle", { class: "yuz__goz", cx: 40, cy: 34, r: 3 }],
    ["path", { class: "yuz__burun", d: "M29 41h6l-3 3.5Z" }],
    ["path", { class: "yuz__cizgi", d: "M32 44.5c-1.5 3-5 3-6 1M32 44.5c1.5 3 5 3 6 1M8 40l12 2M8 47l12-2M56 40l-12 2M56 47l-12-2" }]
  ],
  kopek: [
    ["circle", { class: "yuz__bas", cx: 32, cy: 34, r: 21 }],
    ["ellipse", { class: "yuz__kulak", cx: 12, cy: 30, rx: 7, ry: 14, transform: "rotate(18 12 30)" }],
    ["ellipse", { class: "yuz__kulak", cx: 52, cy: 30, rx: 7, ry: 14, transform: "rotate(-18 52 30)" }],
    ["ellipse", { class: "yuz__agiz", cx: 32, cy: 44, rx: 11, ry: 8 }],
    ["circle", { class: "yuz__goz", cx: 24, cy: 31, r: 3 }],
    ["circle", { class: "yuz__goz", cx: 40, cy: 31, r: 3 }],
    ["ellipse", { class: "yuz__burun", cx: 32, cy: 40, rx: 4, ry: 3 }],
    ["path", { class: "yuz__cizgi", d: "M32 43v3c-2 2.5-5 2-6 0M32 46c2 2.5 5 2 6 0" }]
  ]
};

// Türkçe ses uyumuyla iyelik eki: Maya'nın, Pamuk'un, Bilge'nin, Gümüş'ün
function iyelikli(ad) {
  const unluler = ad.toLocaleLowerCase("tr").match(/[aeıioöuü]/g);
  const sonUnlu = unluler ? unluler[unluler.length - 1] : "e";
  const ek = { a: "ın", ı: "ın", e: "in", i: "in", o: "un", u: "un", ö: "ün", ü: "ün" }[sonUnlu];
  const unluyleBitiyorMu = /[aeıioöuü]$/.test(ad.toLocaleLowerCase("tr"));
  return ad + "'" + (unluyleBitiyorMu ? "n" : "") + ek;
}

function hayvanKartiniCiz() {
  const hayvan = seciliHayvan();
  document.getElementById("sayfa-baslik").textContent = iyelikli(hayvan.ad) + " karnesi";

  // Fotoğraf varsa fotoğraf, yoksa türüne göre çizilmiş yüz
  const gorselAlani = document.getElementById("hayvan-gorseli");
  if (hayvan.foto) {
    const resim = ogeOlustur("img", "hayvan-paneli__foto");
    resim.src = hayvan.foto;
    resim.alt = hayvan.ad + " adlı " + (hayvan.tur === "kedi" ? "kedinin" : "köpeğin") + " fotoğrafı";
    gorselAlani.replaceChildren(resim);
  } else {
    const yuz = svgOgesi("svg", { class: "hayvan-paneli__yuz", viewBox: "0 0 64 64", "aria-hidden": "true", focusable: "false" });
    sekilleriEkle(yuz, YUZ_SEKILLERI[hayvan.tur] || YUZ_SEKILLERI.kedi);
    gorselAlani.replaceChildren(yuz);
  }

  document.getElementById("hayvan-adi").textContent = hayvan.ad;
  const ozetParcalari = [TUR_ADLARI[hayvan.tur], hayvan.irk, yasMetni(hayvan.dogumTarihi)].filter(Boolean);
  document.getElementById("hayvan-ozet").textContent = ozetParcalari.join(" · ");

  // Bilgi listesi: yalnızca dolu alanlar gösterilir
  const kilo = sonKilo(hayvan.id);
  const satirlar = [
    ["Son kilo", kilo !== null ? kiloMetni(kilo) : "Henüz tartım yok"],
    ["Doğum tarihi", tarihGoster(hayvan.dogumTarihi)],
    ["Cinsiyet", CINSIYET_ADLARI[hayvan.cinsiyet] || ""],
    ["Mikroçip", hayvan.mikrocip],
    ["Alerji / sürekli ilaç", hayvan.alerjiler]
  ];
  const tanimlar = [];
  satirlar.forEach(function (satir) {
    if (satir[1]) {
      tanimlar.push(ogeOlustur("dt", null, satir[0]));
      tanimlar.push(ogeOlustur("dd", null, satir[1]));
    }
  });
  document.getElementById("hayvan-bilgileri").replaceChildren(...tanimlar);
}

function yaklasanKayitlar(hayvanId) {
  return yaklasanKayitlariBul(hayvaninKayitlari(hayvanId));
}

function yaklasanOgesiOlustur(hayvan, kayit) {
  const oge = ogeOlustur("article", "yaklasan");

  oge.appendChild(tarihBloguOlustur(kayit.sonrakiTarih));

  const govde = ogeOlustur("div", "yaklasan__govde");
  govde.appendChild(ogeOlustur("h3", "yaklasan__baslik", kayit.baslik));
  const durum = sonrakiDurumu(kayit.sonrakiTarih);
  const bilgi = ogeOlustur("p", "yaklasan__bilgi", TIP_BILGILERI[kayit.tip].ad + " · " + tarihGoster(kayit.sonrakiTarih) + " ");
  bilgi.appendChild(ogeOlustur("span", "rozet rozet--" + durum.sinif, durum.metin));
  govde.appendChild(bilgi);
  oge.appendChild(govde);

  if (gunFarki(kayit.sonrakiTarih) >= 0) {
    // İki takvim seçeneği tek "Takvime ekle" açılır kutusunda durur
    const eylemler = ogeOlustur("details", "takvim-secici yaklasan__eylemler");
    eylemler.appendChild(ogeOlustur("summary", "takvim-secici__dugme", "Takvime ekle"));
    const secenekler = ogeOlustur("div", "takvim-secici__liste");
    const takvimLinki = ogeOlustur("a", null, "Google Takvim");
    takvimLinki.href = googleTakvimLinki(
      hayvan.ad + " — " + kayit.baslik,
      kayit.sonrakiTarih,
      "Patikarne hatırlatması. Kesin bilgi için veterinerinize danışın."
    );
    takvimLinki.target = "_blank";
    takvimLinki.rel = "noopener";
    takvimLinki.setAttribute("aria-label", kayit.baslik + " tarihini Google Takvim'e ekle (yeni sekmede açılır)");

    // iPhone / Outlook: .ics dosyası indirilir, telefon takvime eklemeyi önerir
    const icsDugmesi = ogeOlustur("button", "metin-dugmesi metin-dugmesi--dugme", "iPhone / Outlook (.ics)");
    icsDugmesi.type = "button";
    icsDugmesi.setAttribute("aria-label", kayit.baslik + " tarihini takvim dosyası olarak indir");
    icsDugmesi.addEventListener("click", function () {
      const dosyaAdi = aramaMetni(hayvan.ad + "-" + kayit.baslik).replace(/[^a-z0-9]+/g, "-") + ".ics";
      dosyaIndir(dosyaAdi, icsMetni(hayvan.ad + " — " + kayit.baslik, kayit.sonrakiTarih, "Patikarne hatırlatması. Kesin bilgi için veterinerinize danışın."), "text/calendar;charset=utf-8");
    });
    // Bir seçenek seçilince kutu kapanır
    secenekler.addEventListener("click", function () {
      eylemler.open = false;
    });
    secenekler.append(takvimLinki, icsDugmesi);
    eylemler.appendChild(secenekler);
    oge.appendChild(eylemler);
  } else {
    oge.appendChild(ogeOlustur("p", "yaklasan__uyari", "Tarih geçti; veterinerinizle görüşün."));
  }
  return oge;
}

function yaklasanlariCiz() {
  const hayvan = seciliHayvan();
  const liste = document.getElementById("yaklasan-listesi");
  const yaklasanlar = yaklasanKayitlar(hayvan.id);

  if (yaklasanlar.length === 0) {
    liste.replaceChildren(bosDurumOlustur(
      "Yaklaşan bir tarih yok",
      "Kayıt eklerken \"Sonraki tarih\" alanını doldurduğunuzda bir sonraki doz veya kontrol burada görünür.",
      "Kayıt ekle", "ekle"
    ));
    return;
  }
  const ogeler = yaklasanlar.map(function (kayit) {
    return yaklasanOgesiOlustur(hayvan, kayit);
  });
  liste.replaceChildren(...ogeler);
}

function kayitEslesiyorMu(kayit) {
  if (karneFiltresi.tip !== "hepsi" && kayit.tip !== karneFiltresi.tip) {
    return false;
  }
  const aranacakMetin = aramaMetni(kayit.baslik + " " + kayit.not + " " + TIP_BILGILERI[kayit.tip].ad);
  return aranacakMetin.indexOf(karneFiltresi.arama) !== -1;
}

function kayitOgesiOlustur(kayit) {
  const oge = ogeOlustur("article", "kayit kayit--" + kayit.tip);

  oge.appendChild(ogeOlustur("p", "kayit__tarih", tarihGoster(kayit.tarih)));

  const govde = ogeOlustur("div", "kayit__govde");
  govde.appendChild(ogeOlustur("p", "kayit__tip", TIP_BILGILERI[kayit.tip].ad));
  govde.appendChild(ogeOlustur("h3", "kayit__baslik", kayit.baslik));
  if (kayit.kg !== null) {
    govde.appendChild(ogeOlustur("p", "kayit__kilo", kiloMetni(kayit.kg)));
  }
  if (kayit.not) {
    govde.appendChild(ogeOlustur("p", "kayit__not", kayit.not));
  }
  if (kayit.kaynak === "klinik") {
    const kaynakMetni = "Klinikten" + (kayit.klinikAdi ? " (" + kayit.klinikAdi + ")" : "") + " · doğrulanmadı";
    govde.appendChild(ogeOlustur("span", "rozet", kaynakMetni));
  }
  oge.appendChild(govde);

  const sonraki = ogeOlustur("div", "kayit__sonraki");
  if (kayit.sonrakiTarih) {
    sonraki.appendChild(ogeOlustur("span", "kayit__etiket", "Sonraki"));
    sonraki.appendChild(ogeOlustur("span", null, tarihGoster(kayit.sonrakiTarih)));
  }
  oge.appendChild(sonraki);

  const silDugmesi = ogeOlustur("button", "dugme dugme--sade kayit__sil", "Sil");
  silDugmesi.type = "button";
  silDugmesi.dataset.kayitId = kayit.id;
  silDugmesi.setAttribute("aria-label", kayit.baslik + " kaydını sil");
  oge.appendChild(silDugmesi);
  return oge;
}

function karneyiCiz() {
  const hayvan = seciliHayvan();
  const liste = document.getElementById("kayit-listesi");
  const sonucSayisi = document.getElementById("kayit-sonuc-sayisi");
  const tumKayitlar = hayvaninKayitlari(hayvan.id);

  if (tumKayitlar.length === 0) {
    liste.replaceChildren(bosDurumOlustur(
      "Henüz kayıt yok",
      hayvan.ad + " için ilk aşı, parazit veya muayene kaydını ekleyin.",
      "İlk kaydı ekle", "ekle"
    ));
    sonucSayisi.textContent = "";
    return;
  }

  const eslesenler = tumKayitlar.filter(kayitEslesiyorMu).sort(yenidenEskiye);
  if (eslesenler.length === 0) {
    liste.replaceChildren(bosDurumOlustur("Eşleşen kayıt yok", "Arama metnini veya türü değiştirmeyi deneyin."));
    sonucSayisi.textContent = "Sonuç yok.";
    return;
  }
  liste.replaceChildren(...eslesenler.map(kayitOgesiOlustur));
  sonucSayisi.textContent = tumKayitlar.length + " kayıttan " + eslesenler.length + " tanesi gösteriliyor.";
}


/* ---------- 3. Sekmeler ---------- */

function sekmeyiAc(sekmeAdi) {
  document.querySelectorAll(".sekme").forEach(function (dugme) {
    const seciliMi = dugme.dataset.sekme === sekmeAdi;
    dugme.classList.toggle("secili", seciliMi);
    dugme.setAttribute("aria-pressed", String(seciliMi));
  });
  document.querySelectorAll(".sekme-paneli").forEach(function (panel) {
    panel.hidden = panel.id !== "sekme-" + sekmeAdi;
  });
  // Grafik gizli sekmede çizilemez (genişlik 0); Özet her açıldığında güncel hâli çizilir
  if (sekmeAdi === "ozet") {
    kiloGrafiginiCiz();
  }
}

// Açık "Takvime ekle" kutusu, dışarıya tıklanınca kapanır
document.addEventListener("click", function (olay) {
  document.querySelectorAll(".takvim-secici[open]").forEach(function (kutu) {
    if (!kutu.contains(olay.target)) {
      kutu.open = false;
    }
  });
});

// Sekme düğmeleri ve sayfadaki "+ Kayıt ekle" gibi kısayol düğmeleri
document.getElementById("dolu-panel").addEventListener("click", function (olay) {
  const sekmeDugmesi = olay.target.closest("[data-sekme]");
  const kisayol = olay.target.closest("[data-sekmeye-git]");
  if (sekmeDugmesi) {
    sekmeyiAc(sekmeDugmesi.dataset.sekme);
  } else if (kisayol) {
    sekmeyiAc(kisayol.dataset.sekmeyeGit);
    if (kisayol.dataset.sekmeyeGit === "ekle") {
      document.getElementById("kayit-tip").focus();
    }
  }
});


/* ---------- 4. Kayıt ekleme formu ---------- */

const kayitFormu = document.getElementById("kayit-formu");
const tipSecimi = document.getElementById("kayit-tip");
const baslikAlani = document.getElementById("kayit-baslik");
const tarihAlani = document.getElementById("kayit-tarih");
const sonrakiAlani = document.getElementById("kayit-sonraki");

// Kayıt türüne göre önerileri ve görünen alanları ayarlar
function tipeGoreFormuAyarla() {
  const tip = tipSecimi.value;
  const tartimMi = tip === "tartim";
  document.getElementById("kg-alani").hidden = !tartimMi;
  document.getElementById("sonraki-alani").hidden = tartimMi;

  const oneriler = tip ? TIP_BILGILERI[tip].oneriler : [];
  const secenekler = oneriler.map(function (oneri) {
    const secenek = document.createElement("option");
    secenek.value = oneri;
    return secenek;
  });
  document.getElementById("baslik-onerileri").replaceChildren(...secenekler);

  if (tartimMi && baslikAlani.value.trim() === "") {
    baslikAlani.value = "Tartım";
  } else if (!tartimMi && baslikAlani.value === "Tartım") {
    baslikAlani.value = "";
  }
}

function kayitFormunuHazirla() {
  tarihAlani.max = bugunMetni();
  tarihAlani.value = bugunMetni();
  tipeGoreFormuAyarla();
}

// Sonraki tarih alanına özel kural: uygulama tarihinden sonra olmalı
function sonrakiTarihHatasiGoster(mesaj) {
  document.getElementById("kayit-sonraki-hata").textContent = mesaj;
  sonrakiAlani.closest(".alan").classList.add("alan--hatali");
  sonrakiAlani.setAttribute("aria-invalid", "true");
}

function kayitFormunuGonder(olay) {
  olay.preventDefault();

  let ilkHataliAlan = formuDogrula(kayitFormu);
  const tartimMi = tipSecimi.value === "tartim";
  const sonrakiTarih = tartimMi ? "" : sonrakiAlani.value;

  if (sonrakiTarih !== "" && tarihAlani.value !== "" && sonrakiTarih <= tarihAlani.value) {
    sonrakiTarihHatasiGoster("Sonraki tarih, uygulama tarihinden sonra olmalı.");
    if (ilkHataliAlan === null) {
      ilkHataliAlan = sonrakiAlani;
    }
  }
  if (ilkHataliAlan !== null) {
    ilkHataliAlan.focus();
    bildirimGoster("Lütfen işaretli alanları düzeltin.", "hata");
    return;
  }

  const yeniKayit = kayitTemizle({
    id: kimlikUret(),
    hayvanId: seciliHayvanId,
    tip: tipSecimi.value,
    baslik: baslikAlani.value,
    tarih: tarihAlani.value,
    sonrakiTarih: sonrakiTarih,
    kg: tartimMi ? document.getElementById("kayit-kg").value : null,
    not: document.getElementById("kayit-not").value,
    kaynak: "sahip"
  });

  kayitlar.push(yeniKayit);
  if (!verileriKaydet()) {
    kayitlar.pop(); // Kaydedilemediyse ekrandaki listeye de eklenmesin
    return;
  }
  kayitFormu.reset();
  formHatalariniTemizle(kayitFormu);
  kayitFormunuHazirla();
  ekraniGuncelle();
  sekmeyiAc("karne");
  bildirimGoster(yeniKayit.baslik + " kaydı eklendi.");
  kutla();
}

kayitFormu.addEventListener("submit", kayitFormunuGonder);
tipSecimi.addEventListener("change", tipeGoreFormuAyarla);

// "Temizle" düğmesi: tarayıcı formu sıfırladıktan sonra varsayılanları geri koy
kayitFormu.addEventListener("reset", function () {
  setTimeout(function () {
    formHatalariniTemizle(kayitFormu);
    kayitFormunuHazirla();
  }, 0);
});

// +1 ay / +3 ay / +1 yıl düğmeleri: uygulama tarihine göre sonraki tarihi doldurur
document.querySelector(".hizli-sureler").addEventListener("click", function (olay) {
  const dugme = olay.target.closest("[data-sure-ay]");
  if (!dugme) {
    return;
  }
  const baslangic = tarihAyristir(tarihAlani.value) ? tarihAlani.value : bugunMetni();
  sonrakiAlani.value = ayEkle(baslangic, Number(dugme.dataset.sureAy));
  alaniDogrula(sonrakiAlani);
});

// Karne arama ve tür filtresi
document.getElementById("kayit-arama").addEventListener("input", function (olay) {
  karneFiltresi.arama = aramaMetni(olay.target.value);
  karneyiCiz();
});

document.getElementById("kayit-filtresi").addEventListener("click", function (olay) {
  const cip = olay.target.closest(".cip");
  if (!cip) {
    return;
  }
  karneFiltresi.tip = cip.dataset.tip;
  this.querySelectorAll(".cip").forEach(function (digerCip) {
    const seciliMi = digerCip === cip;
    digerCip.classList.toggle("secili", seciliMi);
    digerCip.setAttribute("aria-pressed", String(seciliMi));
  });
  karneyiCiz();
});

// Kayıt silme (liste dinamik olduğu için tek dinleyici kapsayıcıya eklenir)
document.getElementById("kayit-listesi").addEventListener("click", function (olay) {
  const silDugmesi = olay.target.closest(".kayit__sil");
  if (!silDugmesi) {
    return;
  }
  const kayit = kayitlar.find(function (k) {
    return k.id === silDugmesi.dataset.kayitId;
  });
  if (!kayit || !window.confirm("\"" + kayit.baslik + "\" kaydı silinsin mi?")) {
    return;
  }
  kayitlar = kayitlar.filter(function (k) {
    return k.id !== kayit.id;
  });
  verileriKaydet();
  ekraniGuncelle();
  bildirimGoster("Kayıt silindi.");
});


/* ---------- 5. Hayvan ekleme / düzenleme penceresi ---------- */

const hayvanPenceresi = document.getElementById("hayvan-penceresi");
const hayvanFormu = document.getElementById("hayvan-formu");
const fotoGirdisi = document.getElementById("hayvan-foto");

function fotoOnizlemesiniGuncelle() {
  const onizleme = document.getElementById("foto-onizleme");
  if (secilenFoto) {
    const resim = ogeOlustur("img");
    resim.src = secilenFoto;
    resim.alt = "Seçilen fotoğrafın önizlemesi";
    onizleme.replaceChildren(resim);
  } else {
    const bos = ogeOlustur("span", null, "Fotoğraf yok");
    onizleme.replaceChildren(bos);
  }
  document.getElementById("foto-kaldir").hidden = !secilenFoto;
}

function hayvanPenceresiniAc(hayvan) {
  hayvanFormu.reset();
  formHatalariniTemizle(hayvanFormu);
  document.getElementById("hayvan-foto-hata").textContent = "";
  document.getElementById("hayvan-dogum").max = bugunMetni();

  if (hayvan) {
    duzenlenenHayvanId = hayvan.id;
    document.getElementById("hayvan-penceresi-baslik").textContent = hayvan.ad + " · bilgileri düzenle";
    const alanlar = hayvanFormu.elements;
    alanlar.ad.value = hayvan.ad;
    alanlar.tur.value = hayvan.tur;
    alanlar.irk.value = hayvan.irk;
    alanlar.dogumTarihi.value = hayvan.dogumTarihi || "";
    alanlar.cinsiyet.value = hayvan.cinsiyet;
    alanlar.mikrocip.value = hayvan.mikrocip;
    alanlar.alerjiler.value = hayvan.alerjiler;
    secilenFoto = hayvan.foto;
  } else {
    duzenlenenHayvanId = null;
    document.getElementById("hayvan-penceresi-baslik").textContent = "Yeni hayvan";
    secilenFoto = null;
  }
  fotoOnizlemesiniGuncelle();
  hayvanPenceresi.showModal();
  hayvanFormu.elements.ad.focus();
}

// Fotoğrafı en uzun kenarı 480 piksel olacak şekilde küçültüp JPEG veri adresine çevirir.
// Telefon fotoğrafları birkaç MB olduğundan küçültmeden saklamak tarayıcı hafızasını doldurur.
async function fotografiKucult(dosya) {
  const resim = await createImageBitmap(dosya);
  const enUzunKenar = 480;
  const oran = Math.min(1, enUzunKenar / Math.max(resim.width, resim.height));
  const tuval = document.createElement("canvas");
  tuval.width = Math.round(resim.width * oran);
  tuval.height = Math.round(resim.height * oran);
  tuval.getContext("2d").drawImage(resim, 0, 0, tuval.width, tuval.height);
  return tuval.toDataURL("image/jpeg", 0.8);
}

fotoGirdisi.addEventListener("change", async function () {
  const dosya = fotoGirdisi.files[0];
  const hataEtiketi = document.getElementById("hayvan-foto-hata");
  hataEtiketi.textContent = "";
  if (!dosya) {
    return;
  }
  if (dosya.type.indexOf("image/") !== 0) {
    hataEtiketi.textContent = "Lütfen bir fotoğraf dosyası seçin.";
    return;
  }
  if (dosya.size > 20 * 1024 * 1024) {
    hataEtiketi.textContent = "Fotoğraf 20 MB'tan büyük olamaz.";
    return;
  }
  try {
    secilenFoto = await fotografiKucult(dosya);
    fotoOnizlemesiniGuncelle();
  } catch (hata) {
    hataEtiketi.textContent = "Bu fotoğraf açılamadı. Başka bir fotoğraf deneyin.";
  }
  fotoGirdisi.value = ""; // Aynı dosya tekrar seçilebilsin
});

document.getElementById("foto-kaldir").addEventListener("click", function () {
  secilenFoto = null;
  fotoOnizlemesiniGuncelle();
});

hayvanFormu.addEventListener("submit", function (olay) {
  olay.preventDefault();
  const ilkHataliAlan = formuDogrula(hayvanFormu);
  if (ilkHataliAlan !== null) {
    ilkHataliAlan.focus();
    return;
  }

  const alanlar = hayvanFormu.elements;
  const eskiHayvan = hayvanlar.find(function (h) {
    return h.id === duzenlenenHayvanId;
  });
  const hayvan = hayvanTemizle({
    id: duzenlenenHayvanId || kimlikUret(),
    ad: alanlar.ad.value,
    tur: alanlar.tur.value,
    irk: alanlar.irk.value,
    dogumTarihi: alanlar.dogumTarihi.value,
    cinsiyet: alanlar.cinsiyet.value,
    mikrocip: alanlar.mikrocip.value.trim(),
    alerjiler: alanlar.alerjiler.value,
    foto: secilenFoto,
    mama: eskiHayvan ? eskiHayvan.mama : null, // düzenleme formunda olmayan bilgi korunur
    demo: eskiHayvan ? eskiHayvan.demo : false
  });

  const oncekiListe = hayvanlar.slice();
  if (eskiHayvan) {
    hayvanlar = hayvanlar.map(function (h) {
      return h.id === hayvan.id ? hayvan : h;
    });
  } else {
    hayvanlar.push(hayvan);
  }
  if (!verileriKaydet()) {
    hayvanlar = oncekiListe; // Kaydedilemediyse değişikliği geri al
    return;
  }
  seciliHayvanId = hayvan.id;
  depoYaz("seciliHayvan", seciliHayvanId);
  hayvanPenceresi.close();
  ekraniGuncelle();
  bildirimGoster(eskiHayvan ? hayvan.ad + " güncellendi." : hayvan.ad + " eklendi.");
  if (!eskiHayvan) {
    kutla();
  }
});

// "Hayvan ekle" düğmeleri (boş ekranda ve hayvan seçicide)
document.querySelectorAll("[data-hayvan-ekle]").forEach(function (dugme) {
  dugme.addEventListener("click", function () {
    hayvanPenceresiniAc(null);
  });
});

document.getElementById("hayvan-duzenle").addEventListener("click", function () {
  hayvanPenceresiniAc(seciliHayvan());
});

document.getElementById("hayvan-sil").addEventListener("click", function () {
  const hayvan = seciliHayvan();
  const kayitSayisi = hayvaninKayitlari(hayvan.id).length;
  const soru = hayvan.ad + " ve ona ait " + kayitSayisi + " kayıt bu cihazdan silinsin mi? Bu işlem geri alınamaz.";
  if (!window.confirm(soru)) {
    return;
  }
  hayvanlar = hayvanlar.filter(function (h) {
    return h.id !== hayvan.id;
  });
  kayitlar = kayitlar.filter(function (k) {
    return k.hayvanId !== hayvan.id;
  });
  verileriKaydet();
  sekmeyiAc("ozet");
  ekraniGuncelle();
  bildirimGoster(hayvan.ad + " silindi.");
});

// Hayvan seçici çipleri
document.getElementById("hayvan-cipleri").addEventListener("click", function (olay) {
  const cip = olay.target.closest("[data-hayvan-id]");
  if (!cip) {
    return;
  }
  seciliHayvanId = cip.dataset.hayvanId;
  depoYaz("seciliHayvan", seciliHayvanId);
  ekraniGuncelle();
});

// Irk alanı için öneriler data/irklar.json dosyasından gelir.
// Dosya okunamazsa alan yine çalışır, yalnızca öneri gösterilmez.
async function irkOnerileriniYukle() {
  try {
    const yanit = await fetch("data/irklar.json", zamanAsimi());
    if (!yanit.ok) {
      throw new Error("Sunucu yanıtı: " + yanit.status);
    }
    const veri = await yanit.json();
    const adlar = veri.irklar.map(function (irk) {
      return irk.ad;
    });
    adlar.push("Melez");
    const secenekler = adlar.map(function (ad) {
      const secenek = document.createElement("option");
      secenek.value = ad;
      return secenek;
    });
    document.getElementById("irk-onerileri").replaceChildren(...secenekler);
  } catch (hata) {
    // Öneriler yalnızca kolaylık içindir; hata kullanıcıya gösterilmez
  }
}


/* ---------- 5b. Mama takibi ve kilo grafiği ----------
   Mama: paket kilosu ve günlük gramdan kalan gün hesaplanır.
   Kilo: tartım kayıtlarından kütüphane kullanmadan SVG çizgi grafiği çizilir. */

const mamaFormu = document.getElementById("mama-formu");
const mamaDurumu = document.getElementById("mama-durumu");

// Kalan gramı ve kalan günü hesaplar
function mamaHesapla(mama) {
  const paketGram = mama.paketKg * 1000;
  const gecenGun = Math.max(0, -gunFarki(mama.baslangic));
  const kalanGram = Math.max(0, paketGram - gecenGun * mama.gunlukGram);
  const kalanGun = Math.floor(kalanGram / mama.gunlukGram);
  return { paketGram: paketGram, kalanGram: kalanGram, kalanGun: kalanGun, bitis: gunEkle(bugunMetni(), kalanGun) };
}

function mamaDugmesi(metin, sinif, eylem) {
  const dugme = ogeOlustur("button", "dugme " + sinif, metin);
  dugme.type = "button";
  dugme.dataset.mamaEylem = eylem;
  return dugme;
}

function mamaDurumunuCiz() {
  const hayvan = seciliHayvan();
  mamaFormu.hidden = true;

  if (!hayvan.mama) {
    const aciklama = ogeOlustur("p", "ikincil-metin", "Mama paketinin ne zaman biteceğini hesaplayalım; bitmeden önce takviminize hatırlatma ekleyebilirsiniz.");
    mamaDurumu.replaceChildren(aciklama, mamaDugmesi("Mama bilgisi ekle", "dugme--ikincil", "ekle"));
    return;
  }

  const hesap = mamaHesapla(hayvan.mama);
  const parcalar = [];

  const sayi = ogeOlustur("p", "mama-durumu__sayi");
  sayi.appendChild(ogeOlustur("strong", null, String(hesap.kalanGun)));
  sayi.appendChild(document.createTextNode(" gün"));
  parcalar.push(sayi);

  let bilgiMetni = "Tahmini bitiş: " + tarihGoster(hesap.bitis) + " · " +
    hayvan.mama.paketKg.toLocaleString("tr-TR") + " kg paket, günde " + hayvan.mama.gunlukGram + " g";
  if (hesap.kalanGun === 0) {
    bilgiMetni = "Hesaba göre paket bitmiş olmalı. Yeni paket açtıysanız aşağıdan güncelleyin.";
  }
  parcalar.push(ogeOlustur("p", "mama-durumu__bilgi", bilgiMetni));

  // Kalan mama çubuğu: <progress> öğesi (ekran okuyucu da okur)
  const cubuk = ogeOlustur("progress", "mama-cubugu");
  cubuk.max = hesap.paketGram;
  cubuk.value = hesap.kalanGram;
  cubuk.textContent = Math.round(hesap.kalanGram / hesap.paketGram * 100) + "%";
  cubuk.setAttribute("aria-label", "Kalan mama");
  if (hesap.kalanGun <= 5) {
    cubuk.classList.add("mama-cubugu--az");
  }
  parcalar.push(cubuk);

  const dugmeler = ogeOlustur("div", "dugme-grubu mama-durumu__dugmeler");
  const hatirlatmaGunu = gunEkle(hesap.bitis, -3);
  if (hesap.kalanGun > 3) {
    const takvim = ogeOlustur("a", "dugme dugme--ikincil", "Bitmeden 3 gün önce hatırlat");
    takvim.href = googleTakvimLinki(hayvan.ad + " — mama azalıyor", hatirlatmaGunu, "Patikarne: mama paketi yaklaşık 3 gün sonra bitecek.");
    takvim.target = "_blank";
    takvim.rel = "noopener";
    dugmeler.appendChild(takvim);
  }
  dugmeler.appendChild(mamaDugmesi("Yeni paket açtım", hesap.kalanGun <= 5 ? "dugme--birincil" : "dugme--sade", "yeni"));
  dugmeler.appendChild(mamaDugmesi("Düzenle", "dugme--sade", "duzenle"));
  dugmeler.appendChild(mamaDugmesi("Kaldır", "dugme--sade tehlike-metni", "kaldir"));
  parcalar.push(dugmeler);

  mamaDurumu.replaceChildren(...parcalar);
}

function mamaBilgisiniKaydet(yeniMama) {
  const hayvan = seciliHayvan();
  const oncekiMama = hayvan.mama;
  hayvan.mama = yeniMama;
  if (!verileriKaydet()) {
    hayvan.mama = oncekiMama;
    return false;
  }
  mamaDurumunuCiz();
  return true;
}

function mamaFormunuAc() {
  const hayvan = seciliHayvan();
  mamaFormu.reset();
  formHatalariniTemizle(mamaFormu);
  mamaFormu.elements.baslangic.max = bugunMetni();
  mamaFormu.elements.baslangic.value = hayvan.mama ? hayvan.mama.baslangic : bugunMetni();
  if (hayvan.mama) {
    mamaFormu.elements.paketKg.value = hayvan.mama.paketKg;
    mamaFormu.elements.gunlukGram.value = hayvan.mama.gunlukGram;
  }
  mamaDurumu.replaceChildren();
  mamaFormu.hidden = false;
  mamaFormu.elements.paketKg.focus();
}

mamaDurumu.addEventListener("click", function (olay) {
  const dugme = olay.target.closest("[data-mama-eylem]");
  if (!dugme) {
    return;
  }
  const hayvan = seciliHayvan();
  const eylem = dugme.dataset.mamaEylem;
  if (eylem === "ekle" || eylem === "duzenle") {
    mamaFormunuAc();
  } else if (eylem === "yeni") {
    mamaBilgisiniKaydet(Object.assign({}, hayvan.mama, { baslangic: bugunMetni() }));
    bildirimGoster("Yeni paket bugünden itibaren hesaplanıyor.");
  } else if (eylem === "kaldir" && window.confirm("Mama takibi kaldırılsın mı?")) {
    mamaBilgisiniKaydet(null);
  }
});

mamaFormu.addEventListener("submit", function (olay) {
  olay.preventDefault();
  const ilkHataliAlan = formuDogrula(mamaFormu);
  if (ilkHataliAlan !== null) {
    ilkHataliAlan.focus();
    return;
  }
  const mama = mamaTemizle({
    paketKg: mamaFormu.elements.paketKg.value,
    gunlukGram: mamaFormu.elements.gunlukGram.value,
    baslangic: mamaFormu.elements.baslangic.value
  });
  if (mamaBilgisiniKaydet(mama)) {
    bildirimGoster("Mama takibi kaydedildi.");
  }
});

document.getElementById("mama-vazgec").addEventListener("click", mamaDurumunuCiz);

// Ekran döndürülünce grafik yeni genişliğe göre çizilir. Telefonda kaydırırken adres çubuğu
// gizlenip açıldığında da resize olayı gelir; genişlik değişmediyse yeniden çizilmez.
// Sürükleyerek boyutlandırmada her ara adımda değil, durduktan 200 ms sonra çizilir.
let grafikZamanlayici = null;
let sonGrafikGenisligi = 0;
window.addEventListener("resize", function () {
  clearTimeout(grafikZamanlayici);
  grafikZamanlayici = setTimeout(function () {
    const genislik = document.getElementById("kilo-grafigi").clientWidth;
    if (genislik > 0 && genislik !== sonGrafikGenisligi) {
      kiloGrafiginiCiz();
    }
  }, 200);
});

// --- Kilo grafiği ---

function kiloGrafiginiCiz() {
  const alan = document.getElementById("kilo-grafigi");
  const tartimlar = hayvaninKayitlari(seciliHayvanId).filter(function (kayit) {
    return kayit.tip === "tartim" && kayit.kg !== null;
  }).sort(function (a, b) {
    return a.tarih.localeCompare(b.tarih);
  });

  if (tartimlar.length < 2) {
    alan.replaceChildren(ogeOlustur("p", "ikincil-metin", "Grafik için en az iki tartım kaydı gerekir. \"Ekle\" sekmesinden türü \"Tartım\" seçerek ekleyin."));
    return;
  }

  // Çizim alanı kutunun gerçek genişliğinde kurulur; böylece yazılar telefonda küçülmez.
  // Özet sekmesi gizliyken genişlik 0'dır; o zaman çizilmez, sekme açılınca çizilir (sekmeyiAc).
  if (alan.clientWidth === 0) {
    return;
  }
  sonGrafikGenisligi = alan.clientWidth;
  const genislik = Math.max(280, Math.round(alan.clientWidth));
  const yukseklik = genislik < 480 ? 190 : 220;
  const kenar = { sol: 48, sag: 20, ust: 18, alt: 34 };

  const kilolar = tartimlar.map(function (t) {
    return t.kg;
  });
  // Eksen "yuvarlak" adımlarla kurulur (ör. 9 · 9,5 · 10 · 10,5): aralığı en fazla 3 adıma
  // bölen en küçük adım seçilir; alt ve üst sınır, noktalar kenara yapışmasın diye bir adım dışarıda.
  const enAzKilo = Math.min.apply(null, kilolar);
  const enCokKilo = Math.max.apply(null, kilolar);
  const adim = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20].find(function (aday) {
    return (enCokKilo - enAzKilo) / aday <= 3;
  }) || 50;
  const enAz = Math.max(0, (Math.ceil(enAzKilo / adim) - 1) * adim);
  const enCok = (Math.floor(enCokKilo / adim) + 1) * adim;

  const ilkGun = tarihAyristir(tartimlar[0].tarih).getTime();
  const sonGun = tarihAyristir(tartimlar[tartimlar.length - 1].tarih).getTime();

  function xKonumu(tarih) {
    const oran = sonGun === ilkGun ? 0.5 : (tarihAyristir(tarih).getTime() - ilkGun) / (sonGun - ilkGun);
    return kenar.sol + oran * (genislik - kenar.sol - kenar.sag);
  }
  function yKonumu(kg) {
    return kenar.ust + (enCok - kg) / (enCok - enAz) * (yukseklik - kenar.ust - kenar.alt);
  }
  function kisaTarih(tarih) {
    return tarihAyristir(tarih).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
  }

  const ilk = tartimlar[0];
  const son = tartimlar[tartimlar.length - 1];
  const fark = Math.round((son.kg - ilk.kg) * 10) / 10;
  const farkMetni = (fark > 0 ? "+" : "") + fark.toLocaleString("tr-TR") + " kg";

  const svg = svgOgesi("svg", {
    viewBox: "0 0 " + genislik + " " + yukseklik,
    role: "img",
    "aria-label": "Kilo grafiği: " + tarihGoster(ilk.tarih) + " tarihinde " + kiloMetni(ilk.kg) + ", " +
      tarihGoster(son.tarih) + " tarihinde " + kiloMetni(son.kg) + " (" + farkMetni + ")."
  });

  // Yatay kılavuz çizgileri ve kilo etiketleri (her adımda bir çizgi)
  const adimSayisi = Math.round((enCok - enAz) / adim);
  for (let i = 0; i <= adimSayisi; i++) {
    const deger = Math.round((enAz + adim * i) * 10) / 10;
    const y = yKonumu(deger);
    svg.appendChild(svgOgesi("line", { x1: kenar.sol, x2: genislik - kenar.sag, y1: y, y2: y, class: "kilo-grafigi__izgara" }));
    const etiket = svgOgesi("text", { x: kenar.sol - 8, y: y + 4, "text-anchor": "end", class: "kilo-grafigi__etiket" });
    etiket.textContent = deger.toLocaleString("tr-TR", { maximumFractionDigits: 1 });
    svg.appendChild(etiket);
  }

  // Çizginin altındaki dolgu alanı ve çizgi
  const noktalar = tartimlar.map(function (t) {
    return xKonumu(t.tarih).toFixed(1) + "," + yKonumu(t.kg).toFixed(1);
  });
  const tabanY = yukseklik - kenar.alt;
  svg.appendChild(svgOgesi("polygon", {
    points: xKonumu(ilk.tarih).toFixed(1) + "," + tabanY + " " + noktalar.join(" ") + " " + xKonumu(son.tarih).toFixed(1) + "," + tabanY,
    class: "kilo-grafigi__alan"
  }));
  svg.appendChild(svgOgesi("polyline", { points: noktalar.join(" "), class: "kilo-grafigi__cizgi", pathLength: "1" }));

  // Noktalar: üzerine gelince tarih ve kilo görünür (<title>)
  tartimlar.forEach(function (t) {
    const nokta = svgOgesi("circle", { cx: xKonumu(t.tarih), cy: yKonumu(t.kg), r: 5, class: "kilo-grafigi__nokta" });
    const baslik = svgOgesi("title", {});
    baslik.textContent = tarihGoster(t.tarih) + ": " + kiloMetni(t.kg);
    nokta.appendChild(baslik);
    svg.appendChild(nokta);
  });

  // Tarih etiketleri: ilk ve son her zaman; aradakiler, komşularıyla üst üste binmeyecekse (60 px)
  const etiketlenecekler = tartimlar.filter(function (t, sira) {
    if (sira === 0 || sira === tartimlar.length - 1) {
      return true;
    }
    const x = xKonumu(t.tarih);
    return x - xKonumu(tartimlar[sira - 1].tarih) >= 60 && xKonumu(son.tarih) - x >= 60;
  });
  etiketlenecekler.forEach(function (t, sira) {
    let hiza = "middle";
    if (sira === 0) {
      hiza = "start";
    } else if (sira === etiketlenecekler.length - 1) {
      hiza = "end";
    }
    const etiket = svgOgesi("text", { x: xKonumu(t.tarih), y: yukseklik - 10, "text-anchor": hiza, class: "kilo-grafigi__etiket" });
    etiket.textContent = kisaTarih(t.tarih);
    svg.appendChild(etiket);
  });

  const ozet = ogeOlustur("p", "kilo-grafigi__ozet");
  ozet.appendChild(ogeOlustur("strong", null, kiloMetni(son.kg)));
  ozet.appendChild(document.createTextNode(" · ilk tartıma göre " + farkMetni + " (" + tartimlar.length + " tartım)"));
  alan.replaceChildren(ozet, svg);
}


/* ---------- 5c. Yürüyüş havası (Open-Meteo, anahtarsız API) ----------
   Köpekler için anlık hava durumuna göre yürüyüş önerisi verir.
   Konum iki yoldan alınır: tarayıcının konum izni veya şehir adı araması.
   Gizlilik için koordinatlar 2 ondalığa (~1 km) yuvarlanır. */

const havaDurumu = document.getElementById("hava-durumu");
const sehirFormu = document.getElementById("sehir-formu");
let sonHavaVerisi = null; // { anahtar, veri, zaman } — aynı konum için 15 dakika tekrar istenmez

// Open-Meteo hava kodlarının Türkçe karşılıkları
function havaKoduMetni(kod) {
  if (kod === 0) return "Açık";
  if (kod <= 2) return "Parçalı bulutlu";
  if (kod === 3) return "Kapalı";
  if (kod === 45 || kod === 48) return "Sisli";
  if (kod >= 51 && kod <= 57) return "Çisenti";
  if (kod >= 61 && kod <= 67) return "Yağmurlu";
  if (kod >= 71 && kod <= 77) return "Karlı";
  if (kod >= 80 && kod <= 82) return "Sağanak yağışlı";
  if (kod === 85 || kod === 86) return "Kar sağanağı";
  if (kod >= 95) return "Gök gürültülü fırtına";
  return "Değişken";
}

// Basık burunlu (brakisefalik) ırklar sıcağa daha hassastır
const BASIK_BURUNLU_IRKLAR = ["pug", "fransiz buldogu", "bulldog", "shih tzu", "boxer", "boston", "cavalier", "pekin"];

function basikBurunluMu(irk) {
  const metin = aramaMetni(irk || "");
  return BASIK_BURUNLU_IRKLAR.some(function (ad) {
    return metin.indexOf(ad) !== -1;
  });
}

// Hava verisinden öneri üretir: seviye (uygun / dikkat / riskli), başlık ve maddeler
function yuruyusOnerisi(hava, irk) {
  const hissedilen = hava.apparent_temperature;
  const seviyeler = ["uygun", "dikkat", "riskli"];
  let seviye = 0;
  let baslik = "Yürüyüş için uygun görünüyor";
  const maddeler = [];

  function yukselt(yeniSeviye, yeniBaslik) {
    if (yeniSeviye > seviye) {
      seviye = yeniSeviye;
      baslik = yeniBaslik;
    }
  }

  if (hissedilen >= 30) {
    yukselt(2, "Sıcak çarpması riski");
    maddeler.push("Yürüyüşü sabah erken saatlere veya akşam serinliğine bırakın.");
    maddeler.push("Asfaltı elinizin tersiyle 5 saniye kontrol edin; dayanamıyorsanız patiler de yanar.");
  } else if (hissedilen >= 25) {
    yukselt(1, "Sıcak bir gün");
    maddeler.push("Gölgeli bir rota seçin ve yanınıza su alın.");
  }
  if (basikBurunluMu(irk) && hissedilen >= 22) {
    yukselt(1, "Sıcak bir gün");
    maddeler.push("Basık burunlu ırklar sıcağı daha zor tolere eder; yürüyüşü kısa tutun.");
  }
  if (hissedilen <= -5) {
    yukselt(2, "Çok soğuk");
    maddeler.push("Yürüyüşü kısa tutun; kısa tüylü köpekler için mont düşünün.");
  } else if (hissedilen <= 2) {
    yukselt(1, "Soğuk bir gün");
    maddeler.push("Buzlu ve tuzlanmış yollardan sonra patileri ılık suyla silin.");
  }
  if (hava.weather_code >= 95) {
    yukselt(2, "Fırtına var");
    maddeler.push("Gök gürültüsü birçok köpeği korkutur; yürüyüşü erteleyin.");
  } else if (hava.precipitation >= 0.5) {
    yukselt(1, "Yağışlı hava");
    maddeler.push("Dönüşte patileri ve tüyleri iyice kurulayın.");
  }
  if (hava.wind_speed_10m >= 40) {
    yukselt(1, "Kuvvetli rüzgâr");
    maddeler.push("Kuvvetli rüzgârda tasmayı sıkı tutun; ürkek köpekler kaçabilir.");
  }
  if (hava.is_day === 1 && hava.uv_index >= 7) {
    maddeler.push("UV yüksek: açık renkli burun ve kulak uçları güneşten etkilenebilir.");
  }
  if (maddeler.length === 0) {
    maddeler.push("Sıcaklık ve rüzgâr makul; keyifli yürüyüşler.");
  }
  return { seviye: seviyeler[seviye], baslik: baslik, maddeler: maddeler };
}

async function havaVerisiniGetir(konum) {
  const anahtar = konum.lat + "," + konum.lon;
  if (sonHavaVerisi && sonHavaVerisi.anahtar === anahtar && Date.now() - sonHavaVerisi.zaman < 15 * 60 * 1000) {
    return sonHavaVerisi.veri;
  }
  const adres = "https://api.open-meteo.com/v1/forecast?latitude=" + konum.lat + "&longitude=" + konum.lon +
    "&current=temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,uv_index,is_day&timezone=auto";
  const yanit = await fetch(adres, zamanAsimi());
  if (!yanit.ok) {
    throw new Error("Open-Meteo yanıtı: " + yanit.status);
  }
  const veri = await yanit.json();
  if (!veri.current || typeof veri.current.temperature_2m !== "number") {
    throw new Error("Beklenmeyen hava verisi");
  }
  sonHavaVerisi = { anahtar: anahtar, veri: veri.current, zaman: Date.now() };
  return veri.current;
}

// Her çizimde artar; geç gelen eski bir hava yanıtı yenisinin üstüne yazılmasın diye
let havaIstegiNo = 0;

async function yuruyusKartiniCiz() {
  const istekNo = ++havaIstegiNo;
  const hayvan = seciliHayvan();
  const kart = document.getElementById("yuruyus-karti");
  kart.hidden = hayvan.tur !== "kopek";
  if (kart.hidden) {
    return;
  }
  const kayitliKonum = depoOku("konum", null, "object");
  const konum = kayitliKonum && typeof kayitliKonum.lat === "number" && typeof kayitliKonum.lon === "number" ? kayitliKonum : null;
  sehirFormu.hidden = konum !== null;
  if (konum === null) {
    havaDurumu.replaceChildren(ogeOlustur("p", "ikincil-metin", "Bulunduğunuz yerin hava durumuna göre yürüyüş önerisi alın."));
    return;
  }

  yukleniyorGoster(havaDurumu, 1);
  try {
    const hava = await havaVerisiniGetir(konum);
    if (istekNo !== havaIstegiNo) {
      return;
    }
    const oneri = yuruyusOnerisi(hava, hayvan.irk);

    const ust = ogeOlustur("div", "hava-ozet");
    ust.appendChild(ogeOlustur("p", "hava-ozet__derece", Math.round(hava.temperature_2m) + "°"));
    const bilgi = ogeOlustur("div", "hava-ozet__bilgi");
    bilgi.appendChild(ogeOlustur("p", "hava-ozet__durum", havaKoduMetni(hava.weather_code) + " · " + konum.ad));
    bilgi.appendChild(ogeOlustur("p", "hava-ozet__detay",
      "Hissedilen " + Math.round(hava.apparent_temperature) + "° · Rüzgâr " + Math.round(hava.wind_speed_10m) + " km/s · UV " +
      hava.uv_index.toLocaleString("tr-TR", { maximumFractionDigits: 1 })));
    ust.appendChild(bilgi);

    const kutu = ogeOlustur("div", "oneri oneri--" + oneri.seviye);
    kutu.appendChild(ogeOlustur("p", "oneri__baslik", oneri.baslik));
    const liste = ogeOlustur("ul", "oneri__liste");
    oneri.maddeler.forEach(function (madde) {
      liste.appendChild(ogeOlustur("li", null, madde));
    });
    kutu.appendChild(liste);

    const degistir = ogeOlustur("button", "dugme dugme--sade hava-degistir", "Konumu değiştir");
    degistir.type = "button";
    degistir.addEventListener("click", function () {
      depoSil("konum");
      yuruyusKartiniCiz();
      document.getElementById("sehir-adi").focus();
    });

    havaDurumu.replaceChildren(ust, kutu, degistir);
    havaDurumu.setAttribute("aria-busy", "false");
  } catch (hata) {
    if (istekNo !== havaIstegiNo) {
      return;
    }
    hataKutusuGoster(havaDurumu, "Hava durumu şu anda alınamadı. Bağlantınızı kontrol edip tekrar deneyin.", yuruyusKartiniCiz);
  }
}

function konumuKaydet(ad, enlem, boylam) {
  // ~1 km hassasiyet yeterli; tam konum saklanmaz ve gönderilmez
  depoYaz("konum", { ad: ad, lat: Math.round(enlem * 100) / 100, lon: Math.round(boylam * 100) / 100 });
  yuruyusKartiniCiz();
}

// Şehir adını Open-Meteo'nun anahtarsız konum arama servisinde arar
sehirFormu.addEventListener("submit", async function (olay) {
  olay.preventDefault();
  const alan = sehirFormu.elements.sehir;
  if (formuDogrula(sehirFormu) !== null) {
    alan.focus();
    return;
  }
  const hataEtiketi = document.getElementById("sehir-adi-hata");
  yukleniyorGoster(havaDurumu, 1);
  try {
    const adres = "https://geocoding-api.open-meteo.com/v1/search?count=1&language=tr&countryCode=TR&name=" + encodeURIComponent(alan.value.trim());
    const yanit = await fetch(adres, zamanAsimi());
    if (!yanit.ok) {
      throw new Error("Konum arama yanıtı: " + yanit.status);
    }
    const veri = await yanit.json();
    if (!veri.results || veri.results.length === 0) {
      havaDurumu.replaceChildren();
      hataEtiketi.textContent = "Bu adla bir yer bulunamadı. Yazımı kontrol edin.";
      alan.closest(".alan").classList.add("alan--hatali");
      alan.setAttribute("aria-invalid", "true");
      alan.focus();
      return;
    }
    const yer = veri.results[0];
    const yerAdi = yer.admin1 && yer.admin1 !== yer.name ? yer.name + ", " + yer.admin1 : yer.name;
    sehirFormu.reset();
    konumuKaydet(metinAl(yerAdi, 60), yer.latitude, yer.longitude);
  } catch (hata) {
    hataKutusuGoster(havaDurumu, "Konum aranamadı. Bağlantınızı kontrol edip tekrar deneyin.", null);
  }
});

document.getElementById("konum-kullan").addEventListener("click", function () {
  if (!navigator.geolocation) {
    bildirimGoster("Tarayıcınız konum özelliğini desteklemiyor; şehir adını yazın.", "hata");
    return;
  }
  yukleniyorGoster(havaDurumu, 1);
  navigator.geolocation.getCurrentPosition(function (sonuc) {
    konumuKaydet("Konumunuz", sonuc.coords.latitude, sonuc.coords.longitude);
  }, function () {
    havaDurumu.replaceChildren();
    bildirimGoster("Konum izni verilmedi; şehir adını yazabilirsiniz.", "hata");
  }, { timeout: 10000, maximumAge: 600000 });
});


/* ---------- 6. Veterinerle paylaşma ----------
   Karne, kopru.js'deki fonksiyonlarla bir bağlantıya dönüştürülür.
   Adı ve telefonu bir sonraki paylaşımda tekrar yazmamak için saklanır. */

const paylasFormu = document.getElementById("paylas-formu");
const paylasSonucu = document.getElementById("paylas-sonuc");
const paylasBaglantisi = document.getElementById("paylas-baglanti");

function paylasFormunuHazirla() {
  const sahipBilgisi = depoOku("sahipBilgisi", { ad: "", tel: "" });
  paylasFormu.elements.sahipAd.value = sahipBilgisi.ad || "";
  paylasFormu.elements.sahipTel.value = sahipBilgisi.tel || "";
}

paylasFormu.addEventListener("submit", async function (olay) {
  olay.preventDefault();
  const ilkHataliAlan = formuDogrula(paylasFormu);
  if (ilkHataliAlan !== null) {
    ilkHataliAlan.focus();
    return;
  }
  const sahipAdi = paylasFormu.elements.sahipAd.value.trim();
  const sahipTelefonu = paylasFormu.elements.sahipTel.value.trim();
  depoYaz("sahipBilgisi", { ad: sahipAdi, tel: sahipTelefonu });

  const hayvan = seciliHayvan();
  let paylasilacaklar = hayvaninKayitlari(hayvan.id).sort(yenidenEskiye);
  if (paylasFormu.elements.sonYil.checked) {
    const birYilOnce = gunEkle(bugunMetni(), -365);
    paylasilacaklar = paylasilacaklar.filter(function (kayit) {
      return kayit.tarih >= birYilOnce;
    });
  }

  const baglanti = await paylasimLinkiOlustur(karneYukuOlustur(hayvan, paylasilacaklar, sahipAdi, sahipTelefonu));
  paylasBaglantisi.value = baglanti;

  // Çok uzun bağlantıları bazı uygulamalar kesebilir; o zaman kısaltma önerilir
  const kayitMetni = hayvan.ad + " için " + paylasilacaklar.length + " kayıt bağlantıya eklendi.";
  document.getElementById("paylas-uzunluk").textContent = baglanti.length > BAGLANTI_SINIRI
    ? kayitMetni + " Bağlantı uzun; bazı uygulamalar kesebilir. \"Yalnızca son 12 ay\" seçeneğini deneyin veya yedek dosyasını gönderin."
    : kayitMetni;

  const mesaj = hayvan.ad + " için Patikarne sağlık karnesi: " + baglanti;
  const klinik = depoOku("benimKlinigim", null, "object");
  const paylasWhatsapp = document.getElementById("paylas-whatsapp");
  paylasWhatsapp.href = whatsappLinki(klinik ? klinik.tel : "", mesaj);
  paylasWhatsapp.textContent = klinik && klinik.tel ? klinik.ad + " WhatsApp hattına gönder" : "WhatsApp ile gönder";
  document.getElementById("paylas-onizle").href = baglanti;
  paylasSonucu.hidden = false;
  document.getElementById("paylas-hazir").focus();
});

document.getElementById("paylas-dugmesi").addEventListener("click", async function () {
  const hayvan = seciliHayvan();
  const sonuc = await paylasVeyaKopyala(hayvan.ad + " · sağlık karnesi", hayvan.ad + " için Patikarne sağlık karnesi", paylasBaglantisi.value);
  if (sonuc === "kopyalandi") {
    bildirimGoster("Bağlantı panoya kopyalandı.");
  } else if (sonuc === "basarisiz") {
    document.getElementById("paylas-ayrinti").open = true;
    paylasBaglantisi.focus();
    bildirimGoster("Bağlantıyı seçip kopyalayın.", "hata");
  }
});

// Bağlantı kutusuna tıklayınca tamamı seçilsin
paylasBaglantisi.addEventListener("focus", function () {
  paylasBaglantisi.select();
});


/* ---------- 6b. Kliniğim, kayıp ilanı ve uygulama kurulumu ---------- */

// Klinik davet bağlantısıyla (sahip.html#klinik=...) gelindiyse kliniği kaydet
function klinikDavetiniIsle() {
  if (window.location.hash.indexOf("#klinik=") !== 0) {
    return;
  }
  const klinik = klinikDavetiniCoz(window.location.hash);
  // Adres çubuğundaki davet kodu temizlenir (sayfa yenilenince tekrar işlenmesin)
  history.replaceState(null, "", window.location.pathname + window.location.search);
  if (!klinik) {
    bildirimGoster("Klinik davet bağlantısı okunamadı.", "hata");
    return;
  }
  depoYaz("benimKlinigim", klinik);
  depoYaz("rol", "sahip");
  panelBaglantisiniAyarla();
  klinikRenginiUygula(klinik.renk || null);
  bildirimGoster(klinik.ad + " ile bağlantınız kuruldu.");
}

function klinigimiCiz() {
  const klinik = depoOku("benimKlinigim", null, "object");
  const rozet = document.getElementById("klinik-rozeti");
  const kart = document.getElementById("klinigim-karti");
  rozet.hidden = !klinik;
  kart.hidden = !klinik;
  if (!klinik) {
    return;
  }
  rozet.textContent = "Kliniğiniz: " + klinik.ad;

  const parcalar = [ogeOlustur("p", "klinigim__ad", klinik.ad)];
  const dugmeler = ogeOlustur("div", "dugme-grubu");
  if (klinik.tel) {
    const whatsapp = ogeOlustur("a", "dugme dugme--birincil", "WhatsApp'tan yazın");
    const hayvan = seciliHayvan();
    whatsapp.href = whatsappLinki(klinik.tel, "Merhaba, " + (hayvan ? hayvan.ad + " için " : "") + "randevu almak istiyorum.");
    whatsapp.target = "_blank";
    whatsapp.rel = "noopener";
    dugmeler.appendChild(whatsapp);
    const ara = ogeOlustur("a", "dugme dugme--ikincil", "Arayın");
    ara.href = "tel:+" + klinik.tel;
    dugmeler.appendChild(ara);
  } else if (klinik.demo) {
    parcalar.push(ogeOlustur("p", "kucuk-metin ikincil-metin", "Bu örnek bir kliniktir. Kendi kliniğiniz size davet bağlantısı gönderdiğinde WhatsApp ve arama düğmeleri burada görünür."));
  }
  // Telefon yoksa asıl işlem karneyi göndermektir; o zaman birincil düğme olur
  const gonder = ogeOlustur("button", klinik.tel ? "dugme dugme--ikincil" : "dugme dugme--birincil", "Karnemi kliniğe gönder");
  gonder.type = "button";
  gonder.dataset.sekmeyeGit = "paylas";
  dugmeler.appendChild(gonder);
  parcalar.push(dugmeler);

  const kaldir = ogeOlustur("button", "metin-dugmesi kucuk-metin klinigim__kaldir", "Klinik bağlantısını kaldır");
  kaldir.type = "button";
  kaldir.addEventListener("click", function () {
    if (window.confirm(klinik.ad + " ile bağlantı kaldırılsın mı? Kayıtlarınız silinmez.")) {
      depoSil("benimKlinigim");
      klinikRenginiUygula(null);
      ekraniGuncelle();
    }
  });
  parcalar.push(kaldir);
  document.getElementById("klinigim-icerik").replaceChildren(...parcalar);
}

// --- Bakıcı notu: bakım talimatları bir bağlantıya dönüştürülür ---

const bakiciFormu = document.getElementById("bakici-formu");

function bakiciFormunuHazirla() {
  const hayvan = seciliHayvan();
  const onceki = depoOku("bakiciNotu", null, "object");
  const sahipBilgisi = depoOku("sahipBilgisi", { ad: "", tel: "" });
  bakiciFormu.reset();
  formHatalariniTemizle(bakiciFormu);
  document.getElementById("bakici-sonuc").hidden = true;
  const alanlar = bakiciFormu.elements;
  alanlar.baslangic.min = bugunMetni();
  alanlar.bitis.min = bugunMetni();
  alanlar.tel.value = sahipBilgisi.tel || "";
  alanlar.ad.value = sahipBilgisi.ad || "";
  if (onceki && onceki.hayvanId === hayvan.id) {
    ["baslangic", "bitis", "beslenme", "ilaclar", "aliskanliklar", "notlar"].forEach(function (ad) {
      alanlar[ad].value = onceki[ad] || "";
    });
  } else if (hayvan.mama) {
    // Mama takibi varsa beslenme satırı hazır gelir
    alanlar.beslenme.value = "Günde " + hayvan.mama.gunlukGram + " g mama. Suyunu her gün tazeleyin.";
  }
}

bakiciFormu.addEventListener("submit", async function (olay) {
  olay.preventDefault();
  let ilkHataliAlan = formuDogrula(bakiciFormu);
  const alanlar = bakiciFormu.elements;
  if (alanlar.baslangic.value && alanlar.bitis.value && alanlar.bitis.value < alanlar.baslangic.value) {
    document.getElementById("bakici-bitis-hata").textContent = "Bitiş, başlangıçtan önce olamaz.";
    alanlar.bitis.closest(".alan").classList.add("alan--hatali");
    alanlar.bitis.setAttribute("aria-invalid", "true");
    if (ilkHataliAlan === null) {
      ilkHataliAlan = alanlar.bitis;
    }
  }
  if (ilkHataliAlan !== null) {
    ilkHataliAlan.focus();
    return;
  }

  const hayvan = seciliHayvan();
  const bakim = {
    baslangic: alanlar.baslangic.value,
    bitis: alanlar.bitis.value,
    beslenme: alanlar.beslenme.value.trim(),
    ilaclar: alanlar.ilaclar.value.trim(),
    aliskanliklar: alanlar.aliskanliklar.value.trim(),
    notlar: alanlar.notlar.value.trim()
  };
  depoYaz("bakiciNotu", Object.assign({ hayvanId: hayvan.id }, bakim));
  depoYaz("sahipBilgisi", { ad: alanlar.ad.value.trim(), tel: alanlar.tel.value.trim() });

  const baglanti = await paylasimLinkiOlustur(bakiciYukuOlustur(hayvan, bakim, alanlar.ad.value, alanlar.tel.value, depoOku("benimKlinigim", null, "object")));
  document.getElementById("bakici-baglanti").value = baglanti;
  document.getElementById("bakici-whatsapp").href = whatsappLinki("", hayvan.ad + " için bakım notları: " + baglanti);
  document.getElementById("bakici-onizle").href = baglanti;
  document.getElementById("bakici-sonuc").hidden = false;
  document.getElementById("bakici-hazir").focus();
});

document.getElementById("bakici-kopyala").addEventListener("click", async function () {
  const girdi = document.getElementById("bakici-baglanti");
  const sonuc = await panoyaKopyala(girdi.value);
  if (sonuc === "kopyalandi") {
    bildirimGoster("Bakıcı bağlantısı kopyalandı.");
  } else {
    document.getElementById("bakici-ayrinti").open = true;
    girdi.focus();
    bildirimGoster("Bağlantıyı seçip kopyalayın.", "hata");
  }
});

document.getElementById("bakici-baglanti").addEventListener("focus", function (olay) {
  olay.target.select();
});

// --- Kayıp ilanı: bilgiler kaydedilir, afis.html sayfası A4 ilanı çizer ---

const kayipFormu = document.getElementById("kayip-formu");

function kayipFormunuHazirla() {
  const hayvan = seciliHayvan();
  const onceki = depoOku("kayipIlani", null, "object");
  kayipFormu.reset();
  formHatalariniTemizle(kayipFormu);
  kayipFormu.elements.tarih.max = bugunMetni();
  kayipFormu.elements.tarih.value = bugunMetni();
  const sahipBilgisi = depoOku("sahipBilgisi", { tel: "" });
  kayipFormu.elements.tel.value = (onceki && onceki.tel) || sahipBilgisi.tel || "";
  if (onceki && onceki.hayvanId === hayvan.id) {
    kayipFormu.elements.yer.value = onceki.yer;
    kayipFormu.elements.tarih.value = onceki.tarih;
    kayipFormu.elements.odul.value = onceki.odul;
    kayipFormu.elements.aciklama.value = onceki.aciklama;
  }
}

kayipFormu.addEventListener("submit", function (olay) {
  olay.preventDefault();
  const ilkHataliAlan = formuDogrula(kayipFormu);
  if (ilkHataliAlan !== null) {
    ilkHataliAlan.focus();
    return;
  }
  const alanlar = kayipFormu.elements;
  depoYaz("kayipIlani", {
    hayvanId: seciliHayvanId,
    yer: alanlar.yer.value.trim(),
    tarih: alanlar.tarih.value,
    tel: alanlar.tel.value.trim(),
    odul: alanlar.odul.value.trim(),
    aciklama: alanlar.aciklama.value.trim()
  });
  window.location.href = "afis.html#kayip";
});

// --- Uygulama olarak kurulum kartı ---

function kurulumKartiniCiz() {
  const icerik = document.getElementById("kurulum-icerik");
  if (uygulamaOlarakAcikMi()) {
    icerik.replaceChildren(ogeOlustur("p", "durum-var", "Patikarne'yi uygulama olarak kullanıyorsunuz."));
    return;
  }
  if (kurulumIstegi) {
    const dugme = ogeOlustur("button", "dugme dugme--birincil", "Uygulamayı yükle");
    dugme.type = "button";
    dugme.addEventListener("click", async function () {
      kurulumIstegi.prompt();
      await kurulumIstegi.userChoice;
      kurulumIstegi = null;
      kurulumKartiniCiz();
    });
    icerik.replaceChildren(dugme);
    return;
  }
  const yonerge = iPhoneMu()
    ? "Safari'de alttaki Paylaş simgesine, ardından \"Ana Ekrana Ekle\"ye dokunun."
    : "Tarayıcınızın menüsünden \"Uygulamayı yükle\" veya \"Ana ekrana ekle\" seçeneğini kullanın.";
  icerik.replaceChildren(ogeOlustur("p", "kucuk-metin ikincil-metin", yonerge));
}

// Chrome "yüklenebilir" dediğinde kart düğmeyle yenilenir
document.addEventListener("kurulum-hazir", kurulumKartiniCiz);


/* ---------- 7. Örnek veriler, yedekleme ve silme ---------- */

function ornekVerileriYukle() {
  const bugun = bugunMetni();
  const maya = hayvanTemizle({ id: kimlikUret(), ad: "Maya", tur: "kopek", irk: "Shiba inu", dogumTarihi: gunEkle(bugun, -1150), cinsiyet: "disi", demo: true,
    mama: { paketKg: 7.5, gunlukGram: 180, baslangic: gunEkle(bugun, -12) } });
  const pamuk = hayvanTemizle({ id: kimlikUret(), ad: "Pamuk", tur: "kedi", irk: "Van kedisi", dogumTarihi: gunEkle(bugun, -800), cinsiyet: "disi", alerjiler: "Tavuk proteinine hassasiyet", demo: true });

  // gunOnce: kaç gün önce yapıldı, sonrakiGun: bugünden kaç gün sonra (null: yok)
  function ornekKayit(hayvan, tip, baslik, gunOnce, sonrakiGun, kg, not) {
    return kayitTemizle({
      id: kimlikUret(), hayvanId: hayvan.id, tip: tip, baslik: baslik,
      tarih: gunEkle(bugun, -gunOnce),
      sonrakiTarih: sonrakiGun === null ? null : gunEkle(bugun, sonrakiGun),
      kg: kg, not: not || "", kaynak: "sahip", demo: true
    });
  }

  const ornekKayitlar = [
    ornekKayit(maya, "asi", "Kuduz aşısı", 715, -350),
    ornekKayit(maya, "asi", "Kuduz aşısı", 350, 15),
    ornekKayit(maya, "asi", "Karma aşı (DHPPi/L)", 330, 35),
    ornekKayit(maya, "parazit", "İç parazit uygulaması", 85, 5),
    ornekKayit(maya, "parazit", "Dış parazit uygulaması", 25, 5),
    ornekKayit(maya, "ziyaret", "Genel muayene", 120, 62, null, "Diş taşı başlangıcı; altı ay sonra diş kontrolü önerildi."),
    ornekKayit(maya, "tartim", "Tartım", 200, null, 9.4),
    ornekKayit(maya, "tartim", "Tartım", 85, null, 9.8),
    ornekKayit(maya, "tartim", "Tartım", 10, null, 10.1),
    ornekKayit(pamuk, "asi", "Karma aşı (FVRCP)", 368, -3),
    ornekKayit(pamuk, "parazit", "İç parazit uygulaması", 60, 30),
    ornekKayit(pamuk, "tartim", "Tartım", 60, null, 3.9)
  ];

  // Kliniğim kartını göstermek için örnek klinik (kendi kliniğiniz varsa dokunulmaz)
  if (!depoOku("benimKlinigim", null, "object")) {
    depoYaz("benimKlinigim", { ad: "Örnek Veteriner Kliniği", tel: "", renk: "", demo: true });
  }

  hayvanlar = hayvanlar.concat([maya, pamuk]);
  kayitlar = kayitlar.concat(ornekKayitlar);
  if (!verileriKaydet()) {
    return;
  }
  seciliHayvanId = maya.id;
  depoYaz("seciliHayvan", seciliHayvanId);
  ekraniGuncelle();
  bildirimGoster("Örnek veriler yüklendi: Maya ve Pamuk.");
}

function ornekVerileriKaldir() {
  hayvanlar = hayvanlar.filter(function (hayvan) {
    return !hayvan.demo;
  });
  kayitlar = kayitlar.filter(function (kayit) {
    return !kayit.demo;
  });
  const klinik = depoOku("benimKlinigim", null, "object");
  if (klinik && klinik.demo) {
    depoSil("benimKlinigim");
  }
  verileriKaydet();
  ekraniGuncelle();
  bildirimGoster("Örnek veriler kaldırıldı.");
}

function yedegiIndir() {
  const yedek = {
    uygulama: "patikarne",
    surum: 1,
    olusturma: bugunMetni(),
    hayvanlar: hayvanlar,
    kayitlar: kayitlar
  };
  dosyaIndir("patikarne-yedek-" + bugunMetni() + ".json", JSON.stringify(yedek, null, 2), "application/json");
  bildirimGoster("Yedek dosyası indirildi.");
}

async function yedektenYukle(dosyaGirdisi) {
  const dosya = dosyaGirdisi.files[0];
  dosyaGirdisi.value = ""; // Aynı dosya tekrar seçilebilsin
  if (!dosya) {
    return;
  }
  if (dosya.size > 10 * 1024 * 1024) {
    bildirimGoster("Dosya çok büyük; bu bir Patikarne yedeği değil gibi görünüyor.", "hata");
    return;
  }

  let temizVeri = null;
  try {
    const metin = await dosya.text();
    temizVeri = yedekVerisiniTemizle(JSON.parse(metin));
  } catch (hata) {
    temizVeri = null;
  }
  if (temizVeri === null || temizVeri.hayvanlar.length === 0) {
    bildirimGoster("Dosya okunamadı: geçerli bir Patikarne yedeği seçin.", "hata");
    return;
  }

  const soru = "Yedekte " + temizVeri.hayvanlar.length + " hayvan ve " + temizVeri.kayitlar.length +
    " kayıt var. Bu cihazdaki mevcut kayıtların yerini alsın mı?";
  if (hayvanlar.length > 0 && !window.confirm(soru)) {
    return;
  }
  const oncekiHayvanlar = hayvanlar;
  const oncekiKayitlar = kayitlar;
  hayvanlar = temizVeri.hayvanlar;
  kayitlar = temizVeri.kayitlar;
  if (!verileriKaydet()) {
    hayvanlar = oncekiHayvanlar;
    kayitlar = oncekiKayitlar;
    return;
  }
  seciliHayvanId = hayvanlar[0].id;
  depoYaz("seciliHayvan", seciliHayvanId);
  sekmeyiAc("ozet");
  ekraniGuncelle();
  bildirimGoster(hayvanlar.length + " hayvan ve " + kayitlar.length + " kayıt geri yüklendi.");
}

// Gizlilik sayfasında söz verildiği gibi Patikarne'nin bu cihazda tuttuğu her şeyi siler
// (yalnızca açık/koyu tema tercihi kalır)
function tumVerileriSil() {
  if (!window.confirm("Bu cihazdaki bütün Patikarne verileri silinsin mi? Hayvanlar, kayıtlar, adınız ve telefonunuz, klinik bağlantınız, bakıcı ve kayıp ilanı notları ile klinik paneli verileri kaldırılır. Yedeğiniz yoksa bu işlem geri alınamaz.")) {
    return;
  }
  depoyuTemizle();
  hayvanlar = [];
  kayitlar = [];
  depoYaz("rol", "sahip");
  klinikRenginiUygula(null);
  // Açık formlarda kalan ad, telefon ve notlar da temizlenir; sonuç kutuları gizlenir
  [paylasFormu, kayipFormu, bakiciFormu].forEach(function (form) {
    form.reset();
  });
  document.getElementById("paylas-sonuc").hidden = true;
  document.getElementById("bakici-sonuc").hidden = true;
  sekmeyiAc("ozet");
  ekraniGuncelle();
  bildirimGoster("Bu cihazdaki bütün Patikarne verileri silindi.");
}

document.getElementById("ornek-yukle").addEventListener("click", ornekVerileriYukle);
document.getElementById("ornekleri-kaldir").addEventListener("click", ornekVerileriKaldir);
document.getElementById("yedek-indir").addEventListener("click", yedegiIndir);
document.getElementById("hepsini-sil").addEventListener("click", tumVerileriSil);
document.querySelectorAll("[data-yedek-yukle]").forEach(function (girdi) {
  girdi.addEventListener("change", function () {
    yedektenYukle(girdi);
  });
});


/* ---------- Başlat ---------- */

// Sahip paneline doğrudan gelen kullanıcının rolü hatırlanır
if (depoOku("rol", null, "string") === null) {
  depoYaz("rol", "sahip");
  panelBaglantisiniAyarla();
}

canliDogrulamayiKur(kayitFormu);
canliDogrulamayiKur(hayvanFormu);
canliDogrulamayiKur(paylasFormu);
canliDogrulamayiKur(mamaFormu);
canliDogrulamayiKur(sehirFormu);
canliDogrulamayiKur(kayipFormu);
canliDogrulamayiKur(bakiciFormu);
klinikDavetiniIsle();
kurulumKartiniCiz();
paylasFormunuHazirla();
kayitFormunuHazirla();
irkOnerileriniYukle();
ekraniGuncelle();

// "sahip.html#karne" gibi bağlantılar ilgili sekmeyi açar. "sahip.html#kayip-karti" gibi bir
// araç kartı adresi ise Araçlar sekmesini açar, o kartı açık getirir ve ona kaydırır.
// Sayfa zaten açıkken yalnızca # kısmı değişirse sayfa yenilenmez; "hashchange" olayı yakalanır.
function sekmeyiAdrestenAc() {
  const ad = window.location.hash.slice(1);
  if (ad === "") {
    return;
  }
  if (document.getElementById("sekme-" + ad)) {
    sekmeyiAc(ad);
    return;
  }
  const kart = document.getElementById(ad);
  const panel = kart && kart.tagName === "DETAILS" ? kart.closest(".sekme-paneli") : null;
  if (panel && !kart.hidden) {
    sekmeyiAc(panel.id.replace("sekme-", ""));
    kart.open = true;
    kart.scrollIntoView({ block: "start" });
  }
}
// Sayfa açıkken bir klinik davet bağlantısına (#klinik=…) dokunulursa da davet işlenir
window.addEventListener("hashchange", function () {
  if (window.location.hash.indexOf("#klinik=") === 0) {
    klinikDavetiniIsle();
    ekraniGuncelle();
  } else {
    sekmeyiAdrestenAc();
  }
});
sekmeyiAdrestenAc();
