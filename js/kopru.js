/* kopru.js
   Patikarne'nin dış dünyayla veri alışverişi:
   1. Gelen verinin temizlenmesi: yedek dosyası (ve ileride paylaşım bağlantıları)
      dışarıdan geldiği için güvenilmez kabul edilir. Yalnızca bilinen alanlar,
      doğru türde ve makul uzunlukta ise alınır; geri kalan her şey atılır.
   2. Google Takvim bağlantısı (anahtarsız): yaklaşan tarihi telefonun takvimine ekler.
   3. Dosya indirme: yedek dosyasını kullanıcının cihazına kaydeder. */

const KAYIT_TIPLERI = ["asi", "ilac", "parazit", "ziyaret", "tartim"];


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
