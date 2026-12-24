/* kopru.js
   Patikarne'nin dış dünyayla veri alışverişi:
   1. Gelen verinin temizlenmesi: yedek dosyası (ve ileride paylaşım bağlantıları)
      dışarıdan geldiği için güvenilmez kabul edilir. Yalnızca bilinen alanlar,
      doğru türde ve makul uzunlukta ise alınır; geri kalan her şey atılır.
   2. Google Takvim bağlantısı (anahtarsız): yaklaşan tarihi telefonun takvimine ekler.
   3. Dosya indirme: yedek dosyasını kullanıcının cihazına kaydeder.
   4-6. Paylaşım bağlantısı, WhatsApp ve yaklaşan tarihler.
   7. Klinik davet bağlantısı (white-label: kliniğin adı ve rengiyle açılış).
   8. Takvim dosyası (.ics): iPhone ve Outlook takvimleri için.
   9. Excel/CSV'den hasta içe aktarma (klinik paneli). */

const KAYIT_TIPLERI = ["asi", "ilac", "parazit", "ziyaret", "tartim"];
const KAYIT_TIP_ADLARI = { asi: "Aşı", ilac: "İlaç", parazit: "Parazit", ziyaret: "Muayene", tartim: "Tartım" };


/* ---------- 1. Gelen veriyi temizleme ---------- */

// Metin değilse boş metin döner; uzunsa keser
function metinAl(deger, enFazla) {
  if (typeof deger !== "string") {
    return "";
  }
  return deger.trim().slice(0, enFazla);
}

// "YYYY-AA-GG" biçiminde geçerli bir tarih değilse null döner
function tarihAl(deger) {
  return tarihAyristir(deger) ? deger : null;
}

// Fotoğraf yalnızca küçük bir JPEG/PNG veri adresiyse kabul edilir
function fotoAl(deger) {
  const gecerliBaslangic = typeof deger === "string" &&
    (deger.indexOf("data:image/jpeg;base64,") === 0 || deger.indexOf("data:image/png;base64,") === 0);
  return gecerliBaslangic && deger.length < 400000 ? deger : null;
}

// Mama takibi: paket kilosu, günlük gram ve paketin açıldığı gün
function mamaTemizle(ham) {
  if (!ham || typeof ham !== "object") {
    return null;
  }
  const paketKg = Number(ham.paketKg);
  const gunlukGram = Number(ham.gunlukGram);
  const baslangic = tarihAl(ham.baslangic);
  if (!(paketKg > 0 && paketKg <= 50) || !(gunlukGram >= 5 && gunlukGram <= 2000) || baslangic === null) {
    return null;
  }
  return { paketKg: Math.round(paketKg * 10) / 10, gunlukGram: Math.round(gunlukGram), baslangic: baslangic };
}

function hayvanTemizle(ham) {
  if (!ham || typeof ham !== "object") {
    return null;
  }
  const ad = metinAl(ham.ad, 30);
  const tur = ham.tur === "kedi" || ham.tur === "kopek" ? ham.tur : null;
  if (ad === "" || tur === null) {
    return null; // Adı ve türü olmayan kayıt kullanılamaz
  }
  return {
    id: metinAl(ham.id, 60) || kimlikUret(),
    ad: ad,
    tur: tur,
    irk: metinAl(ham.irk, 40),
    dogumTarihi: tarihAl(ham.dogumTarihi),
    cinsiyet: ham.cinsiyet === "disi" || ham.cinsiyet === "erkek" ? ham.cinsiyet : "",
    mikrocip: /^\d{15}$/.test(ham.mikrocip) ? ham.mikrocip : "",
    alerjiler: metinAl(ham.alerjiler, 120),
    foto: fotoAl(ham.foto),
    mama: mamaTemizle(ham.mama),
    demo: ham.demo === true
  };
}

