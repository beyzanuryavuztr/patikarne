/* iletisim.js
   İletişim sayfasındaki form:
   - Gönderimde JavaScript ile doğrulama (preventDefault). Doğrulama kuralları
     ortak.js'deki formuDogrula / alaniDogrula fonksiyonlarındadır.
   - Hata mesajları ilgili alanın hemen altına yazılır.
   - Yazılanlar taslak olarak localStorage'da saklanır; sayfa yenilense de kaybolmaz.
   - Başarılı gönderimde teşekkür paneli gösterilir. */

const iletisimFormu = document.getElementById("iletisim-formu");
const basariPaneli = document.getElementById("basari-paneli");
const mesajAlani = document.getElementById("mesaj");
const mesajSayaci = document.getElementById("mesaj-sayac");

// Taslağa kaydedilecek alanlar (onay kutusu taslağa girmez)
const TASLAK_ALANLARI = ["adSoyad", "eposta", "konu", "telefon", "mesaj"];

function mesajSayaciniGuncelle() {
  mesajSayaci.textContent = mesajAlani.value.length + " / " + mesajAlani.maxLength;
}

function taslagiKaydet() {
  const taslak = {};
  TASLAK_ALANLARI.forEach(function (alanAdi) {
    taslak[alanAdi] = iletisimFormu.elements[alanAdi].value;
  });
  depoYaz("iletisimTaslak", taslak);
}

function taslagiYukle() {
  const taslak = depoOku("iletisimTaslak", null, "object");
  if (!taslak) {
    return;
  }
  TASLAK_ALANLARI.forEach(function (alanAdi) {
    if (typeof taslak[alanAdi] === "string") {
      iletisimFormu.elements[alanAdi].value = taslak[alanAdi];
    }
  });
}

function formuGonder(olay) {
  olay.preventDefault(); // Sayfanın yenilenmesini engelle

  const ilkHataliAlan = formuDogrula(iletisimFormu);
  if (ilkHataliAlan !== null) {
    ilkHataliAlan.focus();
    bildirimGoster("Lütfen işaretli alanları düzeltin.", "hata");
    return;
  }

  const alanlar = iletisimFormu.elements;

  // Mesajı bu cihazdaki listeye ekle
  const mesajlar = depoOku("iletisimMesajlari", []);
  mesajlar.push({
    id: kimlikUret(),
    tarih: bugunMetni(),
    adSoyad: alanlar.adSoyad.value.trim(),
    eposta: alanlar.eposta.value.trim(),
    konu: alanlar.konu.value,
    telefon: alanlar.telefon.value.trim(),
    mesaj: alanlar.mesaj.value.trim()
  });
  // Hafıza dolu veya kapalıysa başarı denmez; yazılan mesaj ve taslak yerinde kalır
  if (!depoYaz("iletisimMesajlari", mesajlar)) {
    bildirimGoster("Mesaj kaydedilemedi: tarayıcı hafızası dolu ya da kapalı.", "hata");
    return;
  }
  depoSil("iletisimTaslak");

  // Teşekkür paneli: kullanıcı girdisi textContent ile yazılır
  const ad = alanlar.adSoyad.value.trim().split(" ")[0];
  document.getElementById("basari-metni").textContent =
    "Teşekkürler " + ad + ". Mesajınız bu cihazda kaydedildi. " +
    "Bu bir öğrenci projesi olduğundan bilgiler bir sunucuya gönderilmedi.";

  iletisimFormu.reset();
  mesajSayaciniGuncelle();
  iletisimFormu.hidden = true;
  basariPaneli.hidden = false;
  basariPaneli.focus();
}

function yeniMesajBaslat() {
  basariPaneli.hidden = true;
  iletisimFormu.hidden = false;
  iletisimFormu.elements.adSoyad.focus();
}

// --- Olay dinleyicileri ---

iletisimFormu.addEventListener("submit", formuGonder);

// Yazarken: sayacı güncelle ve taslağı kaydet
iletisimFormu.addEventListener("input", function (olay) {
  if (olay.target === mesajAlani) {
    mesajSayaciniGuncelle();
  }
  taslagiKaydet();
});

document.getElementById("yeni-mesaj").addEventListener("click", yeniMesajBaslat);

canliDogrulamayiKur(iletisimFormu);
taslagiYukle();
mesajSayaciniGuncelle();
