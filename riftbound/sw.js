// Service worker du simulateur Riftbound : appli installable et utilisable hors connexion.
const VERSION = 'rb-2026-12-12';
const COEUR = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
const MAX_IMAGES = 1600;
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(COEUR)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('rb-') && k !== VERSION && k !== 'rb-images' && k !== 'rb-api').map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
async function rogner(cache) { const ks = await cache.keys(); for (let i = 0; i < ks.length - MAX_IMAGES; i++) await cache.delete(ks[i]); }
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Pages et fichiers de l'appli : réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
  if (url.origin === location.origin) {
    e.respondWith(fetch(req).then((r) => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then((k) => k.put(req, c)); } return r; })
      .catch(() => caches.match(req).then((r) => r || caches.match('./index.html'))));
    return;
  }
  // Images des cartes : cache d'abord (elles ne changent pas)
  if (/rgpub\.io|riftbound|cdn/i.test(url.hostname) && (req.destination === 'image' || /\.(png|jpe?g|webp)(\?|$)/i.test(url.pathname))) {
    e.respondWith(caches.open('rb-images').then(async (cache) => {
      const vu = await cache.match(req.url); if (vu) return vu;
      try { const r = await fetch(req.url, { mode: 'cors' }); if (r.ok) { cache.put(req.url, r.clone()); rogner(cache); } return r; }
      catch { return fetch(req); } // le serveur refuse le partage : l'image s'affiche quand même, sans être gardée hors ligne
    }));
    return;
  }
  // Base de cartes (Riftcodex) : réseau d'abord, cache si hors ligne
  if (url.hostname.endsWith('riftcodex.com')) {
    e.respondWith(fetch(req).then((r) => { if (r.ok) { const c = r.clone(); caches.open('rb-api').then((k) => k.put(req, c)); } return r; }).catch(() => caches.match(req)));
  }
});