function kayitTemizle(ham) {
  if (!ham || typeof ham !== "object") {
    return null;
  }
  const tip = KAYIT_TIPLERI.indexOf(ham.tip) !== -1 ? ham.tip : null;
  const baslik = metinAl(ham.baslik, 60);
  const tarih = tarihAl(ham.tarih);
  if (tip === null || baslik === "" || tarih === null) {
    return null;
  }
  const kg = Number(ham.kg);
  return {
    id: metinAl(ham.id, 60) || kimlikUret(),
    hayvanId: metinAl(ham.hayvanId, 60),
    tip: tip,
    baslik: baslik,
    tarih: tarih,
    sonrakiTarih: tarihAl(ham.sonrakiTarih),
    kg: tip === "tartim" && kg > 0 && kg <= 150 ? Math.round(kg * 100) / 100 : null,
    not: metinAl(ham.not, 300),
    kaynak: ham.kaynak === "klinik" ? "klinik" : "sahip",
    klinikAdi: metinAl(ham.klinikAdi, 80),
    demo: ham.demo === true
  };
}

// Yedek dosyasının içeriğini temizler. Dosya Patikarne yedeği değilse null döner.
function yedekVerisiniTemizle(veri) {
  if (!veri || veri.uygulama !== "patikarne" || !Array.isArray(veri.hayvanlar) || !Array.isArray(veri.kayitlar)) {
    return null;
  }
  const hayvanlar = veri.hayvanlar.slice(0, 50).map(hayvanTemizle).filter(function (hayvan) {
    return hayvan !== null;
  });
  // Yalnızca yedekteki hayvanlara ait kayıtlar alınır
  const hayvanKimlikleri = hayvanlar.map(function (hayvan) {
    return hayvan.id;
  });
  const kayitlar = veri.kayitlar.slice(0, 2000).map(kayitTemizle).filter(function (kayit) {
    return kayit !== null && hayvanKimlikleri.indexOf(kayit.hayvanId) !== -1;
  });
  return { hayvanlar: hayvanlar, kayitlar: kayitlar };
}


/* ---------- 2. Google Takvim bağlantısı ----------
   Tüm gün süren bir etkinlik oluşturur. Bitiş tarihi Google'ın kuralı gereği
   bir sonraki gündür (ör. 5 Aralık için 20261205/20261206). */

function googleTakvimLinki(baslik, tarih, aciklama) {
  const baslangic = tarih.replace(/-/g, "");
  const bitis = gunEkle(tarih, 1).replace(/-/g, "");
  return "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    "&text=" + encodeURIComponent(baslik) +
    "&dates=" + baslangic + "/" + bitis +
    "&details=" + encodeURIComponent(aciklama) +
    "&ctz=Europe/Istanbul";
}


/* ---------- 3. Dosya indirme ---------- */

function dosyaIndir(dosyaAdi, icerik, turu) {
  const dosya = new Blob([icerik], { type: turu });
  const adres = URL.createObjectURL(dosya);
  const baglanti = document.createElement("a");
  baglanti.href = adres;
  baglanti.download = dosyaAdi;
  document.body.appendChild(baglanti);
  baglanti.click();
  baglanti.remove();
  // Tarayıcı indirmeyi başlattıktan sonra geçici adresi serbest bırak
  setTimeout(function () {
    URL.revokeObjectURL(adres);
  }, 1000);
}


/* ---------- 4. Paylaşım bağlantısı (iki paneli bağlayan köprü) ----------
   Sunucu olmadığı için veri bağlantının içinde taşınır:
   JSON → sıkıştırma → base64url → karne.html#veri=z.<kod>
   "#" işaretinden sonraki kısım tarayıcıda kalır, sunucuya hiç gönderilmez.
   Sıkıştırma tarayıcının kendi CompressionStream özelliğiyle yapılır (kütüphane değildir);
   desteklenmeyen eski tarayıcılarda sıkıştırmasız biçim kullanılır: #veri=<kod>.
   (btoa doğrudan metne uygulanamaz: "ş", "ğ" gibi harflerde hata verir; bu yüzden
   her zaman baytlar üzerinden çalışılır.) */

