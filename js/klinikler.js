/* klinikler.js
   "Klinikler için" sayfasındaki demo talep formu:
   - Gönderimde JavaScript ile doğrulama (preventDefault)
   - Hata mesajlarını ilgili alanın hemen altına yazma
   - Yazılanları taslak olarak localStorage'da saklama
   - Başarılı gönderimde teşekkür paneli gösterme

   Not: <form> etiketinde "novalidate" var. Bu sayede tarayıcının kendi
   uyarı baloncukları çıkmaz ve doğrulamayı bu dosya yapar. HTML'deki
   required, type="email", minlength gibi nitelikler yine kullanılır:
   aşağıdaki kod bu nitelikleri okuyarak karar verir. */

const demoFormu = document.getElementById("demo-formu");
const basariPaneli = document.getElementById("basari-paneli");
const mesajAlani = document.getElementById("mesaj");
const mesajSayaci = document.getElementById("mesaj-sayac");

// Taslağa kaydedilecek metin alanları (onay kutusu taslağa girmez)
const TASLAK_ALANLARI = ["adSoyad", "klinikAdi", "eposta", "telefon", "sehir", "mesaj"];

// Bir alanın kurallarına bakar; sorun varsa hata mesajını, yoksa boş metni döner
function alanHatasiniBul(alan) {
  const deger = alan.value.trim();

  if (alan.type === "checkbox") {
    return alan.required && !alan.checked ? "Devam etmek için aydınlatma metnini okuduğunuzu onaylayın." : "";
  }
  if (alan.required && deger === "") {
    return "Bu alan zorunludur.";
  }
  if (deger === "") {
    return ""; // İsteğe bağlı ve boş: sorun yok
  }
  if (alan.minLength > 0 && deger.length < alan.minLength) {
    return "En az " + alan.minLength + " karakter yazın (şu an " + deger.length + ").";
  }
  if (alan.type === "email" && alan.validity.typeMismatch) {
    return "Geçerli bir e-posta adresi yazın (ör. ad@klinik.com).";
  }
  if (alan.type === "tel" && telefonuDuzenle(deger) === "") {
    return "Cep telefonunu 05XX XXX XX XX biçiminde yazın.";
  }
  return "";
}

// Hata mesajını alanın altındaki <p> etiketine yazar ve görünümü değiştirir
function alanHatasiniGoster(alan, mesaj) {
  const hataEtiketi = document.getElementById(alan.id + "-hata");
  const alanKutusu = alan.closest(".alan");
  hataEtiketi.textContent = mesaj;
  alanKutusu.classList.toggle("alan--hatali", mesaj !== "");
  alan.setAttribute("aria-invalid", mesaj !== "" ? "true" : "false");
}

// Alanı kontrol eder, mesajı gösterir; geçerliyse true döner.
// Hata etiketinin id'si alan id'sinden türetilir: "eposta" → "eposta-hata".
// Onay kutusunun id'si "aydinlatma-onay", hata etiketi "aydinlatma-hata" olduğu için ayrı ele alınır.
function alaniDogrula(alan) {
  const mesaj = alanHatasiniBul(alan);
  if (alan.type === "checkbox") {
    document.getElementById("aydinlatma-hata").textContent = mesaj;
    alan.closest(".alan").classList.toggle("alan--hatali", mesaj !== "");
    alan.setAttribute("aria-invalid", mesaj !== "" ? "true" : "false");
  } else {
    alanHatasiniGoster(alan, mesaj);
  }
  return mesaj === "";
}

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

  const alanlar = demoFormu.querySelectorAll("input, textarea");
  let ilkHataliAlan = null;

  alanlar.forEach(function (alan) {
    const gecerliMi = alaniDogrula(alan);
    if (!gecerliMi && ilkHataliAlan === null) {
      ilkHataliAlan = alan;
    }
  });

  if (ilkHataliAlan !== null) {
    ilkHataliAlan.focus();
    bildirimGoster("Lütfen işaretli alanları düzeltin.", "hata");
    return;
  }

  // Talebi bu cihazdaki listeye ekle
  const talepler = depoOku("demoTalepleri", []);
  talepler.push({
    id: kimlikUret(),
    tarih: bugunMetni(),
    adSoyad: demoFormu.elements.adSoyad.value.trim(),
    klinikAdi: demoFormu.elements.klinikAdi.value.trim(),
    eposta: demoFormu.elements.eposta.value.trim(),
    telefon: demoFormu.elements.telefon.value.trim(),
    sehir: demoFormu.elements.sehir.value.trim(),
    mesaj: demoFormu.elements.mesaj.value.trim()
  });
  depoYaz("demoTalepleri", talepler);
  depoSil("demoTaslak");

  // Teşekkür paneli: kullanıcı girdisi textContent ile yazılır
  const ad = demoFormu.elements.adSoyad.value.trim().split(" ")[0];
  const klinik = demoFormu.elements.klinikAdi.value.trim();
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

// Yazarken: taslağı kaydet, sayacı güncelle, daha önce hatalı işaretlenen alanı yeniden kontrol et
demoFormu.addEventListener("input", function (olay) {
  const alan = olay.target;
  if (alan === mesajAlani) {
    mesajSayaciniGuncelle();
  }
  if (alan.getAttribute("aria-invalid") === "true") {
    alaniDogrula(alan);
  }
  taslagiKaydet();
});

// Alandan çıkınca (doluysa) kontrol et; boş alana dokunup çıkana hemen hata gösterme
demoFormu.addEventListener("focusout", function (olay) {
  const alan = olay.target;
  if ((alan.tagName === "INPUT" || alan.tagName === "TEXTAREA") && alan.type !== "checkbox" && alan.value.trim() !== "") {
    alaniDogrula(alan);
  }
});

// Onay kutusu işaretlenince hatayı kaldır
document.getElementById("aydinlatma-onay").addEventListener("change", function (olay) {
  alaniDogrula(olay.target);
});

document.getElementById("yeni-talep").addEventListener("click", yeniTalepBaslat);

taslagiYukle();
mesajSayaciniGuncelle();
