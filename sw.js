/* Avtoplac · service worker – igra deluje brez interneta.
   Ob vsaki novi izdaji povečaj CACHE, da igralci dobijo novo različico. */
const CACHE = 'avtoplac-v1.2.0';
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./fonts/LICENSE-baloo-2.txt", "./fonts/LICENSE-nunito.txt", "./fonts/baloo-2-latin-ext.woff2", "./fonts/baloo-2-latin.woff2", "./fonts/nunito-latin-ext.woff2", "./fonts/nunito-latin.woff2"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
// brišemo samo svoje stare različice: predpomnilnik si delijo vse igre na raxdev-apps.github.io
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('avtoplac-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // RAXDEV Cloud in katalog vedno iz omrežja (brez povezave igra teče naprej brez prijave)
  if (u.pathname.startsWith('/assets/') || u.pathname === '/catalog.json') return;
  const put = r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; };
  e.respondWith(e.request.mode === 'navigate' ? fetch(e.request).then(put).catch(() => caches.match('./index.html')) : caches.match(e.request).then(h => h || fetch(e.request).then(put)));
});