const BAGLANTI_SINIRI = 1800; // Mesajlaşma uygulamalarında güvenle açılan yaklaşık uzunluk

function baytlariBase64urlYap(baytlar) {
  let ikiliMetin = "";
  baytlar.forEach(function (bayt) {
    ikiliMetin += String.fromCharCode(bayt);
  });
  return btoa(ikiliMetin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64urlBaytlaraCevir(kod) {
  let base64 = kod.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4 !== 0) {
    base64 += "=";
  }
  const ikiliMetin = atob(base64);
  const baytlar = new Uint8Array(ikiliMetin.length);
  for (let i = 0; i < ikiliMetin.length; i++) {
    baytlar[i] = ikiliMetin.charCodeAt(i);
  }
  return baytlar;
}

// Metni sıkıştırıp bayt dizisi döner; tarayıcı desteklemiyorsa null döner
async function sikistir(metin) {
  if (typeof CompressionStream === "undefined") {
    return null;
  }
  const akis = new Blob([metin]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(akis).arrayBuffer());
}

async function sikistirmayiAc(baytlar) {
  const akis = new Blob([baytlar]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return await new Response(akis).text();
}

// Boş alanlar bağlantıya yazılmaz (bağlantı kısalır); karşı taraf bunları boş kabul eder
function bosAlanlariAt(nesne) {
  const sonuc = {};
  Object.keys(nesne).forEach(function (anahtar) {
    const deger = nesne[anahtar];
    if (deger !== null && deger !== undefined && deger !== "") {
      sonuc[anahtar] = deger;
    }
  });
  return sonuc;
}

// Paylaşım için yalnızca gerekli alanlar seçilir; fotoğraf hiçbir zaman bağlantıya girmez
function paylasilacakHayvan(hayvan) {
  return bosAlanlariAt({
    id: hayvan.id, ad: hayvan.ad, tur: hayvan.tur, irk: hayvan.irk,
    dogumTarihi: hayvan.dogumTarihi, cinsiyet: hayvan.cinsiyet,
    mikrocip: hayvan.mikrocip, alerjiler: hayvan.alerjiler
  });
}

function paylasilacakKayit(kayit) {
  return bosAlanlariAt({
    id: kayit.id, tip: kayit.tip, baslik: kayit.baslik, tarih: kayit.tarih,
    sonrakiTarih: kayit.sonrakiTarih, kg: kayit.kg, not: kayit.not,
    kaynak: kayit.kaynak === "klinik" ? "klinik" : "", klinikAdi: kayit.klinikAdi
  });
}

// Sahipten veterinere: karne
function karneYukuOlustur(hayvan, kayitListesi, sahipAdi, sahipTelefonu) {
  return {
    v: 1, tip: "karne", tarih: bugunMetni(),
    hayvan: paylasilacakHayvan(hayvan),
    sahip: bosAlanlariAt({ ad: metinAl(sahipAdi, 60), tel: telefonuDuzenle(sahipTelefonu) }),
    kayitlar: kayitListesi.map(paylasilacakKayit)
  };
}

// Veterinerden sahibe: muayenede yapılan işlem
function islemYukuOlustur(klinik, hayvan, kayitListesi) {
  return {
    v: 1, tip: "islem", tarih: bugunMetni(),
    klinik: bosAlanlariAt({ ad: metinAl(klinik.ad, 80), tel: telefonuDuzenle(klinik.tel || "") }),
    hayvan: { id: hayvan.id, ad: hayvan.ad, tur: hayvan.tur },
    kayitlar: kayitListesi.map(paylasilacakKayit)
  };
}

async function paylasimLinkiOlustur(yuk) {
  const karneSayfasi = new URL("karne.html", window.location.href);
  karneSayfasi.hash = "";
  const json = JSON.stringify(yuk);
  let sikistirilmis = null;
  try {
    sikistirilmis = await sikistir(json);
  } catch (hata) {
    sikistirilmis = null;
  }
  if (sikistirilmis) {
    return karneSayfasi.href + "#veri=z." + baytlariBase64urlYap(sikistirilmis);
  }
  return karneSayfasi.href + "#veri=" + baytlariBase64urlYap(new TextEncoder().encode(json));
}

// Bağlantının # kısmını çözer ve temizler. Bozuksa veya tanınmıyorsa null döner.
async function paylasimYukunuCoz(hashMetni) {
  const eslesme = /^#veri=(z\.)?([A-Za-z0-9_-]+)$/.exec(hashMetni);
  if (!eslesme) {
    return null;
  }
  let ham = null;
  try {
    const baytlar = base64urlBaytlaraCevir(eslesme[2]);
    const metin = eslesme[1] ? await sikistirmayiAc(baytlar) : new TextDecoder().decode(baytlar);
    if (metin.length > 200000) {
      return null; // Beklenmedik büyüklükte veri kabul edilmez
    }
    ham = JSON.parse(metin);
  } catch (hata) {
    return null;
  }
  if (!ham || ham.v !== 1 || ["karne", "islem", "bakici"].indexOf(ham.tip) === -1) {
    return null;
  }
  const hayvan = hayvanTemizle(ham.hayvan);
  if (hayvan === null) {
    return null;
  }
  hayvan.foto = null;
  hayvan.demo = false;

  const klinik = ham.klinik && typeof ham.klinik === "object"
    ? { ad: metinAl(ham.klinik.ad, 80), tel: telefonuDuzenle(ham.klinik.tel || "") }
    : { ad: "", tel: "" };
  const sahip = ham.sahip && typeof ham.sahip === "object"
    ? { ad: metinAl(ham.sahip.ad, 60), tel: telefonuDuzenle(ham.sahip.tel || "") }
    : { ad: "", tel: "" };

  const hamKayitlar = Array.isArray(ham.kayitlar) ? ham.kayitlar.slice(0, 200) : [];
  const kayitlar = hamKayitlar.map(kayitTemizle).filter(Boolean).map(function (kayit) {
    kayit.hayvanId = hayvan.id;
    kayit.demo = false;
    if (ham.tip === "islem") {
      // Klinikten gelen kayıt her zaman "klinik" kaynaklı ve doğrulanmamış olarak işaretlenir
      kayit.kaynak = "klinik";
      kayit.klinikAdi = klinik.ad;
    }
    return kayit;
  });

  // Bakıcı notu: tarihler ve serbest metin talimatlar
  let bakim = null;
  if (ham.tip === "bakici" && ham.bakim && typeof ham.bakim === "object") {
    bakim = {
      baslangic: tarihAl(ham.bakim.baslangic),
      bitis: tarihAl(ham.bakim.bitis),
      beslenme: metinAl(ham.bakim.beslenme, 300),
      ilaclar: metinAl(ham.bakim.ilaclar, 300),
      aliskanliklar: metinAl(ham.bakim.aliskanliklar, 300),
      notlar: metinAl(ham.bakim.notlar, 300)
    };
  }
  if (ham.tip === "bakici" && bakim === null) {
    return null;
  }

  return { tip: ham.tip, tarih: tarihAl(ham.tarih), hayvan: hayvan, kayitlar: kayitlar, sahip: sahip, klinik: klinik, bakim: bakim };
}

// Sahipten bakıcıya: bakım talimatları (kayıt listesi taşınmaz, yalnızca bakım için gerekenler)
function bakiciYukuOlustur(hayvan, bakim, sahipAdi, sahipTelefonu, klinik) {
  return {
    v: 1, tip: "bakici", tarih: bugunMetni(),
    hayvan: paylasilacakHayvan(hayvan),
    sahip: bosAlanlariAt({ ad: metinAl(sahipAdi, 60), tel: telefonuDuzenle(sahipTelefonu) }),
    klinik: bosAlanlariAt({ ad: klinik ? metinAl(klinik.ad, 80) : "", tel: klinik ? telefonuDuzenle(klinik.tel || "") : "" }),
    bakim: bosAlanlariAt(bakim),
    kayitlar: []
  };
}


/* ---------- 5. WhatsApp ve paylaşma ---------- */

// Numara geçerliyse doğrudan o kişiye, değilse kişi seçme ekranına açılır
function whatsappLinki(telefon, mesaj) {
  const numara = telefonuDuzenle(telefon || "");
  return "https://wa.me/" + numara + "?text=" + encodeURIComponent(mesaj);
}

// Telefonun paylaş menüsünü açar; desteklenmiyorsa bağlantıyı panoya kopyalar.
// Sonuç: "paylasildi", "kopyalandi", "iptal" veya "basarisiz"
async function paylasVeyaKopyala(baslik, metin, baglanti) {
  if (navigator.share) {
    try {
      await navigator.share({ title: baslik, text: metin, url: baglanti });
      return "paylasildi";
    } catch (hata) {
      if (hata.name === "AbortError") {
        return "iptal"; // Kullanıcı vazgeçti; hata sayılmaz
      }
    }
  }
  return panoyaKopyala(baglanti);
}

async function panoyaKopyala(metin) {
  try {
    await navigator.clipboard.writeText(metin);
    return "kopyalandi";
  } catch (hata) {
    return "basarisiz";
  }
}


/* ---------- 6. Yaklaşan tarihler (sahip ve veteriner paneli ortak kullanır) ----------
   Aynı uygulamanın yalnızca EN SON kaydına bakılır. Böylece geçen yılki kuduz
   aşısının "sonraki tarihi", aşı bu yıl yapıldıysa artık gösterilmez. */

function yaklasanKayitlariBul(kayitListesi) {
  const enSonKayitlar = {};
  kayitListesi.forEach(function (kayit) {
    const anahtar = kayit.tip + ":" + aramaMetni(kayit.baslik);
    const mevcut = enSonKayitlar[anahtar];
    if (!mevcut || kayit.tarih > mevcut.tarih) {
      enSonKayitlar[anahtar] = kayit;
    }
  });
  const yaklasanlar = Object.values(enSonKayitlar).filter(function (kayit) {
    return kayit.sonrakiTarih !== null;
  });
  yaklasanlar.sort(function (a, b) {
    return a.sonrakiTarih.localeCompare(b.sonrakiTarih);
  });
  return yaklasanlar;
}


/* ---------- 7. Klinik davet bağlantısı ----------
   Klinik, müşterilerine kendi davet bağlantısını (ve afişteki QR kodunu) verir:
   sahip.html#klinik=<kod>. Bağlantı yalnızca kliniğin herkese açık bilgilerini
   (ad, WhatsApp numarası, kurumsal renk) taşır; hasta bilgisi içermez. */

function klinikDavetLinki(klinik) {
  const yuk = bosAlanlariAt({
    v: 1,
    ad: metinAl(klinik.ad, 80),
    tel: telefonuDuzenle(klinik.tel || ""),
    renk: /^#[0-9a-f]{6}$/i.test(klinik.renk || "") ? klinik.renk : ""
  });
  const sahipSayfasi = new URL("sahip.html", window.location.href);
  sahipSayfasi.hash = "";
  return sahipSayfasi.href + "#klinik=" + baytlariBase64urlYap(new TextEncoder().encode(JSON.stringify(yuk)));
}

// Davet bağlantısını çözer; bozuksa null döner. Okunaksız renk kabul edilmez.
function klinikDavetiniCoz(hashMetni) {
  const eslesme = /^#klinik=([A-Za-z0-9_-]+)$/.exec(hashMetni);
  if (!eslesme) {
    return null;
  }
  try {
    const ham = JSON.parse(new TextDecoder().decode(base64urlBaytlaraCevir(eslesme[1])));
    const ad = ham && ham.v === 1 ? metinAl(ham.ad, 80) : "";
    if (ad.length < 2) {
      return null;
    }
    const renkGecerliMi = typeof ham.renk === "string" && /^#[0-9a-f]{6}$/i.test(ham.renk) && kontrastOrani(ham.renk, "#fff6e9") >= 4.5;
    return { ad: ad, tel: telefonuDuzenle(ham.tel || ""), renk: renkGecerliMi ? ham.renk : "" };
  } catch (hata) {
    return null;
  }
}


/* ---------- 8. Takvim dosyası (.ics) ----------
   iPhone ve Outlook takvimleri için standart (RFC 5545) etkinlik dosyası üretir.
   Kurallar: satırlar CRLF ile biter, 75 bayttan uzun satırlar katlanır (Türkçe harfler
   bölünmez), özel karakterler kaçışlanır. Hatırlatma bir gün önce saat 09:00'da çalar. */

function icsKacis(metin) {
  return String(metin).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

// 75 bayttan uzun satırı böler; devam satırları bir boşlukla başlar
function icsSatiriKatla(satir) {
  const kodlayici = new TextEncoder();
  let sonuc = "";
  let parca = "";
  let bayt = 0;
  for (const harf of satir) {
    const harfBayti = kodlayici.encode(harf).length;
    if (bayt + harfBayti > 75) {
      sonuc += parca + "\r\n ";
      parca = "";
      bayt = 1;
    }
    parca += harf;
    bayt += harfBayti;
  }
  return sonuc + parca;
}

function icsMetni(baslik, tarih, aciklama) {
  const simdi = new Date();
  const damga = simdi.getUTCFullYear() + ikiHane(simdi.getUTCMonth() + 1) + ikiHane(simdi.getUTCDate()) +
    "T" + ikiHane(simdi.getUTCHours()) + ikiHane(simdi.getUTCMinutes()) + ikiHane(simdi.getUTCSeconds()) + "Z";
  const satirlar = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Patikarne//Saglik Karnesi//TR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:" + kimlikUret() + "@patikarne",
    "DTSTAMP:" + damga,
    "DTSTART;VALUE=DATE:" + tarih.replace(/-/g, ""),
    "DTEND;VALUE=DATE:" + gunEkle(tarih, 1).replace(/-/g, ""),
    "SUMMARY:" + icsKacis(baslik),
    "DESCRIPTION:" + icsKacis(aciklama),
    "BEGIN:VALARM",
    "TRIGGER:-PT15H",
    "ACTION:DISPLAY",
    "DESCRIPTION:" + icsKacis(baslik),
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ];
  return satirlar.map(icsSatiriKatla).join("\r\n") + "\r\n";
}


/* ---------- 9. Excel/CSV'den hasta içe aktarma ----------
   Klinik, kendi yazılımından veya Excel'den "CSV" olarak kaydettiği hasta listesini yükler.
   Türkçe Excel genellikle noktalı virgül (;) ayırıcı ve Windows-1254 kodlaması kullanır;
   ikisi de otomatik algılanır. Sütun başlıkları farklı yazılsa da tanınır. */

// Dosya baytlarını metne çevirir: önce UTF-8 denenir, geçersizse Türkçe Windows kodlaması
function csvMetniniCoz(baytlar) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(baytlar).replace(/^\uFEFF/, "");
  } catch (hata) {
    return new TextDecoder("windows-1254").decode(baytlar);
  }
}

