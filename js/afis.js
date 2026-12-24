/* afis.js
   Yazdırılabilir A4 afişler (afis.html):
   - afis.html#klinik → Klinik tezgâh afişi: kliniğin adı ve rengiyle, davet bağlantısının QR kodu.
   - afis.html#kayip  → Kayıp ilanı: hayvanın fotoğrafı ve bilgileri, sahibine WhatsApp'tan
     ulaşan QR kodu. Bilgiler sahip panelindeki formdan (localStorage) gelir.
   QR kodları api.qrserver.com (anahtarsız) ile görsel olarak oluşturulur; QR'a yalnızca
   herkese açık bilgi girer (kliniğin davet bağlantısı veya ilanda zaten yazan telefon). */

const afis = document.getElementById("afis");
const afisDurum = document.getElementById("afis-durum");

// Telefonu okunur biçime çevirir: "905321112233" → "0532 111 22 33"
function telefonGoster(numara) {
  const rakamlar = String(numara).replace(/^90/, "0");
  return rakamlar.slice(0, 4) + " " + rakamlar.slice(4, 7) + " " + rakamlar.slice(7, 9) + " " + rakamlar.slice(9, 11);
}

// QR kodu görseli; oluşturulamazsa (internet yoksa) adres yazılı olarak gösterilir
function qrOlustur(veri, aciklama) {
  const kutu = ogeOlustur("div", "afis__qr");
  const resim = ogeOlustur("img");
  resim.src = "https://api.qrserver.com/v1/create-qr-code/?size=480x480&margin=0&format=svg&data=" + encodeURIComponent(veri);
  resim.alt = aciklama;
  resim.width = 240;
  resim.height = 240;
  resim.addEventListener("error", function () {
    kutu.replaceChildren(ogeOlustur("p", "afis__qr-yedek", "QR kodu oluşturulamadı. Bağlantı: " + veri));
  });
  kutu.appendChild(resim);
  return kutu;
}

function durumGoster(baslik, aciklama, linkMetni, linkAdresi) {
  const kutu = ogeOlustur("div", "bos-durum");
  kutu.appendChild(ogeOlustur("p", "bos-durum__baslik", baslik));
  kutu.appendChild(ogeOlustur("p", null, aciklama));
  const link = ogeOlustur("a", "dugme dugme--ikincil", linkMetni);
  link.href = linkAdresi;
  kutu.appendChild(link);
  afisDurum.replaceChildren(kutu);
}


/* ---------- Klinik tezgâh afişi ---------- */

function klinikAfisiniCiz() {
  const klinik = depoOku("klinik", null, "object");
  if (!klinik || !klinik.ad) {
    durumGoster("Klinik bilgisi bulunamadı", "Afiş için önce klinik panelinden klinik adınızı kaydedin.", "Klinik paneline git", "veteriner.html");
    return;
  }
  document.getElementById("sayfa-baslik").textContent = "Tezgâh afişi";
  document.getElementById("afis-aciklama").textContent = "Afişi bekleme salonuna veya tezgâha asın. Müşterileriniz QR kodu okutunca Patikarne " + klinik.ad + " adıyla açılır.";
  document.getElementById("afis-geri").href = "veteriner.html";
  afis.classList.add("afis--klinik");

  const ust = ogeOlustur("header", "afis__ust");
  ust.appendChild(ogeOlustur("p", "afis__kurum", klinik.ad));
  afis.appendChild(ust);

  afis.appendChild(ogeOlustur("h2", "afis__baslik", "Aşı karnesi artık telefonunuzda."));
  afis.appendChild(ogeOlustur("p", "afis__giris", "Evcil dostunuzun aşı, parazit ve muayene kayıtlarını ücretsiz tutun; aşı günü yaklaşınca hatırlayın, karnenizi bize tek dokunuşla gönderin."));

  const orta = ogeOlustur("div", "afis__orta");
  orta.appendChild(qrOlustur(klinikDavetLinki(klinik), klinik.ad + " davet bağlantısının QR kodu"));
  const adimlar = ogeOlustur("ol", "afis__adimlar");
  ["Telefonunuzun kamerasıyla QR kodu okutun.", "Kedinizi veya köpeğinizi ekleyin.", "Karnenizi kliniğimize tek dokunuşla gönderin."].forEach(function (adim) {
    adimlar.appendChild(ogeOlustur("li", null, adim));
  });
  orta.appendChild(adimlar);
  afis.appendChild(orta);

  const alt = ogeOlustur("footer", "afis__alt");
  alt.appendChild(ogeOlustur("p", null, "Ücretsizdir · Üyelik gerekmez · Bilgileriniz yalnızca kendi telefonunuzda saklanır"));
  alt.appendChild(ogeOlustur("p", "afis__imza", "Patikarne"));
  afis.appendChild(alt);
  afisiGoster();
}


/* ---------- Kayıp ilanı ---------- */

