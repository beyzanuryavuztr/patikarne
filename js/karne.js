/* karne.js
   Paylaşım bağlantısıyla açılan sayfa (karne.html#veri=...).
   1. Bağlantıdaki veri kopru.js ile çözülür ve temizlenir.
   2. Karne salt okunur olarak gösterilir; yazdırılabilir (A4).
   3. Gelen verinin türüne göre eylem sunulur:
      - "karne" (sahipten): klinik hasta listesine ekleme
      - "islem" (klinikten): sahibin karnesine ekleme
      - "bakici" (sahipten bakıcıya): bakım talimatları ve arama düğmeleri
   Hangi düğmenin görüneceğine kayıtlı rol değil, bağlantının türü karar verir;
   böylece iki rol aynı tarayıcıda denenebilir. */

const karneIcerik = document.getElementById("karne-icerik");
const karneDurum = document.getElementById("karne-durum");
const karneEylemleri = document.getElementById("karne-eylemleri");
const karneBos = document.getElementById("karne-bos");

const CINSIYET_ADLARI = { disi: "Dişi", erkek: "Erkek" };


/* ---------- 1. Karneyi çizme ---------- */

function karneBilgileriniCiz(yuk) {
  const hayvan = yuk.hayvan;
  document.getElementById("karne-hayvan-adi").textContent = hayvan.ad;
  const turAdi = hayvan.tur === "kedi" ? "Kedi" : "Köpek";
  document.getElementById("karne-hayvan-ozet").textContent = [turAdi, hayvan.irk].filter(Boolean).join(" · ");
  document.getElementById("karne-damga").textContent = yuk.tarih ? tarihGoster(yuk.tarih) : "Paylaşım";

  const satirlar = [
    ["Doğum tarihi", tarihGoster(hayvan.dogumTarihi)],
    ["Cinsiyet", CINSIYET_ADLARI[hayvan.cinsiyet] || ""],
    ["Mikroçip", hayvan.mikrocip],
    ["Alerji / sürekli ilaç", hayvan.alerjiler],
    ["Sahibi", yuk.sahip.ad],
    ["Klinik", yuk.klinik.ad]
  ];
  const tanimlar = [];
  satirlar.forEach(function (satir) {
    if (satir[1]) {
      tanimlar.push(ogeOlustur("dt", null, satir[0]));
      tanimlar.push(ogeOlustur("dd", null, satir[1]));
    }
  });
  document.getElementById("karne-bilgileri").replaceChildren(...tanimlar);
}

// Telefonda tablo satırları karta dönüşür; her hücrenin etiketi data-etiket ile CSS'e verilir
function hucreOlustur(etiket, metin) {
  const hucre = ogeOlustur("td", null, metin);
  hucre.dataset.etiket = etiket;
  return hucre;
}

function karneSatirlariniCiz(kayitlar) {
  const sirali = kayitlar.slice().sort(function (a, b) {
    return b.tarih.localeCompare(a.tarih);
  });
  const satirlar = sirali.map(function (kayit) {
    const satir = document.createElement("tr");
    satir.appendChild(hucreOlustur("Tür", KAYIT_TIP_ADLARI[kayit.tip]));
    const uygulama = kayit.kg !== null ? kayit.baslik + " · " + kayit.kg.toLocaleString("tr-TR") + " kg" : kayit.baslik;
    satir.appendChild(hucreOlustur("Uygulama", uygulama));
    satir.appendChild(hucreOlustur("Tarih", tarihGoster(kayit.tarih)));
    satir.appendChild(hucreOlustur("Sonraki", kayit.sonrakiTarih ? tarihGoster(kayit.sonrakiTarih) : "—"));
    satir.appendChild(hucreOlustur("Not", kayit.not || "—"));
    return satir;
  });
  document.getElementById("karne-satirlari").replaceChildren(...satirlar);
  document.getElementById("karne-kayit-yok").hidden = kayitlar.length > 0;
  document.querySelector(".karne-tablosu").hidden = kayitlar.length === 0;
}


/* ---------- 2. Eylemler ---------- */

