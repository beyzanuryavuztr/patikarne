/* anasayfa.js
   Ana sayfadaki rol seçimi:
   - "Sahip paneline geç" / "Klinik paneline geç" düğmeleri seçimi localStorage'a kaydeder.
   - Daha önce seçim yapılmışsa "Panelinize devam edin" şeridi gösterilir.
   - Ana ekrana eklenen uygulama simgesinden açılınca (?kaynak=uygulama) doğrudan panele gidilir;
     menüdeki "Ana sayfa" bağlantısı ise ana sayfayı her zaman açar. */

const ROL_BILGILERI = {
  sahip: { ad: "Hayvan sahibi", sayfa: "sahip.html" },
  veteriner: { ad: "Veteriner kliniği", sayfa: "veteriner.html" }
};

// Kayıtlı rolün bilgisi; bilinmeyen bir değer (elle bozulmuş kayıt) için null
function rolBilgisi(rol) {
  return Object.prototype.hasOwnProperty.call(ROL_BILGILERI, rol) ? ROL_BILGILERI[rol] : null;
}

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
  const bilgi = rolBilgisi(depoOku("rol", null, "string"));
  if (!bilgi) {
    return;
  }
  document.getElementById("devam-metni").textContent = "Son seçiminiz: " + bilgi.ad + ".";
  document.getElementById("devam-linki").href = bilgi.sayfa;
  document.getElementById("devam-seridi").hidden = false;
}

// Ana ekrandaki simgeden açıldıysa ve rol biliniyorsa doğrudan panele geç
function uygulamaAcilisiniYonlendir() {
  const bilgi = rolBilgisi(depoOku("rol", null, "string"));
  const simgedenMi = new URLSearchParams(window.location.search).get("kaynak") === "uygulama";
  if (simgedenMi && uygulamaOlarakAcikMi() && bilgi) {
    window.location.replace(bilgi.sayfa);
  }
}

rolSecimDugmeleriniKur();
devamSeridiniGoster();
uygulamaAcilisiniYonlendir();