// Tırnak içindeki ayırıcıları ve satır sonlarını doğru işleyen CSV okuyucu.
// Sonuç: satır dizisi; her satır bir hücre dizisidir.
function csvAyristir(metin) {
  // Ayırıcı: ilk satırda en çok geçen ; , veya sekme
  const ilkSatir = metin.split(/\r?\n/)[0];
  let ayirici = ",";
  let enCok = 0;
  [";", "\t", ","].forEach(function (aday) {
    const sayi = ilkSatir.split(aday).length;
    if (sayi > enCok) {
      enCok = sayi;
      ayirici = aday;
    }
  });

  const satirlar = [];
  let satir = [];
  let hucre = "";
  let tirnakIcinde = false;

  function satiriBitir() {
    satir.push(hucre);
    hucre = "";
    const boslukDisindaVarMi = satir.some(function (h) {
      return h.trim() !== "";
    });
    if (boslukDisindaVarMi) {
      satirlar.push(satir);
    }
    satir = [];
  }

  for (let i = 0; i < metin.length; i++) {
    const karakter = metin[i];
    if (tirnakIcinde) {
      if (karakter === '"' && metin[i + 1] === '"') {
        hucre += '"'; // "" → tırnak işaretinin kendisi
        i++;
      } else if (karakter === '"') {
        tirnakIcinde = false;
      } else {
        hucre += karakter;
      }
    } else if (karakter === '"') {
      tirnakIcinde = true;
    } else if (karakter === ayirici) {
      satir.push(hucre);
      hucre = "";
    } else if (karakter === "\n" || karakter === "\r") {
      if (karakter === "\r" && metin[i + 1] === "\n") {
        i++;
      }
      satiriBitir();
    } else {
      hucre += karakter;
    }
  }
  satiriBitir();
  return satirlar;
}

