/* sw.js — Service worker (hizmet çalışanı)
   Siteyi "uygulama gibi" yapar: ana ekrana eklenebilir ve internet yokken de açılır.
   Strateji "önce ağ": İnternet varken her zaman güncel dosya gelir ve önbellek
   yenilenir; bağlantı yoksa önbellekteki kopya kullanılır. Böylece güncellemeler
   kullanıcıya gecikmeden ulaşır. Dış servislere (Vikipedi, Open-Meteo) dokunulmaz.
   Not: Bu dosya sayfadan ayrı bir ortamda çalışır; DOM'a erişemez. */

const ONBELLEK_ADI = "patikarne-v7";

// Kurulumda hazır tutulacak dosyalar (site çevrimdışıyken de açılabilsin)
const HAZIR_DOSYALAR = [
  "./",
  "index.html",
  "sahip.html",
  "veteriner.html",
  "karne.html",
  "rehber.html",
  "iletisim.html",
  "afis.html",
  "gizlilik.html",
  "404.html",
  "manifest.webmanifest",
  "css/style.css",
  "js/tema.js",
  "js/ortak.js",
  "js/kopru.js",
  "js/anasayfa.js",
  "js/sahip.js",
  "js/veteriner.js",
  "js/karne.js",
  "js/rehber.js",
  "js/iletisim.js",
  "js/afis.js",
  "data/besinler.json",
  "data/irklar.json",
  "data/demo-hastalar.json",
  "fonts/nunito-latin.woff2",
  "fonts/nunito-latin-ext.woff2",
  "fonts/onest-latin.woff2",
  "fonts/onest-latin-ext.woff2",
  "img/logo.svg",
  "img/ikonlar/ikon-192.png",
  "img/ikonlar/ikon-512.png",
  "img/ikonlar/ikon-maskelenebilir-512.png",
  "img/ikonlar/apple-touch-icon.png",
  "img/fotograflar/ana-kahraman.webp",
  "img/fotograflar/ana-kahraman-800.webp",
  "img/fotograflar/rol-sahip-800.webp",
  "img/fotograflar/rol-veteriner-800.webp",
  "img/fotograflar/iletisim-kahraman.webp",
  "img/fotograflar/iletisim-kahraman-800.webp",
  "img/fotograflar/bos-durum-800.webp",
  "img/fotograflar/kayip-404.webp",
  // Her girişte değişen fotoğrafların telefon boyutları (büyükleri ağdan gelir)
  "img/fotograflar/kahraman-istanbul-kedi-800.webp",
  "img/fotograflar/kahraman-istanbul-tekir-800.webp",
  "img/fotograflar/kahraman-rumelifeneri-kopek-800.webp",
  "img/fotograflar/kahraman-ankara-kopek-800.webp"
];

// Kurulum: dosyaları önbelleğe al. Biri eksik olsa bile kurulum bozulmasın diye tek tek eklenir.
self.addEventListener("install", function (olay) {
  olay.waitUntil(
    caches.open(ONBELLEK_ADI).then(function (onbellek) {
      return Promise.all(HAZIR_DOSYALAR.map(function (adres) {
        return onbellek.add(adres).catch(function () {
          // Eksik dosya kurulumu durdurmasın
        });
      }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

// Etkinleştirme: eski sürümlerin önbelleklerini sil
self.addEventListener("activate", function (olay) {
  olay.waitUntil(
    caches.keys().then(function (adlar) {
      return Promise.all(adlar.filter(function (ad) {
        return ad !== ONBELLEK_ADI;
      }).map(function (ad) {
        return caches.delete(ad);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

// İstekler: yalnızca bu sitenin GET isteklerine "önce ağ" uygulanır
self.addEventListener("fetch", function (olay) {
  const istek = olay.request;
  if (istek.method !== "GET" || new URL(istek.url).origin !== self.location.origin) {
    return; // Dış API'ler tarayıcının normal yolundan gider
  }
  olay.respondWith(
    fetch(istek).then(function (yanit) {
      if (yanit.ok) {
        const kopya = yanit.clone();
        // waitUntil: kopya önbelleğe yazılana kadar hizmet çalışanı kapatılmaz
        olay.waitUntil(caches.open(ONBELLEK_ADI).then(function (onbellek) {
          return onbellek.put(istek, kopya);
        }));
      }
      return yanit;
    }).catch(function () {
      // Bağlantı yok: önbellekteki kopya. Kopyası olmayan bir SAYFA istenirse ana sayfa açılır;
      // resim, JSON gibi dosyalarda ana sayfa döndürülmez (yoksa JSON yerine HTML okunurdu).
      return caches.match(istek, { ignoreSearch: true }).then(function (kayitli) {
        if (kayitli) {
          return kayitli;
        }
        return istek.mode === "navigate" ? caches.match("index.html") : Response.error();
      });
    })
  );
});