function eylemDugmesi(metin, sinif, tiklaninca) {
  const dugme = ogeOlustur("button", "dugme " + sinif, metin);
  dugme.type = "button";
  dugme.addEventListener("click", tiklaninca);
  return dugme;
}

function yazdirDugmesi() {
  return eylemDugmesi("Yazdır veya PDF kaydet", "dugme--ikincil", function () {
    window.print();
  });
}

// Sahipten gelen karne → klinik hasta listesine eklenir (aynı hayvan varsa güncellenir)
function hastaListesineEkle(yuk) {
  const hastalar = depoOku("hastalar", []);
  const mevcut = hastalar.find(function (hasta) {
    return hasta && hasta.id === yuk.hayvan.id;
  });
  const hasta = mevcut || { id: yuk.hayvan.id, kayitlar: [] };
  if (!Array.isArray(hasta.kayitlar)) {
    hasta.kayitlar = [];
  }

  hasta.ad = yuk.hayvan.ad;
  hasta.tur = yuk.hayvan.tur;
  hasta.irk = yuk.hayvan.irk;
  hasta.dogumTarihi = yuk.hayvan.dogumTarihi;
  hasta.cinsiyet = yuk.hayvan.cinsiyet;
  hasta.alerjiler = yuk.hayvan.alerjiler;
  hasta.mikrocip = yuk.hayvan.mikrocip;
  hasta.sahipAd = yuk.sahip.ad;
  hasta.sahipTel = yuk.sahip.tel;
  hasta.guncelleme = bugunMetni();

  // Aynı kimlikli kayıt tekrar eklenmez
  const mevcutKimlikler = hasta.kayitlar.map(function (kayit) {
    return kayit.id;
  });
  const yeniKayitlar = yuk.kayitlar.filter(function (kayit) {
    return mevcutKimlikler.indexOf(kayit.id) === -1;
  });
  hasta.kayitlar = hasta.kayitlar.concat(yeniKayitlar);

  if (!mevcut) {
    hastalar.push(hasta);
  }
  if (!depoYaz("hastalar", hastalar)) {
    bildirimGoster("Kaydedilemedi: tarayıcı hafızası dolu.", "hata");
    return;
  }
  sonucMesajiGoster(
    mevcut ? hasta.ad + " güncellendi; " + yeniKayitlar.length + " yeni kayıt eklendi." : hasta.ad + " hasta listenize eklendi.",
    "Klinik paneline git", "veteriner.html"
  );
}

// Klinikten gelen işlem → sahibin seçtiği hayvanın karnesine eklenir
function karnemeEkle(yuk, hedefHayvanId) {
  const hayvanlar = depoOku("hayvanlar", []).map(hayvanTemizle).filter(Boolean);
  const kayitlar = depoOku("kayitlar", []).map(kayitTemizle).filter(Boolean);

  let hedefId = hedefHayvanId;
  if (hedefId === "yeni") {
    // Aynı kimlikte bir hayvan varsa çakışmasın diye yeni kimlik verilir
    const kimlikKullanimdaMi = hayvanlar.some(function (h) {
      return h.id === yuk.hayvan.id;
    });
    const yeniHayvan = Object.assign({}, yuk.hayvan, { id: kimlikKullanimdaMi ? kimlikUret() : yuk.hayvan.id });
    hayvanlar.push(yeniHayvan);
    hedefId = yeniHayvan.id;
  }

  const mevcutKimlikler = kayitlar.map(function (kayit) {
    return kayit.id;
  });
  const eklenecekler = yuk.kayitlar.filter(function (kayit) {
    return mevcutKimlikler.indexOf(kayit.id) === -1;
  }).map(function (kayit) {
    return Object.assign({}, kayit, { hayvanId: hedefId });
  });

  const basariliMi = depoYaz("hayvanlar", hayvanlar) && depoYaz("kayitlar", kayitlar.concat(eklenecekler));
  if (!basariliMi) {
    bildirimGoster("Kaydedilemedi: tarayıcı hafızası dolu.", "hata");
    return;
  }
  depoYaz("seciliHayvan", hedefId);
  const hedefAd = hayvanlar.find(function (h) {
    return h.id === hedefId;
  }).ad;
  sonucMesajiGoster(
    eklenecekler.length > 0 ? eklenecekler.length + " kayıt " + hedefAd + " karnesine eklendi." : "Bu kayıtlar zaten karnenizde.",
    "Karneme git", "sahip.html"
  );
}