// "05.12.2026", "5/12/2026", "2026-12-05" → "2026-12-05"; tanınmazsa null
function csvTarihi(metin) {
  const deger = String(metin || "").trim();
  if (tarihAyristir(deger)) {
    return deger;
  }
  const eslesme = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(deger);
  if (!eslesme) {
    return null;
  }
  return tarihAl(eslesme[3] + "-" + ikiHane(Number(eslesme[2])) + "-" + ikiHane(Number(eslesme[1])));
}

// Her alan için kabul edilen sütun başlıkları (aramaMetni ile sadeleştirilmiş hâlleri)
const CSV_SUTUNLARI = {
  ad: ["hasta adi", "hasta", "hayvan adi", "hayvan", "ad", "adi", "isim"],
  tur: ["tur", "turu", "cins", "hayvan turu"],
  irk: ["irk", "irki"],
  sahipAd: ["sahip adi", "sahip", "sahibi", "sahip ad soyad", "musteri", "musteri adi"],
  sahipTel: ["sahip telefonu", "telefon", "tel", "gsm", "cep", "cep telefonu", "sahip tel", "telefon no"],
  uygulama: ["uygulama", "asi", "asi adi", "islem", "yapilan islem"],
  tarih: ["son uygulama tarihi", "uygulama tarihi", "tarih", "son tarih", "yapilma tarihi"],
  sonrakiTarih: ["sonraki tarih", "sonraki", "hatirlatma tarihi", "tekrar tarihi", "gelecek tarih", "sonraki doz"]
};

