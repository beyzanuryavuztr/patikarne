/* klinikler.js
   "Klinikler için" sayfasındaki demo talep formu:
   - Gönderimde JavaScript ile doğrulama (preventDefault). Doğrulama kuralları
     ortak.js'deki formuDogrula / alaniDogrula fonksiyonlarındadır.
   - Hata mesajları ilgili alanın hemen altına yazılır.
   - Yazılanlar taslak olarak localStorage'da saklanır; sayfa yenilense de kaybolmaz.
   - Başarılı gönderimde teşekkür paneli gösterilir. */

const demoFormu = document.getElementById("demo-formu");
const basariPaneli = document.getElementById("basari-paneli");
const mesajAlani = document.getElementById("mesaj");
const mesajSayaci = document.getElementById("mesaj-sayac");

// Taslağa kaydedilecek metin alanları (onay kutusu taslağa girmez)
const TASLAK_ALANLARI = ["adSoyad", "klinikAdi", "eposta", "telefon", "sehir", "mesaj"];

function mesajSayaciniGuncelle() {
  mesajSayaci.textContent = mesajAlani.value.length + " / " + mesajAlani.maxLength;
}

function taslagiKaydet() {
  const taslak = {};
  TASLAK_ALANLARI.forEach(function (alanAdi) {
    taslak[alanAdi] = demoFormu.elements[alanAdi].value;
  });
  depoYaz("demoTaslak", taslak);
}

function taslagiYukle() {
  const taslak = depoOku("demoTaslak", null);
  if (!taslak) {
    return;
  }
  TASLAK_ALANLARI.forEach(function (alanAdi) {
    if (typeof taslak[alanAdi] === "string") {
      demoFormu.elements[alanAdi].value = taslak[alanAdi];
    }
  });
}

function formuGonder(olay) {
  olay.preventDefault(); // Sayfanın yenilenmesini engelle

  const ilkHataliAlan = formuDogrula(demoFormu);
  if (ilkHataliAlan !== null) {
    ilkHataliAlan.focus();
    bildirimGoster("Lütfen işaretli alanları düzeltin.", "hata");
    return;
  }

  const alanlar = demoFormu.elements;

  // Talebi bu cihazdaki listeye ekle
  const talepler = depoOku("demoTalepleri", []);
  talepler.push({
    id: kimlikUret(),
    tarih: bugunMetni(),
    adSoyad: alanlar.adSoyad.value.trim(),
    klinikAdi: alanlar.klinikAdi.value.trim(),
    eposta: alanlar.eposta.value.trim(),
    telefon: alanlar.telefon.value.trim(),
    sehir: alanlar.sehir.value.trim(),
    mesaj: alanlar.mesaj.value.trim()
  });
  depoYaz("demoTalepleri", talepler);
  depoSil("demoTaslak");

  // Teşekkür paneli: kullanıcı girdisi textContent ile yazılır
  const ad = alanlar.adSoyad.value.trim().split(" ")[0];
  const klinik = alanlar.klinikAdi.value.trim();
  document.getElementById("basari-metni").textContent =
    "Teşekkürler " + ad + ". " + klinik + " için demo talebiniz bu cihazda kaydedildi. " +
    "Bu bir konsept sürüm olduğundan bilgiler bir sunucuya gönderilmedi.";

  demoFormu.reset();
  mesajSayaciniGuncelle();
  demoFormu.hidden = true;
  basariPaneli.hidden = false;
  basariPaneli.focus();
}

function yeniTalepBaslat() {
  basariPaneli.hidden = true;
  demoFormu.hidden = false;
  demoFormu.elements.adSoyad.focus();
}

// --- Olay dinleyicileri ---

demoFormu.addEventListener("submit", formuGonder);

// Yazarken: sayacı güncelle ve taslağı kaydet
demoFormu.addEventListener("input", function (olay) {
  if (olay.target === mesajAlani) {
    mesajSayaciniGuncelle();
  }
  taslagiKaydet();
});

document.getElementById("yeni-talep").addEventListener("click", yeniTalepBaslat);

canliDogrulamayiKur(demoFormu);
taslagiYukle();
mesajSayaciniGuncelle();
