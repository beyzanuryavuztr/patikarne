/* anasayfa.js
   Ana sayfadaki rol seçimi:
   - "Sahip paneline geç" / "Klinik paneline geç" düğmeleri seçimi localStorage'a kaydeder.
   - Daha önce seçim yapılmışsa "Panelinize devam edin" şeridi gösterilir.
   Otomatik yönlendirme yapılmaz; kullanıcı ana sayfayı her zaman görebilir. */

const ROL_BILGILERI = {
  sahip: { ad: "Hayvan sahibi", sayfa: "sahip.html" },
  veteriner: { ad: "Veteriner kliniği", sayfa: "veteriner.html" }
};

function rolSecimDugmeleriniKur() {
  const dugmeler = document.querySelectorAll("[data-rol-sec]");
  dugmeler.forEach(function (dugme) {
    dugme.addEventListener("click", function () {
      const secilenRol = dugme.dataset.rolSec;
      depoYaz("rol", secilenRol);
      window.location.href = ROL_BILGILERI[secilenRol].sayfa;
    });
  });
}

function devamSeridiniGoster() {
  const kayitliRol = depoOku("rol", null);
  const bilgi = ROL_BILGILERI[kayitliRol];
  if (!bilgi) {
    return;
  }
  document.getElementById("devam-metni").textContent = "Son seçiminiz: " + bilgi.ad + ".";
  document.getElementById("devam-linki").href = bilgi.sayfa;
  document.getElementById("devam-seridi").hidden = false;
}

// Ana ekrandaki simgeden açıldıysa ve rol biliniyorsa doğrudan panele geç
function uygulamaAcilisiniYonlendir() {
  const bilgi = ROL_BILGILERI[depoOku("rol", null)];
  if (uygulamaOlarakAcikMi() && bilgi) {
    window.location.replace(bilgi.sayfa);
  }
}

rolSecimDugmeleriniKur();
devamSeridiniGoster();
uygulamaAcilisiniYonlendir();
