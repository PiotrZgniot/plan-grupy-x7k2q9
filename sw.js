// Plan: zawsze najpierw sieć, kopia tylko na wypadek braku internetu.
const CACHE = 'plan-v10';
const SHELL = ['./', './manifest.webmanifest', './icon-192-v2.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Jedna kopia na plik (bez "?znacznika"), żeby nigdy nie podać najstarszej z wielu kopii.
const keep = (key, res) => { if (res && res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(key, c)); } return res; };
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {            // strona: bez dodatkowych opcji (Safari je odrzuca)
    e.respondWith(fetch(req).then(r => keep('./', r)).catch(() => caches.match('./')));
  } else if (url.pathname.endsWith('/plan.json')) {
    e.respondWith(fetch(url.pathname, {cache: 'no-store'}).then(r => keep('./plan.json', r))
      .catch(() => caches.match('./plan.json')));
  } else {
    e.respondWith(fetch(req).then(r => keep(url.pathname, r)).catch(() => caches.match(url.pathname)));
  }
});