function sonucMesajiGoster(mesaj, linkMetni, linkAdresi) {
  const kutu = ogeOlustur("div", "basari-paneli");
  kutu.setAttribute("tabindex", "-1");
  kutu.appendChild(ogeOlustur("h3", null, mesaj));
  const link = ogeOlustur("a", "ok-linki", linkMetni);
  link.href = linkAdresi;
  kutu.appendChild(link);
  karneEylemleri.replaceChildren(kutu, yazdirDugmesi());
  kutu.focus();
  bildirimGoster(mesaj);
}

function karneEylemleriniCiz(yuk) {
  const kutu = ogeOlustur("div", "eylem-kutusu");
  kutu.appendChild(ogeOlustur("h2", "eylem-kutusu__baslik", "Hasta listenize ekleyin"));
  kutu.appendChild(ogeOlustur("p", null, "Bu karne veteriner kliniğiyle paylaşılmak üzere hazırlandı. Kliniğinizin panelinde hasta olarak görünür; aşı tarihleri hatırlatma listesine girer."));
  if (depoOku("rol", null, "string") !== "veteriner") {
    const not = ogeOlustur("p", "kucuk-metin ikincil-metin", "Klinik değilseniz karneyi görüntüleyip yazdırabilirsiniz. ");
    const rolLinki = ogeOlustur("a", null, "Rolü değiştir");
    rolLinki.href = "index.html#rol";
    not.appendChild(rolLinki);
    kutu.appendChild(not);
  }
  const dugmeler = ogeOlustur("div", "dugme-grubu");
  dugmeler.appendChild(eylemDugmesi("Hasta listeme ekle", "dugme--birincil", function () {
    hastaListesineEkle(yuk);
  }));
  dugmeler.appendChild(yazdirDugmesi());
  kutu.appendChild(dugmeler);
  karneEylemleri.replaceChildren(kutu);
}

function islemEylemleriniCiz(yuk) {
  const hayvanlar = depoOku("hayvanlar", []).map(hayvanTemizle).filter(Boolean);
  const kutu = ogeOlustur("div", "eylem-kutusu");
  kutu.appendChild(ogeOlustur("h2", "eylem-kutusu__baslik", "Karnenize ekleyin"));
  kutu.appendChild(ogeOlustur("p", null, "Kayıtlar \"Klinikten · doğrulanmadı\" etiketiyle karnenize eklenir. Bir sorun görürseniz kliniğinizle görüşün."));

  // Bu tarayıcıda hiç hayvan yoksa: büyük olasılıkla bağlantı başka bir tarayıcıda açıldı
  if (hayvanlar.length === 0) {
    const uyari = ogeOlustur("div", "not-kutusu not-kutusu--uyari");
    uyari.appendChild(ogeOlustur("p", null, "Bu tarayıcıda kayıtlı bir hayvan bulunamadı. Patikarne'yi başka bir tarayıcıda kullanıyorsanız (ya da bağlantı Instagram, Telegram gibi bir uygulamanın içinde açıldıysa) bağlantıyı kopyalayıp o tarayıcıda açın."));
    kutu.appendChild(uyari);
    const dugmeler = ogeOlustur("div", "dugme-grubu");
    dugmeler.appendChild(eylemDugmesi("Bağlantıyı kopyala", "dugme--ikincil", async function () {
      const sonuc = await panoyaKopyala(window.location.href);
      bildirimGoster(sonuc === "kopyalandi" ? "Bağlantı kopyalandı." : "Adres çubuğundaki bağlantıyı kopyalayın.", sonuc === "kopyalandi" ? "" : "hata");
    }));
    dugmeler.appendChild(eylemDugmesi(yuk.hayvan.ad + " adıyla yeni karne oluştur", "dugme--birincil", function () {
      karnemeEkle(yuk, "yeni");
    }));
    kutu.appendChild(dugmeler);
    karneEylemleri.replaceChildren(kutu);
    return;
  }

  // Hangi hayvana eklenecek? Önce aynı kimlik, sonra aynı ad aranır
  const alan = ogeOlustur("div", "alan");
  const etiket = ogeOlustur("label", "alan__etiket", "Hangi hayvanınıza eklensin?");
  etiket.htmlFor = "hedef-hayvan";
  const secim = ogeOlustur("select", "alan__girdi");
  secim.id = "hedef-hayvan";
  let onerilen = "yeni";
  hayvanlar.forEach(function (hayvan) {
    const secenek = ogeOlustur("option", null, hayvan.ad);
    secenek.value = hayvan.id;
    secim.appendChild(secenek);
    if (hayvan.id === yuk.hayvan.id) {
      onerilen = hayvan.id;
    } else if (onerilen === "yeni" && aramaMetni(hayvan.ad) === aramaMetni(yuk.hayvan.ad)) {
      onerilen = hayvan.id;
    }
  });
  const yeniSecenek = ogeOlustur("option", null, "Yeni karne oluştur: " + yuk.hayvan.ad);
  yeniSecenek.value = "yeni";
  secim.appendChild(yeniSecenek);
  secim.value = onerilen;
  alan.appendChild(etiket);
  alan.appendChild(secim);
  kutu.appendChild(alan);

  const dugmeler = ogeOlustur("div", "dugme-grubu");
  dugmeler.appendChild(eylemDugmesi("Karneme ekle", "dugme--birincil", function () {
    karnemeEkle(yuk, secim.value);
  }));
  dugmeler.appendChild(yazdirDugmesi());
  kutu.appendChild(dugmeler);
  karneEylemleri.replaceChildren(kutu);
}


