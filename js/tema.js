/* tema.js
   Bu dosya <head> içinde, "defer" OLMADAN yüklenir.
   Sayfa ekrana çizilmeden önce kayıtlı temayı uygular; böylece
   koyu temayı seçen kullanıcı sayfa açılırken beyaz bir parlama görmez.
   Tema düğmesinin kendisi ortak.js içindedir. */

function kayitliTemayiUygula() {
  let tema = null;

  // localStorage kapalı veya bozuk olabilir; hata olursa sessizce devam et
  try {
    tema = JSON.parse(localStorage.getItem("patikarne:tema"));
  } catch (hata) {
    tema = null;
  }

  // Kayıt yoksa işletim sisteminin tercihine bak
  if (tema !== "acik" && tema !== "koyu") {
    const sistemKoyuMu = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    tema = sistemKoyuMu ? "koyu" : "acik";
  }

  if (tema === "koyu") {
    document.documentElement.classList.add("tema-koyu");
  }
}

kayitliTemayiUygula();
