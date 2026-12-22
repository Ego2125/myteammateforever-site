// Reliure : appli installable, utilisable hors connexion
const VERSION = 'reliure-20261222084744';
const COEUR = ['./', './app.js', './app.css', './extra.js', './dresseur.js', './accueil.js', './maj.js', './nuage.js', './actus.json', './extra.css', './cartes.json', './prix-jp.json', './manifest.webmanifest', './icon-192.png', './f/bri.woff2', './f/fig.woff2', './f/figx.woff2'];
const LOURD = ['./ocr/tesseract.min.js', './ocr/worker.min.js', './ocr/core.js', './ocr/fra.bin'], MAX = 6000;
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(COEUR)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('reliure-') && ![VERSION, 'reliure-images', 'reliure-ocr1'].includes(x)).map((x) => caches.delete(x)))).then(() => self.clients.claim()).then(() => { caches.open('reliure-ocr1').then(async (c) => { for (const u of LOURD) if (!(await c.match(u))) await c.add(u).catch(() => {}); }); })));
const fermes = new Set(); let n = 0; const tailler = async (c) => { if (++n % 60) return; const k = await c.keys(); for (let i = 0; i < k.length - MAX; i++) await c.delete(k[i]); };
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (u.origin === location.origin) {
    if (u.pathname.includes('/ocr/')) { e.respondWith(caches.open('reliure-ocr1').then(async (c) => { const v = await c.match(r); if (v) return v; const x = await fetch(r); if (x.ok) c.put(r, x.clone()); return x; })); return; }
    e.respondWith(fetch(r, { cache: 'no-cache' }).then((x) => { if (x.ok) { const y = x.clone(); caches.open(VERSION).then((c) => c.put(r.mode === 'navigate' ? './' : r, y)); } return x; }).catch(async () => (await caches.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })) || Response.error()));
    return;
  }
  /* seules les images lisibles sont gardées : une réponse opaque compterait pour plusieurs Mo */
  if (['assets.tcgdex.net', 'tcgplayer-cdn.tcgplayer.com', 'images.pokemontcg.io'].includes(u.hostname) && !fermes.has(u.hostname)) e.respondWith(caches.open('reliure-images').then(async (c) => { const v = await c.match(r.url); if (v) return v; let x; try { x = await fetch(r.url, { mode: 'cors', credentials: 'omit' }); } catch { try { x = await fetch(r); } catch { return Response.error(); } fermes.add(u.hostname); return x; } if (x.ok) c.put(r.url, x.clone()).then(() => tailler(c)).catch(() => {}); return x; }));
});