function csvSutunlariniBul(baslikSatiri) {
  const eslesme = {};
  baslikSatiri.forEach(function (baslik, sira) {
    const sade = aramaMetni(baslik).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
    Object.keys(CSV_SUTUNLARI).forEach(function (alan) {
      if (eslesme[alan] === undefined && CSV_SUTUNLARI[alan].indexOf(sade) !== -1) {
        eslesme[alan] = sira;
      }
    });
  });
  return eslesme;
}

// Uygulama adından kayıt türünü tahmin eder
function uygulamaTuru(ad) {
  const sade = aramaMetni(ad);
  if (sade.indexOf("parazit") !== -1) {
    return "parazit";
  }
  if (sade.indexOf("muayene") !== -1 || sade.indexOf("kontrol") !== -1) {
    return "ziyaret";
  }
  if (sade.indexOf("ilac") !== -1 || sade.indexOf("tedavi") !== -1) {
    return "ilac";
  }
  return "asi";
}

// Satırları hastalara dönüştürür. Aynı ad + telefon tek hasta sayılır; kimlikler satır
// içeriğinden üretildiği için aynı liste tekrar yüklenince kayıtlar çoğalmaz.
function csvHastalariniOku(satirlar, sutunlar) {
  const hucre = function (satir, alan) {
    return sutunlar[alan] === undefined ? "" : String(satir[sutunlar[alan]] || "").trim();
  };
  const hastalar = {};
  const atlananlar = [];
  let kayitSayisi = 0;

  satirlar.slice(1, 3001).forEach(function (satir, sira) {
    const satirNo = sira + 2; // başlık 1. satır
    const ad = metinAl(hucre(satir, "ad"), 30);
    const turMetni = aramaMetni(hucre(satir, "tur"));
    const tur = turMetni.indexOf("kedi") === 0 || turMetni === "cat" ? "kedi" : (turMetni.indexOf("kopek") === 0 || turMetni === "dog" ? "kopek" : null);
    if (ad.length < 2) {
      atlananlar.push({ satir: satirNo, neden: "hasta adı yok" });
      return;
    }
    if (!tur) {
      atlananlar.push({ satir: satirNo, neden: "tür \"kedi\" veya \"köpek\" olmalı" });
      return;
    }
    const uygulama = metinAl(hucre(satir, "uygulama"), 60);
    const sonraki = csvTarihi(hucre(satir, "sonrakiTarih"));
    const tarih = csvTarihi(hucre(satir, "tarih"));
    // Hatalı satır hiçbir iz bırakmamalı: kontrol, hasta oluşturulmadan önce yapılır
    if (hucre(satir, "sonrakiTarih") && !sonraki) {
      atlananlar.push({ satir: satirNo, neden: "sonraki tarih okunamadı (ör. 05.12.2026)" });
      return;
    }

    const tel = telefonuDuzenle(hucre(satir, "sahipTel"));
    // Kimlik: hayvan adı + sahibin telefonu (yoksa sahibin adı). Böylece telefonu yazılmamış
    // iki farklı sahibin "Pamuk" adlı hayvanları tek hasta gibi birleşmez.
    const sahipIzi = tel || aramaMetni(hucre(satir, "sahipAd")) || "sahip-yok";
    const kimlik = ("akt-" + aramaMetni(ad) + "-" + sahipIzi).replace(/[^a-z0-9]+/g, "-").slice(0, 60);
    if (!hastalar[kimlik]) {
      hastalar[kimlik] = {
        id: kimlik, ad: ad, tur: tur, irk: metinAl(hucre(satir, "irk"), 40),
        sahipAd: metinAl(hucre(satir, "sahipAd"), 60), sahipTel: tel, kaynak: "aktarim", kayitlar: []
      };
    }
    if (!uygulama && !sonraki && !tarih) {
      return; // Yalnızca hasta bilgisi olan satır
    }
    const baslik = uygulama || "Kontrol";
    const kayit = kayitTemizle({
      id: (kimlik + "-" + aramaMetni(baslik).replace(/[^a-z0-9]+/g, "-") + "-" + (tarih || sonraki || "")).slice(0, 60),
      hayvanId: kimlik,
      tip: uygulamaTuru(baslik),
      baslik: baslik,
      tarih: tarih || bugunMetni(),
      sonrakiTarih: sonraki,
      not: tarih ? "" : "Uygulama tarihi listede yoktu.",
      kaynak: "klinik"
    });
    if (kayit) {
      hastalar[kimlik].kayitlar.push(kayit);
      kayitSayisi++;
    }
  });
  return { hastalar: Object.values(hastalar), kayitSayisi: kayitSayisi, atlananlar: atlananlar };
}

// Excel'de açılınca Türkçe harfleri doğru gösteren örnek şablon (UTF-8 + BOM, ; ayırıcı)
function csvSablonu() {
  const satirlar = [
    "Hasta adı;Tür;Irk;Sahip adı;Sahip telefonu;Uygulama;Son uygulama tarihi;Sonraki tarih",
    "Pamuk;Kedi;Van kedisi;Elif Kaya;0532 000 00 00;Karma aşı (FVRCP);05.12.2025;05.12.2026",
    "Karabaş;Köpek;Kangal;Murat Demir;0533 000 00 00;Kuduz aşısı;10.12.2025;10.12.2026"
  ];
  return "\uFEFF" + satirlar.join("\r\n") + "\r\n";
}
