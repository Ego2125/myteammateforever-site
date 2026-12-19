// Service worker du simulateur One Piece : appli installable, jouable hors connexion une fois les visuels vus.
const VERSION = 'op-20261219163319';
const COEUR = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
const MAX_IMAGES = 3200;
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(COEUR)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('op-') && k !== VERSION && k !== 'op-images' && k !== 'op-polices' && k !== 'op-cartes').map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
async function rogner(cache) { const ks = await cache.keys(); for (let i = 0; i < ks.length - MAX_IMAGES; i++) await cache.delete(ks[i]); }
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Visuels hébergés avec l'appli : cache d'abord (ils ne changent pas)
  if (url.origin === location.origin && /\/(cartes|dos)\//.test(url.pathname)) {
    e.respondWith(caches.open('op-cartes').then(async (cache) => { const vu = await cache.match(req); if (vu) return vu; const r = await fetch(req); if (r.ok) cache.put(req, r.clone()); return r; }));
    return;
  }
  // Fichiers de l'appli : réseau d'abord (mises à jour), cache si hors ligne
  if (url.origin === location.origin) {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then((r) => { const nav = req.mode === 'navigate'; if (r.ok && (!url.search || nav)) { const c = r.clone(); caches.open(VERSION).then((k) => k.put(nav ? url.origin + url.pathname : req, c)); } return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))));
    return;
  }
  // Visuels des cartes (site officiel via wsrv.nl, Limitless) : cache d'abord, ils ne changent pas
  if (/wsrv\.nl|limitlesstcg|digitaloceanspaces/i.test(url.hostname) || req.destination === 'image') {
    e.respondWith(caches.open('op-images').then(async (cache) => {
      const vu = await cache.match(req); if (vu) return vu;
      const r = await fetch(req);
      if (r.ok || r.type === 'opaque') cache.put(req, r.clone()).then(() => rogner(cache)).catch(() => {});
      return r;
    }));
    return;
  }
  // Polices
  if (/fonts\.(googleapis|gstatic)\.com/.test(url.hostname)) {
    e.respondWith(caches.open('op-polices').then(async (cache) => { const vu = await cache.match(req); if (vu) return vu; const r = await fetch(req); if (r.ok || r.type === 'opaque') cache.put(req, r.clone()); return r; }));
  }
});