/* ---------- 3. Sayfayı bağlantıya göre hazırlama ---------- */

async function karneSayfasiniHazirla() {
  const hashVarMi = window.location.hash.length > 1;
  const yuk = hashVarMi ? await paylasimYukunuCoz(window.location.hash) : null;

  karneBos.hidden = hashVarMi;
  karneIcerik.hidden = yuk === null;
  karneEylemleri.hidden = yuk === null;
  karneDurum.replaceChildren();

  if (!hashVarMi) {
    return;
  }
  if (yuk === null) {
    const hata = ogeOlustur("div", "hata-kutusu");
    hata.setAttribute("role", "alert");
    hata.appendChild(ogeOlustur("p", "hata-kutusu__baslik", "Bu bağlantı açılamadı"));
    hata.appendChild(ogeOlustur("p", null, "Bağlantı eksik kopyalanmış ya da değiştirilmiş olabilir. Gönderen kişiden bağlantıyı yeniden istemeniz yeterli."));
    karneDurum.replaceChildren(hata);
    return;
  }

  if (yuk.tip === "karne") {
    document.getElementById("karne-ust-baslik").textContent = "Paylaşılan karne";
    document.getElementById("sayfa-baslik").textContent = yuk.hayvan.ad + " · sağlık karnesi";
    document.getElementById("karne-aciklama").textContent = (yuk.sahip.ad ? yuk.sahip.ad + " tarafından" : "Hayvan sahibi tarafından") + " paylaşıldı.";
    document.title = yuk.hayvan.ad + " · sağlık karnesi — Patikarne";
  } else {
    document.getElementById("karne-ust-baslik").textContent = "Klinik kaydı";
    document.getElementById("sayfa-baslik").textContent = (yuk.klinik.ad || "Kliniğiniz") + " size bir kayıt gönderdi";
    document.getElementById("karne-aciklama").textContent = yuk.hayvan.ad + " için muayenede yapılan işlemler aşağıda.";
    document.title = "Klinik kaydı · " + yuk.hayvan.ad + " — Patikarne";
  }

  karneBilgileriniCiz(yuk);
  const bakimNotu = document.getElementById("bakim-notu");
  bakimNotu.hidden = yuk.tip !== "bakici";

  if (yuk.tip === "bakici") {
    document.getElementById("karne-ust-baslik").textContent = "Bakım notu";
    document.getElementById("sayfa-baslik").textContent = yuk.hayvan.ad + " için bakım notu";
    document.getElementById("karne-aciklama").textContent = (yuk.sahip.ad || "Sahibi") + " sizin için hazırladı. Teşekkürler.";
    document.title = yuk.hayvan.ad + " · bakım notu — Patikarne";
    document.querySelector(".karne-tablosu").hidden = true;
    document.getElementById("karne-kayit-yok").hidden = true;
    bakimNotunuCiz(yuk);
    bakiciEylemleriniCiz(yuk);
    return;
  }

  karneSatirlariniCiz(yuk.kayitlar);
  if (yuk.tip === "karne") {
    karneEylemleriniCiz(yuk);
  } else {
    islemEylemleriniCiz(yuk);
  }
}


