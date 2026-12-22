// Reliure : appli installable, utilisable hors connexion
const VERSION = 'reliure-20261222234230';
const COEUR = ['./', './app.js', './app.css', './extra.js', './dresseur.js', './accueil.js', './maj.js', './nuage.js', './alertes.js', './amis.js', './emblemes.js', './bilan.js', './valise3d.js', './gradees.js', './ventes.js', './etagere.js', './confort.js', './scelles.json', './chine.json', './actus.json', './extra.css', './cartes.json', './prix-jp.json', './nouveautes.json', './manifest.webmanifest', './icon-192.png', './f/bri.woff2', './f/fig.woff2', './f/figx.woff2'];
const LOURD = ['./ocr/tesseract.min.js', './ocr/worker.min.js', './ocr/core.js', './ocr/fra.bin', './3d/three.min.js'], MAX = 6000;
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(COEUR)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('reliure-') && ![VERSION, 'reliure-images', 'reliure-ocr1'].includes(x)).map((x) => caches.delete(x)))).then(() => self.clients.claim()).then(() => { caches.open('reliure-ocr1').then(async (c) => { for (const u of LOURD) if (!(await c.match(u))) await c.add(u).catch(() => {}); }); })));
const fermes = new Set(); let n = 0; const tailler = async (c) => { if (++n % 60) return; const k = await c.keys(); for (let i = 0; i < k.length - MAX; i++) await c.delete(k[i]); };
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (u.origin === location.origin) {
    if (/\/(ocr|3d)\//.test(u.pathname)) { e.respondWith(caches.open('reliure-ocr1').then(async (c) => { const v = await c.match(r); if (v) return v; const x = await fetch(r); if (x.ok) c.put(r, x.clone()); return x; })); return; }
    e.respondWith(fetch(r, { cache: 'no-cache' }).then((x) => { if (x.ok) { const y = x.clone(); caches.open(VERSION).then((c) => c.put(r.mode === 'navigate' ? './' : r, y)); } return x; }).catch(async () => (await caches.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })) || Response.error()));
    return;
  }
  /* seules les images lisibles sont gardées : une réponse opaque compterait pour plusieurs Mo */
  if (['assets.tcgdex.net', 'tcgplayer-cdn.tcgplayer.com', 'images.pokemontcg.io', 'raw.githubusercontent.com', 'wsrv.nl'].includes(u.hostname) && !fermes.has(u.hostname)) e.respondWith(caches.open('reliure-images').then(async (c) => { const v = await c.match(r.url); if (v) return v; let x; try { x = await fetch(r.url, { mode: 'cors', credentials: 'omit' }); } catch { try { x = await fetch(r); } catch { return Response.error(); } fermes.add(u.hostname); return x; } if (x.ok) c.put(r.url, x.clone()).then(() => tailler(c)).catch(() => {}); return x; }));
});

/* ---------- alertes de prix, appli fermée ---------- */
const kv = (mode, f) => new Promise((ok, ko) => { const r = indexedDB.open('reliure', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onerror = () => ko(r.error); r.onsuccess = () => { const t = r.result.transaction('kv', mode), q = f(t.objectStore('kv')); t.oncomplete = () => { r.result.close(); ok(q.result); }; t.onerror = () => ko(t.error); }; });
const chercher = (o, id) => { if (!o || typeof o !== 'object') return null; if (o.idProduct === id) return o; for (const k in o) { const x = chercher(o[k], id); if (x) return x; } return null; };
async function verifierPrix() {
  const v = await kv('readonly', (s) => s.get('veille')); if (!v?.L?.length) return; let us = null; const N = [];
  for (const w of v.L) {
    let e = null; try {
      if (w.t === 'us') { us ||= await (await fetch('./prix-jp.json', { cache: 'no-cache' })).json(); const a = us.p[w.j] || [], g = us.s.indexOf(w.g); for (let i = 0; i < a.length; i += 2) if (a[i] === g) e = a[i + 1] / 100 / v.usd; }
      else { const r = await fetch(w.u); if (!r.ok) continue; const m = chercher(await r.json(), w.p); if (m) for (const k of w.o) if (m[k] > 0) { e = m[k]; break; } }
    } catch { continue; }
    if (e == null) continue; const ok = w.s === 'h' ? e >= w.c : e <= w.c; if (ok && !w.d) N.push([w, e]); w.d = ok;
  }
  await kv('readwrite', (s) => s.put(v, 'veille')); const eur = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);
  for (const [w, e] of N.slice(0, 5)) await self.registration.showNotification(`${w.s === 'h' ? 'À vendre' : 'À acheter'} : ${eur(e)}`, { body: `${w.n}. Ton prix : ${eur(w.c)}.`, icon: 'icon-192.png', tag: 'prix-' + w.k, data: '#/' + ['carte', w.k].map(encodeURIComponent).join('~') });
}
self.addEventListener('periodicsync', (e) => { if (e.tag === 'prix') e.waitUntil(verifierPrix()); });
self.addEventListener('notificationclick', (e) => { e.notification.close(); const h = e.notification.data || '#/souhaits'; e.waitUntil((async () => { for (const c of await self.clients.matchAll({ type: 'window' })) if (c.url.includes('/reliure/')) { await c.focus(); c.postMessage({ aller: h }); return; } await self.clients.openWindow('./' + h); })()); });
