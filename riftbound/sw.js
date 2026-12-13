// Service worker du simulateur Riftbound : appli installable et utilisable hors connexion.
const VERSION = 'rb-2026-12-13e';
const COEUR = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
const MAX_IMAGES = 500;
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(COEUR)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('rb-') && k !== VERSION && k !== 'rb-images' && k !== 'rb-api').map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
async function rogner(cache) { const ks = await cache.keys(); for (let i = 0; i < ks.length - MAX_IMAGES; i++) await cache.delete(ks[i]); }
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Pages et fichiers de l'appli : réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
  if (url.origin === location.origin) {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then((r) => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then((k) => k.put(req, c)); } return r; })
      .catch(() => caches.match(req).then((r) => r || caches.match('./index.html'))));
    return;
  }
  // Images des cartes : cache d'abord (elles ne changent pas). Le serveur de Riot ne permet pas le partage (CORS),
  // on garde donc la réponse telle quelle (« opaque ») : elle s'affiche, y compris hors connexion.
  if (/rgpub\.io/i.test(url.hostname) || (req.destination === 'image' && url.origin !== location.origin)) {
    e.respondWith(caches.open('rb-images').then(async (cache) => {
      const vu = await cache.match(req); if (vu) return vu;
      const r = await fetch(req);
      if (r.ok || r.type === 'opaque') cache.put(req, r.clone()).then(() => rogner(cache)).catch(() => {});
      return r;
    }));
    return;
  }
  // Base de cartes (Riftcodex) : réseau d'abord, cache si hors ligne
  if (url.hostname.endsWith('riftcodex.com')) {
    e.respondWith(fetch(req).then((r) => { if (r.ok) { const c = r.clone(); caches.open('rb-api').then((k) => k.put(req, c)); } return r; }).catch(() => caches.match(req)));
  }
});