/* ---------- 4. Bakıcı notu görünümü ---------- */

function bakimNotunuCiz(yuk) {
  const bakim = yuk.bakim;
  const bolumler = [];
  if (bakim.baslangic && bakim.bitis) {
    bolumler.push(ogeOlustur("p", "bakim-notu__tarih", tarihGoster(bakim.baslangic) + " – " + tarihGoster(bakim.bitis)));
  }
  [
    ["Beslenme", bakim.beslenme],
    ["İlaçlar ve saatleri", bakim.ilaclar],
    ["Yürüyüş, oyun ve alışkanlıklar", bakim.aliskanliklar],
    ["Diğer notlar", bakim.notlar]
  ].forEach(function (bolum) {
    if (bolum[1]) {
      const kutu = ogeOlustur("section", "bakim-notu__bolum");
      kutu.appendChild(ogeOlustur("h3", null, bolum[0]));
      kutu.appendChild(ogeOlustur("p", null, bolum[1]));
      bolumler.push(kutu);
    }
  });
  if (yuk.hayvan.alerjiler) {
    const uyari = ogeOlustur("p", "not-kutusu not-kutusu--uyari", "Alerji / sürekli ilaç: " + yuk.hayvan.alerjiler);
    bolumler.push(uyari);
  }
  document.getElementById("bakim-notu").replaceChildren(...bolumler);
}

function aramaBaglantisi(metin, numara, sinif) {
  const link = ogeOlustur("a", "dugme " + sinif, metin);
  link.href = "tel:+" + numara;
  return link;
}

function bakiciEylemleriniCiz(yuk) {
  const kutu = ogeOlustur("div", "eylem-kutusu");
  kutu.appendChild(ogeOlustur("h2", "eylem-kutusu__baslik", "Bir sorun olursa"));
  kutu.appendChild(ogeOlustur("p", null, "Acil bir durumda önce kliniği, ardından sahibini arayın."));
  const dugmeler = ogeOlustur("div", "dugme-grubu");
  // Sıra metinle aynı: önce klinik (varsa birincil düğme), sonra sahibi
  if (yuk.klinik.tel) {
    dugmeler.appendChild(aramaBaglantisi((yuk.klinik.ad || "Kliniği") + " ara", yuk.klinik.tel, "dugme--birincil"));
  } else if (yuk.klinik.ad) {
    kutu.appendChild(ogeOlustur("p", "kucuk-metin ikincil-metin", "Kliniği: " + yuk.klinik.ad));
  }
  if (yuk.sahip.tel) {
    const sahipSinifi = yuk.klinik.tel ? "dugme--ikincil" : "dugme--birincil";
    dugmeler.appendChild(aramaBaglantisi((yuk.sahip.ad ? yuk.sahip.ad.split(" ")[0] : "Sahibini") + " ara", yuk.sahip.tel, sahipSinifi));
    const whatsapp = ogeOlustur("a", "dugme dugme--ikincil", "WhatsApp'tan yaz");
    whatsapp.href = whatsappLinki(yuk.sahip.tel, "Merhaba, " + yuk.hayvan.ad + " hakkında yazıyorum.");
    whatsapp.target = "_blank";
    whatsapp.rel = "noopener";
    dugmeler.appendChild(whatsapp);
  }
  dugmeler.appendChild(yazdirDugmesi());
  kutu.appendChild(dugmeler);
  karneEylemleri.replaceChildren(kutu);
}

// Aynı sekmede başka bir bağlantı açılırsa sayfa yenilenmeden güncellenir
window.addEventListener("hashchange", karneSayfasiniHazirla);

karneSayfasiniHazirla();
