/* Online Converter — service worker (offline-first, caches libraries too) */
const CACHE = 'oc-shell-v76';
const CORE = [
  './', './index.html', './404.html', './sitemap.xml', './manifest.json',
  './css/style.css', './css/studio.css',
  './js/app.js', './js/i18n.js', './js/image-tools.js', './js/image-utils.js', './js/image-studio.js',
  './about/', './contact/', './privacy-policy/', './terms/', './security/', './cookies/',
  './features/', './faq/', './pricing/', './blog/', './press/', './studio/', './tools/',
  './assets/logo-small.png', './assets/favicon.png', './assets/icon-192.png', './assets/icon-512.png', './assets/og-image.png',
  './assets/fontawesome/css/all.min.css',
  './assets/fontawesome/webfonts/fa-solid-900.woff2', './assets/fontawesome/webfonts/fa-brands-400.woff2',
  './assets/fonts/inter-latin.woff2', './assets/fonts/NotoSansBengali.ttf', './assets/fonts/NotoSansDevanagari.ttf', './assets/fonts/NotoSansArabic.ttf',
  './assets/vendor/pdf-lib.min.js', './assets/vendor/pdf-lib-encrypt.js', './assets/vendor/pdf.min.js', './assets/vendor/pdf.worker.min.js',
  './assets/vendor/jszip.min.js', './assets/vendor/FileSaver.min.js', './assets/vendor/docx.iife.js', './assets/vendor/xlsx.full.min.js',
  './assets/vendor/pptxgen.bundle.js', './assets/vendor/mammoth.browser.min.js', './assets/vendor/html2pdf.bundle.min.js',
  './assets/vendor/tesseract.min.js', './assets/vendor/ort.all.min.js', './assets/vendor/heic2any.min.js',
  './assets/vendor/UTIF.js', './assets/vendor/psd.index.js', './assets/vendor/purify.min.js',
  './assets/vendor/regenerator-runtime.js', './assets/vendor/fontkit.umd.min.js', './assets/vendor/gifenc.esm.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(CORE.map((u) => cache.add(u).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) {
    // Network-first for libraries (keeps SRI valid); cached CORS copy is offline fallback.
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }
  // Network-first for our own files, with offline cache fallback.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('./index.html');
        return undefined;
      }))
  );
});