function kayipIlaniniCiz() {
  const ilan = depoOku("kayipIlani", null, "object");
  const hayvan = ilan ? depoOku("hayvanlar", []).map(hayvanTemizle).filter(Boolean).find(function (h) {
    return h.id === ilan.hayvanId;
  }) : null;
  const telefon = ilan ? telefonuDuzenle(ilan.tel) : "";
  if (!ilan || !hayvan || !telefon) {
    durumGoster("İlan bilgisi bulunamadı", "Kayıp ilanını sahip panelindeki \"Araçlar\" sekmesinden hazırlayabilirsiniz.", "Sahip paneline git", "sahip.html#araclar");
    return;
  }
  document.getElementById("sayfa-baslik").textContent = "Kayıp ilanı · " + hayvan.ad;
  document.getElementById("afis-aciklama").textContent = "İlanı yazdırıp görüldüğü bölgeye, veteriner kliniklerine ve pet shop'lara asın. PDF olarak kaydedip sosyal medyada da paylaşabilirsiniz.";
  document.getElementById("afis-geri").href = "sahip.html";
  afis.classList.add("afis--kayip");

  afis.appendChild(ogeOlustur("p", "afis__kayip-bandi", "Kayıp " + (hayvan.tur === "kedi" ? "kedi" : "köpek")));
  afis.appendChild(ogeOlustur("h2", "afis__baslik", hayvan.ad + " kayıp. Gördünüz mü?"));

  const govde = ogeOlustur("div", "afis__govde");
  if (hayvan.foto) {
    const foto = ogeOlustur("img", "afis__foto");
    foto.src = hayvan.foto;
    foto.alt = hayvan.ad + " adlı kayıp " + (hayvan.tur === "kedi" ? "kedinin" : "köpeğin") + " fotoğrafı";
    govde.appendChild(foto);
  } else {
    const yerTutucu = ogeOlustur("div", "afis__foto afis__foto--yok", "Fotoğraf eklenmemiş");
    govde.appendChild(yerTutucu);
  }

  const bilgiler = ogeOlustur("dl", "afis__bilgiler");
  const turAdi = hayvan.tur === "kedi" ? "Kedi" : "Köpek";
  [
    ["Tür", [turAdi, hayvan.irk].filter(Boolean).join(" · ")],
    ["Cinsiyet", { disi: "Dişi", erkek: "Erkek" }[hayvan.cinsiyet] || ""],
    ["Son görüldüğü yer", ilan.yer],
    ["Tarih", tarihGoster(ilan.tarih)],
    ["Mikroçip", hayvan.mikrocip ? "Var (" + hayvan.mikrocip + ")" : ""],
    ["Sağlık notu", hayvan.alerjiler]
  ].forEach(function (satir) {
    if (satir[1]) {
      bilgiler.appendChild(ogeOlustur("dt", null, satir[0]));
      bilgiler.appendChild(ogeOlustur("dd", null, satir[1]));
    }
  });
  govde.appendChild(bilgiler);
  afis.appendChild(govde);

  if (ilan.aciklama) {
    afis.appendChild(ogeOlustur("p", "afis__aciklama", ilan.aciklama));
  }
  if (ilan.odul) {
    afis.appendChild(ogeOlustur("p", "afis__odul", "Ödül: " + ilan.odul));
  }

  const iletisim = ogeOlustur("div", "afis__iletisim");
  const yazi = ogeOlustur("div");
  yazi.appendChild(ogeOlustur("p", "afis__iletisim-etiket", "Görürseniz lütfen hemen arayın"));
  yazi.appendChild(ogeOlustur("p", "afis__telefon", telefonGoster(telefon)));
  yazi.appendChild(ogeOlustur("p", "afis__iletisim-etiket", "veya QR kodu okutup WhatsApp'tan yazın"));
  iletisim.appendChild(yazi);
  const mesaj = "Merhaba, kayıp ilanınızdaki " + hayvan.ad + " hakkında yazıyorum.";
  iletisim.appendChild(qrOlustur(whatsappLinki(telefon, mesaj), "Sahibine WhatsApp'tan yazmak için QR kod"));
  afis.appendChild(iletisim);

  const alt = ogeOlustur("footer", "afis__alt");
  alt.appendChild(ogeOlustur("p", null, "Lütfen kovalamayın; yerini bildirmeniz yeterli."));
  alt.appendChild(ogeOlustur("p", "afis__imza", "Patikarne ile hazırlandı"));
  afis.appendChild(alt);
  afisiGoster();
}

function afisiGoster() {
  afis.hidden = false;
  document.getElementById("afis-yazdir").hidden = false;
}


/* ---------- Başlat ---------- */

document.getElementById("afis-yazdir").addEventListener("click", function () {
  window.print();
});

if (window.location.hash === "#klinik") {
  klinikAfisiniCiz();
} else if (window.location.hash === "#kayip") {
  kayipIlaniniCiz();
} else {
  durumGoster("Hangi afişi hazırlamak istiyorsunuz?", "Klinikler tezgâh afişini klinik panelinden, hayvan sahipleri kayıp ilanını sahip panelinden hazırlar.", "Ana sayfaya dön", "index.html");
}
