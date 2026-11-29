/* Service worker — simpan game dalam telefon supaya boleh main tanpa internet.
   Tukar VERSION setiap kali fail game dikemas kini. */
const VERSION = 'jom-arab-v12';
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css?v=10',
  'js/data.js?v=10',
  'js/music.js?v=10',
  'js/world3d.js?v=11',
  'js/track.js?v=11',
  'js/game.js?v=10',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // kiraan statistik mesti sentiasa terus ke internet, jangan simpan
  if (new URL(req.url).hostname.includes('abacus')) return;

  // Halaman utama: cuba internet dulu (dapat versi terbaru), jika tiada guna simpanan
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put('index.html', copy));
        return res;
      }).catch(() => caches.match('index.html').then(r => r || caches.match('./')))
    );
    return;
  }

  // Fail lain (JS, CSS, font, three.js): guna simpanan dulu, kemas kini di belakang
  e.respondWith(
    caches.open(VERSION).then(cache =>
      cache.match(req).then(hit => {
        const net = fetch(req).then(res => {
          if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    )
  );
});
